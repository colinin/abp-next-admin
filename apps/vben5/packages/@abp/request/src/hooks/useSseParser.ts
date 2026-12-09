export interface SseParsedEvent {
  /** SSE event name, defaults to `message` */
  event: string;
  /** SSE event data, multiple data lines joined with `\n` */
  data: string;
}

export type SseEventHandler = (event: SseParsedEvent) => void;

/**
 * Parse a raw `text/event-stream` chunk sequence into SSE events.
 *
 * The parser keeps an internal buffer so events split across network chunks are
 * handled correctly. It supports `\n`, `\r\n` and `\r` line endings and
 * preserves the leading whitespace of multi-line `data:` fields.
 */
export function useSseParser(onEvent: SseEventHandler) {
  let buffer = '';

  function reset() {
    buffer = '';
  }

  function feed(chunk: string) {
    buffer += chunk;

    // Keep a single trailing `\r` because the next chunk may start with `\n`.
    // A trailing `\r\r` is already a complete CR-only event boundary.
    if (buffer.endsWith('\r') && !buffer.endsWith('\r\r')) {
      buffer = `${buffer.slice(0, -1).replaceAll('\r\n', '\n').replaceAll('\r', '\n')}\r`;
    } else {
      buffer = buffer.replaceAll('\r\n', '\n').replaceAll('\r', '\n');
    }

    const events = buffer.split('\n\n');
    buffer = events.pop() ?? '';

    for (const rawEvent of events) {
      if (!rawEvent.trim()) {
        continue;
      }

      let eventName = 'message';
      let hasField = false;
      const data: string[] = [];

      for (const line of rawEvent.split('\n')) {
        if (line.startsWith(':')) {
          // SSE comment
          continue;
        }
        if (line.startsWith('event:')) {
          eventName = line.slice(6).trim();
          hasField = true;
        } else if (line.startsWith('data:')) {
          let value = line.slice(5);
          if (value.startsWith(' ')) {
            value = value.slice(1);
          }
          data.push(value);
          hasField = true;
        }
      }

      if (!hasField) {
        continue;
      }

      onEvent({
        data: data.join('\n'),
        event: eventName,
      });
    }
  }

  /**
   * Flush a trailing event that was not followed by an empty line.
   */
  function flush() {
    if (buffer.trim()) {
      feed('\n\n');
    }
    reset();
  }

  return {
    feed,
    flush,
    reset,
  };
}

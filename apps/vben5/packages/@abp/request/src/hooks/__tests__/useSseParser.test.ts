import { describe, expect, it, vi } from 'vitest';

import { useSseParser } from '../useSseParser';

interface ParsedEvent {
  data: string;
  event: string;
}

function createParser() {
  const events: ParsedEvent[] = [];
  const parser = useSseParser((event) => {
    events.push(event);
  });

  return {
    events,
    parser,
  };
}

describe('useSseParser', () => {
  it('parses a message event', () => {
    const { events, parser } = createParser();

    parser.feed('data: hello\n\n');

    expect(events).toEqual([{ data: 'hello', event: 'message' }]);
  });

  it('parses event names and multiple data lines', () => {
    const { events, parser } = createParser();

    parser.feed('event: complete\ndata: first\ndata: second\n\n');

    expect(events).toEqual([
      {
        data: 'first\nsecond',
        event: 'complete',
      },
    ]);
  });

  it('removes only the optional space after data:', () => {
    const { events, parser } = createParser();

    parser.feed('data:  indented\ndata:   deep\n\n');

    expect(events[0]?.data).toBe(' indented\n  deep');
  });

  it('handles events split across chunks', () => {
    const { events, parser } = createParser();

    parser.feed('event: mess');
    parser.feed('age\ndata: hel');
    parser.feed('lo\n\n');

    expect(events).toEqual([{ data: 'hello', event: 'message' }]);
  });

  it('handles multiple events in one chunk', () => {
    const { events, parser } = createParser();

    parser.feed('data: one\n\ndata: two\n\n');

    expect(events).toEqual([
      { data: 'one', event: 'message' },
      { data: 'two', event: 'message' },
    ]);
  });

  it('normalizes LF, CRLF and CR line endings', () => {
    const { events, parser } = createParser();

    parser.feed('data: lf\n\n');
    parser.feed('event: complete\r\ndata: crlf\r\n\r\n');
    parser.feed('data: cr\r\r');

    expect(events).toEqual([
      { data: 'lf', event: 'message' },
      { data: 'crlf', event: 'complete' },
      { data: 'cr', event: 'message' },
    ]);
  });

  it('handles a CRLF split across two chunks', () => {
    const { events, parser } = createParser();

    parser.feed('event: messag');
    parser.feed('e\r');
    parser.feed('\ndata: value\r');
    parser.feed('\n\r\n');

    expect(events).toEqual([{ data: 'value', event: 'message' }]);
  });

  it('ignores SSE comments and comment-only events', () => {
    const { events, parser } = createParser();

    parser.feed(': keep-alive\n\n');
    parser.feed(': comment\nevent: message\ndata: value\n\n');

    expect(events).toEqual([{ data: 'value', event: 'message' }]);
  });

  it('emits events that only contain an event field', () => {
    const { events, parser } = createParser();

    parser.feed('event: complete\n\n');

    expect(events).toEqual([{ data: '', event: 'complete' }]);
  });

  it('flushes a trailing event without a blank line', () => {
    const { events, parser } = createParser();

    parser.feed('data: trailing');
    parser.flush();

    expect(events).toEqual([{ data: 'trailing', event: 'message' }]);
  });

  it('does not emit an empty trailing flush', () => {
    const { events, parser } = createParser();

    parser.feed('data: value\n\n');
    parser.flush();
    parser.flush();

    expect(events).toEqual([{ data: 'value', event: 'message' }]);
  });

  it('resets buffered data', () => {
    const { events, parser } = createParser();

    parser.feed('data: discarded');
    parser.reset();
    parser.feed('data: kept\n\n');

    expect(events).toEqual([{ data: 'kept', event: 'message' }]);
  });

  it('supports CR-only streams', () => {
    const { events, parser } = createParser();

    parser.feed('data: one\r\rdata: two\r\r');

    expect(events).toEqual([
      { data: 'one', event: 'message' },
      { data: 'two', event: 'message' },
    ]);
  });

  it('does not call the handler for empty chunks', () => {
    const onEvent = vi.fn();
    const parser = useSseParser(onEvent);

    parser.feed('');
    parser.feed('\n\n');

    expect(onEvent).not.toHaveBeenCalled();
  });
});

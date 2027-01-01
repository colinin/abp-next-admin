/** 生成 RFC 4122 格式的随机 UUID。 */
export function uuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16)
    const value = char === 'x' ? random : (random & 0x3) | 0x8
    return value.toString(16)
  })
}

/** 稳定的 32 位字符串哈希（与 ABP 的 generateHash 算法一致）。 */
export function generateHash(value: string): number {
  let hash = 0
  for (let index = 0; index < value.length; index++) {
    hash = (hash << 5) - hash + value.charCodeAt(index)
    hash |= 0
  }
  return hash
}

function pickRandomCharacter(set: string): string {
  return set.charAt(Math.floor(Math.random() * set.length))
}

/**
 * 生成满足大小写、数字、特殊字符要求的随机密码。
 * 长度限制为 4–128，默认 8。
 */
export function generatePassword(length = 8): string {
  const size = Math.min(Math.max(4, Math.trunc(length)), 128)
  const lowers = 'abcdefghjkmnpqrstuvwxyz'
  const uppers = 'ABCDEFGHJKMNPQRSTUVWXYZ'
  const numbers = '23456789'
  const specials = '!*_#/+-.'
  const all = lowers + uppers + numbers + specials
  const chars = [
    pickRandomCharacter(lowers),
    pickRandomCharacter(uppers),
    pickRandomCharacter(numbers),
    pickRandomCharacter(specials),
  ]
  while (chars.length < size) {
    chars.push(pickRandomCharacter(all))
  }
  for (let index = chars.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    const current = chars[index] ?? ''
    chars[index] = chars[swapIndex] ?? ''
    chars[swapIndex] = current
  }
  return chars.join('')
}

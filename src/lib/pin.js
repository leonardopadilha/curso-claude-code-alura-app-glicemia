function toHex(buffer) {
  return Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

export function generateSalt() {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return toHex(bytes.buffer)
}

export async function hashPin(pin, salt) {
  const data = new TextEncoder().encode(salt + pin)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return toHex(digest)
}

export async function verifyPin(pin, salt, expectedHash) {
  const hash = await hashPin(pin, salt)
  return hash === expectedHash
}

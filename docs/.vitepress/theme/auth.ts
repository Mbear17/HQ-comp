// 登录状态读写（仅客户端调用）
import { AUTH_BASE, AUTH_COOKIE, AUTH_TOKEN, PASSWORD_HASH, AUTH_MAX_AGE } from '../auth-config'

export function sha256Hex(text: string): Promise<string> {
  return crypto.subtle
    .digest('SHA-256', new TextEncoder().encode(text))
    .then((buf) =>
      Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
    )
}

export function isAuthed(): boolean {
  if (typeof document === 'undefined') return false
  const pair = AUTH_COOKIE + '=' + AUTH_TOKEN
  return (document.cookie || '').split('; ').includes(pair)
}

function writeAuthCookie() {
  const secure = location.protocol === 'https:' ? '; Secure' : ''
  document.cookie =
    AUTH_COOKIE + '=' + AUTH_TOKEN + '; path=' + AUTH_BASE + '; max-age=' + AUTH_MAX_AGE + '; SameSite=Lax' + secure
}

// 已登录访问时滑动续期
export function touchAuth(): void {
  if (isAuthed()) writeAuthCookie()
}

export async function login(password: string): Promise<boolean> {
  const hash = await sha256Hex(password)
  if (hash !== PASSWORD_HASH) return false
  writeAuthCookie()
  return true
}

export function loginUrl(redirect?: string): string {
  let url = AUTH_BASE + 'login.html'
  if (redirect) url += '?redirect=' + encodeURIComponent(redirect)
  return url
}

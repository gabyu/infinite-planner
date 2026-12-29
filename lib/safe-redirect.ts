// Only same-site relative paths are allowed as a post-login destination, to avoid
// open redirects ("//evil.com", "/\evil.com", "https://evil.com" are all rejected). Backslashes and control
// characters are refused anywhere: the URL parser drops tabs and newlines, so "/<tab>/evil.com" leaves the site.
export function safeNextPath(next: string | null | undefined, fallback = "/") {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//")) return fallback
  if (/[\\\u0000-\u001f\u007f]/.test(next)) return fallback
  return next
}

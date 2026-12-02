/**
 * Request-time clock for Server Components that render per request (they
 * call `await connection()` first). Kept in one place so the intent is
 * explicit and render-purity lint rules apply only to client components.
 */
export function requestTime(): number {
  return Date.now();
}

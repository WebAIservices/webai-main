/**
 * Run work after the HTTP response has been sent (replacement for Next's
 * `after()`). A long-running Node server keeps the promise alive; failures
 * are logged and never reach the client.
 */
export function runAfterResponse(task: () => Promise<unknown>): void {
  setImmediate(() => {
    task().catch((error) => console.error("[background]", error));
  });
}

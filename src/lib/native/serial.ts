/**
 * Wrap an async task so calls never overlap. Calls made while one is running
 * collapse into a single rerun with the latest arguments.
 */
export function serializeLatest<Args extends unknown[]>(
  task: (...args: Args) => Promise<void>,
): (...args: Args) => Promise<void> {
  let running: Promise<void> | null = null;
  let next: Args | null = null;

  async function drain(): Promise<void> {
    try {
      while (next) {
        const args = next;
        next = null;
        await task(...args);
      }
    } finally {
      running = null;
    }
  }

  return (...args) => {
    next = args;
    running ??= drain();
    return running;
  };
}

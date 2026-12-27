/** The page's local storage, or undefined where reading it throws (storage blocked by the browser). */
export function pageStorage(window: Window): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

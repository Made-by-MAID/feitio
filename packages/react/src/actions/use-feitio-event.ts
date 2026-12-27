import { type RefObject, useEffect, useRef } from 'react';

/**
 * Calls the handler with an event's detail whenever the element (or one inside it) dispatches it: the
 * vanilla behaviors say what changed with events like feitio-change, and React hears them here.
 */
export function useFeitioEvent<T>(
  ref: RefObject<HTMLElement | null>,
  name: string,
  handler: ((detail: T) => void) | undefined,
): void {
  const latest = useRef(handler);
  latest.current = handler;
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    function listen(event: Event): void {
      if (event.currentTarget === event.target || name !== 'feitio-change')
        latest.current?.((event as CustomEvent<T>).detail);
    }
    element.addEventListener(name, listen);
    return () => element.removeEventListener(name, listen);
  }, [ref, name]);
}

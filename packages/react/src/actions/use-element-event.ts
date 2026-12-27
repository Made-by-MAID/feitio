import { type RefObject, useEffect, useRef } from 'react';

/**
 * Listens to an event a behavior sends from the element (feitio-combobox-change, and the like) for as
 * long as it is mounted, always calling the latest handler: a new handler on each render adds no
 * listener.
 */
export function useElementEvent<T>(
  ref: RefObject<HTMLElement | null>,
  name: string,
  handler: ((detail: T, event: CustomEvent<T>) => void) | undefined,
): void {
  const latest = useRef(handler);
  latest.current = handler;
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    function listen(event: Event): void {
      latest.current?.((event as CustomEvent<T>).detail, event as CustomEvent<T>);
    }
    element.addEventListener(name, listen);
    return () => element.removeEventListener(name, listen);
  }, [ref, name]);
}

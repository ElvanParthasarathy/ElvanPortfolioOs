import React from "react";

const defaultEvents = ["mousedown", "touchstart"];

export function useClickOutside(
  ref: React.RefObject<HTMLElement | null>,
  onClickOutside: (event: Event) => void,
  excludeRefs: React.RefObject<HTMLElement | null>[] = [],
  events: string[] = defaultEvents
) {
  const savedCallback = useRef(onClickOutside);
  const excludeRefsRef = useRef(excludeRefs);

  useEffect(() => {
    savedCallback.current = onClickOutside;
  }, [onClickOutside]);

  useEffect(() => {
    excludeRefsRef.current = excludeRefs;
  }, [excludeRefs]);

  useEffect(() => {
    const handler = (event: Event) => {
      for (const excludeRef of excludeRefsRef.current) {
        const { current: excludeEl } = excludeRef;
        if (excludeEl && excludeEl.contains(event.target as Node)) return;
      }

      const { current: el } = ref;
      if (!el || el.contains(event.target as Node)) return;

      savedCallback.current(event);
    };

    for (const eventName of events) {
      document.addEventListener(eventName, handler, true);
    }

    return () => {
      for (const eventName of events) {
        document.removeEventListener(eventName, handler, true);
      }
    };
  }, [events, ref]);
}

import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

interface UseIntersectionObserverOptions {
  threshold?: number | number[];
  rootMargin?: string;
  rootRef?: RefObject<Element | null>;
  onVisible?: () => void;
  onHidden?: () => void;
}

export function useIntersectionObserver<T extends HTMLElement>({
  threshold = 0.5,
  rootMargin = '0px',
  rootRef,
  onVisible,
  onHidden,
}: UseIntersectionObserverOptions) {
  const ref = useRef<T>(null);
  const [isVisible, setIsVisible] = useState(false);
  const onVisibleRef = useRef(onVisible);
  const onHiddenRef = useRef(onHidden);

  useEffect(() => {
    onVisibleRef.current = onVisible;
    onHiddenRef.current = onHidden;
  }, [onVisible, onHidden]);

  useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          onVisibleRef.current?.();
        } else {
          setIsVisible(false);
          onHiddenRef.current?.();
        }
      },
      {
        root: rootRef?.current ?? null,
        threshold,
        rootMargin,
      }
    );

    observer.observe(ref.current);

    return () => {
      observer.disconnect();
    };
  }, [threshold, rootMargin, rootRef]);

  return { ref, isVisible };
}

import { useEffect, useRef, useCallback } from 'react';
import type { RefObject } from 'react';

interface UseInfiniteScrollOptions {
  threshold?: number;
  onLoadMore: () => void;
  isLoading?: boolean;
  hasMore?: boolean;
  rootRef?: RefObject<Element | null>;
}

export function useInfiniteScroll({
  threshold = 500,
  onLoadMore,
  isLoading = false,
  hasMore = true,
  rootRef,
}: UseInfiniteScrollOptions) {
  const containerRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const handleIntersection = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [entry] = entries;
      if (entry.isIntersecting && !isLoading && hasMore) {
        onLoadMore();
      }
    },
    [isLoading, hasMore, onLoadMore]
  );

  useEffect(() => {
    if (!sentinelRef.current) return;

    observerRef.current = new IntersectionObserver(handleIntersection, {
      root: rootRef?.current ?? null,
      rootMargin: `${threshold}px`,
    });

    observerRef.current.observe(sentinelRef.current);

    return () => {
      observerRef.current?.disconnect();
    };
  }, [handleIntersection, threshold, rootRef]);

  return { containerRef, sentinelRef };
}

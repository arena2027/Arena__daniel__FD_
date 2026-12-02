import { useEffect, useCallback, useRef } from 'react';
import { useFeedStore } from '../../stores/feedStore';
import { fetchFeedCards } from '../../services/feed/feedService';
import type { FeedOptions } from '../../types/feed';

export function useFeed(options: FeedOptions = {}) {
  const {
    cards,
    loading,
    hasMore,
    page,
    error,
    addCards,
    setLoading,
    setError,
    setHasMore,
    incrementPage,
    clearFeed,
  } = useFeedStore();

  const abortControllerRef = useRef<AbortController | null>(null);
  const loadingRef = useRef(false);
  const limit = options.limit ?? 10;
  const sort = options.sort;
  const filterKey = options.filter?.join(',') ?? '';

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasMore) return;

    loadingRef.current = true;
    setLoading(true);
    setError(null);

    try {
      abortControllerRef.current = new AbortController();

      const newCards = await fetchFeedCards(
        {
          limit,
          offset: page * limit,
          sort,
          filter: filterKey ? filterKey.split(',') : undefined,
        },
        abortControllerRef.current.signal
      );

      if (newCards.length === 0) {
        setHasMore(false);
      } else {
        addCards(newCards);
        incrementPage();
        if (newCards.length < limit) {
          setHasMore(false);
        }
      }
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setError(err.message);
      }
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [page, hasMore, limit, sort, filterKey, addCards, setLoading, setError, setHasMore, incrementPage]);

  const refresh = useCallback(async () => {
    abortControllerRef.current?.abort();
    clearFeed();
    loadingRef.current = true;
    setLoading(true);
    setError(null);

    try {
      abortControllerRef.current = new AbortController();

      const newCards = await fetchFeedCards(
        {
          limit,
          offset: 0,
          sort,
          filter: filterKey ? filterKey.split(',') : undefined,
        },
        abortControllerRef.current.signal
      );

      if (newCards.length > 0) {
        addCards(newCards);
        incrementPage();
        setHasMore(newCards.length === limit);
      } else {
        setHasMore(false);
      }
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setError(err.message);
      }
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [limit, sort, filterKey, clearFeed, addCards, incrementPage, setLoading, setError, setHasMore]);

  useEffect(() => {
    if (cards.length === 0 && !loadingRef.current) {
      void loadMore();
    }
  }, [cards.length, loadMore]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  return {
    cards,
    loading,
    hasMore,
    error,
    loadMore,
    refresh,
  };
}

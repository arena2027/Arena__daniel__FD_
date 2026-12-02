import { motion, AnimatePresence } from 'framer-motion';
import { useFeed } from '../../hooks/feed/useFeed';
import { useInfiniteScroll } from '../../hooks/feed/useInfiniteScroll';
import { FeedCardRenderer } from '../cards/FeedCardRenderer';
import type { FeedCard, CardType } from '../../types/feed';

interface FeedContainerProps {
  filter?: CardType | 'all';
  onUserClick?: (userId: string) => void;
  onMatchClick?: (matchId: string) => void;
  onFollowClick?: (userId: string) => void;
  onTagClick?: (tag: string) => void;
}

export function FeedContainer({
  filter = 'all',
  onUserClick,
  onMatchClick,
  onFollowClick,
  onTagClick,
}: FeedContainerProps) {
  const { cards, loading, hasMore, error, loadMore, refresh } = useFeed({
    limit: 10,
    sort: 'new',
    filter: filter === 'all' ? undefined : [filter],
  });

  const { containerRef, sentinelRef } = useInfiniteScroll({
    onLoadMore: loadMore,
    isLoading: loading,
    hasMore,
    threshold: 1000,
  });

  return (
    <div ref={containerRef} className="w-full space-y-4">
      {/* Error State */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            role="alert" className="bg-[#ef4444]/10 border border-[#ef4444]/30 rounded-lg p-3 text-sm text-[#ef4444]"
          >
            <div className="flex items-center justify-between gap-3">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => void refresh()}
                className="shrink-0 rounded-lg border border-[#ef4444]/40 px-3 py-1.5 text-xs font-bold text-white hover:bg-[#ef4444]/10 focus-visible:outline-offset-2"
              >Retry</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Initial loading placeholders */}
      {loading && cards.length === 0 && (
        <div className="space-y-4" aria-label="Loading feed" aria-busy="true">
          {[0, 1, 2].map((item) => (
            <div key={item} className="rounded-2xl border border-[#1f1f1f] bg-[#09090c] p-4 animate-pulse">
              <div className="mb-4 flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-white/10" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-28 rounded bg-white/10" />
                  <div className="h-2.5 w-20 rounded bg-white/5" />
                </div>
              </div>
              <div className="mb-2 h-3 w-full rounded bg-white/10" />
              <div className="h-3 w-3/4 rounded bg-white/10" />
            </div>
          ))}
        </div>
      )}

      {/* Feed Cards */}
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {cards.map((card: FeedCard, index: number) => (
            <motion.div
              key={card.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: Math.min(index * 0.025, 0.15), duration: 0.2 }}
            >
              <FeedCardRenderer
                card={card}
                onUserClick={onUserClick}
                onMatchClick={onMatchClick}
                onFollowClick={onFollowClick}
                onTagClick={onTagClick}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Infinite Scroll Sentinel */}
      <div ref={sentinelRef} className="py-8">
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center gap-3"
          >
            <div className="w-8 h-8 rounded-full border-2 border-[#ef4444]/30 border-t-[#ef4444] animate-spin" />
            <p role="status" aria-live="polite" className="text-sm text-[#71767b]">Loading more...</p>
          </motion.div>
        )}

        {!hasMore && cards.length > 0 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-sm text-[#71767b]"
          >
            You've reached the end of the feed
          </motion.p>
        )}
      </div>

      {/* Empty State */}
      {cards.length === 0 && !loading && !error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="text-4xl mb-3">📺</div>
          <p className="font-bold text-white mb-1">{filter === 'video' ? 'No videos yet' : 'No posts yet'}</p>
          <p className="text-sm text-[#71767b] max-w-xs">
            {filter === 'video'
              ? 'Sports clips and highlights will appear here when they are shared.'
              : 'Check back later for the latest sports predictions and analysis.'}
          </p>
        </motion.div>
      )}

      {cards.length === 0 && !loading && error && (
        <div className="py-12 text-center">
          <p className="font-bold text-white mb-1">Feed unavailable</p>
          <p className="text-sm text-[#71767b]">Check your connection and try again.</p>
          <button type="button" onClick={() => void refresh()} className="mt-4 rounded-full bg-[#ef4444] px-5 py-2 text-sm font-bold text-white hover:bg-[#dc2626]">Try again</button>
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, Share2, Bookmark, Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { VideoCard as VideoCardType } from '../../types/feed';
import { formatDuration, formatNumber } from '../../utils/feed/feedUtils';
import { useIntersectionObserver } from '../../hooks/feed/useIntersectionObserver';
import { useVideoPlayer } from '../../hooks/feed/useVideoPlayer';
import { useFeedStore } from '../../stores/feedStore';

interface VideoCardProps {
  card: VideoCardType;
  onUserClick?: (userId: string) => void;
  onMatchClick?: (matchId: string) => void;
}

export function VideoCard({ card, onUserClick, onMatchClick }: VideoCardProps) {
  const { ref, isVisible } = useIntersectionObserver<HTMLDivElement>({
    threshold: 0.6,
  });

  const [isMuted, setIsMuted] = useState(true);
  const [showControls, setShowControls] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const { videoRef, isPlaying, progress, duration, currentTime, togglePlay, seek } = useVideoPlayer({
    isVisible,
    autoplay: true,
    loop: true,
    muted: isMuted,
    onAutoplayMutedFallback: () => setIsMuted(true),
  });

  const { likeCard, bookmarkCard } = useFeedStore();
  const liked = Boolean(card.liked);
  const bookmarked = Boolean(card.bookmarked);
  const likes = card.likes;

  const handleLike = () => {
    likeCard(card.id);
  };

  const handleBookmark = () => {
    bookmarkCard(card.id);
  };

  const handleSeek = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || duration <= 0) return;
    const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    seek(percent * duration);
  };

  const handleSeekKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      seek(currentTime + 5);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      seek(currentTime - 5);
    } else if (e.key === 'Home') {
      e.preventDefault();
      seek(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      seek(duration);
    }
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-[#0a0a0a] rounded-2xl overflow-hidden border border-[#1f1f1f] shadow-2xl"
    >
      {/* Video Container */}
      <div
        className="relative w-full bg-black aspect-video overflow-hidden group"
        onMouseEnter={() => setShowControls(true)}
        onMouseLeave={() => setShowControls(false)}
      >
        {videoError ? (
          <div className="w-full h-full flex flex-col items-center justify-center bg-[#0f0f12] text-[#71767b] gap-2 px-4 text-center">
            <Play className="w-8 h-8 text-[#ef4444]/70" />
            <p className="text-xs font-medium text-white/80">Video unavailable</p>
          </div>
        ) : (
          <video
            ref={videoRef}
            src={card.videoUrl}
            poster={card.thumbnailUrl || undefined}
            className="w-full h-full object-cover cursor-pointer"
            preload="metadata"
            playsInline
            muted={isMuted}
            onClick={togglePlay}
            onError={() => setVideoError(true)}
          />
        )}

        {/* Live Badge */}
        <AnimatePresence>
          {card.isLive && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute top-3 left-3 z-40 flex items-center gap-1.5 bg-[#ef4444]/90 backdrop-blur-md px-3 py-1.5 rounded-full"
            >
              <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
              <span className="text-xs font-black text-white">LIVE</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Play/Pause Button (visible when paused or hovered, never blurs video) */}
        {!videoError && (
          <div
            className={cn(
              'pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-200',
              !isPlaying ? 'opacity-100 bg-black/25' : 'opacity-0 group-hover:opacity-100'
            )}
          >
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause video' : 'Play video'}
              className="pointer-events-auto w-14 h-14 rounded-full bg-[#ef4444]/90 flex items-center justify-center shadow-lg hover:bg-[#dc2626] transition-colors"
            >
              {isPlaying ? (
                <Pause className="w-6 h-6 text-white fill-white" />
              ) : (
                <Play className="w-6 h-6 text-white fill-white ml-0.5" />
              )}
            </button>
          </div>
        )}

        {/* Controls Bar */}
        <AnimatePresence>
          {(showControls || !isPlaying) && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute bottom-0 left-0 right-0 z-30 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 space-y-2"
            >
              {/* Progress Bar */}
              <div
                className="w-full h-2 touch-none bg-white/20 rounded-full cursor-pointer hover:h-2.5 transition-all group"
                onPointerDown={handleSeek}
                role="slider"
                aria-label="Video progress"
                aria-valuemin={0}
                aria-valuemax={Math.round(duration)}
                aria-valuenow={Math.round(currentTime)}
                aria-valuetext={`${formatDuration(currentTime)} of ${formatDuration(duration)}`}
                tabIndex={0}
                onKeyDown={handleSeekKeyDown}
              >
                <div
                  className="h-full bg-[#ef4444] rounded-full transition-[width] duration-100"
                  style={{ width: `${progress}%` }}
                />
              </div>

              {/* Controls */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'Pause video' : 'Play video'}
                  className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4 text-white fill-white" />
                    ) : (
                      <Play className="w-4 h-4 text-white fill-white ml-0.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const nextMuted = !isMuted;
                      setIsMuted(nextMuted);
                    }}
                    aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                    className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4 text-white" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-white" />
                    )}
                  </button>

                  <span className="text-xs text-white/70 ml-2">
                    {formatDuration(currentTime)} / {formatDuration(duration)}
                  </span>
                </div>

                <div className="text-xs text-white/70">
                  {formatNumber(card.views ?? 0)} views
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Right Side Overlay - Actions */}
        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          className="absolute right-3 bottom-20 z-20 flex flex-col gap-4"
        >
          {/* Like */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleLike}
            className={cn(
              'flex flex-col items-center gap-1 transition-colors',
              liked ? 'text-[#ef4444]' : 'text-white/70 hover:text-white'
            )}
          >
            <motion.div
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
              whileHover={{ scale: 1.1 }}
            >
              <Heart className={cn('w-5 h-5', liked && 'fill-[#ef4444]')} />
            </motion.div>
            <span className="text-xs font-semibold">{formatNumber(likes)}</span>
          </motion.button>

          {/* Comment */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="text-white/70 hover:text-white transition-colors"
          >
            <div className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors">
              <MessageCircle className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold">{formatNumber(card.comments ?? 0)}</span>
          </motion.button>

          {/* Share */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="text-white/70 hover:text-white transition-colors"
          >
            <div className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors">
              <Share2 className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold">{formatNumber(card.shares ?? 0)}</span>
          </motion.button>

          {/* Bookmark */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleBookmark}
            className={cn(
              'transition-colors',
              bookmarked ? 'text-[#ef4444]' : 'text-white/70 hover:text-white'
            )}
          >
            <div className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors">
              <Bookmark className={cn('w-5 h-5', bookmarked && 'fill-[#ef4444]')} />
            </div>
          </motion.button>
        </motion.div>
      </div>

      {/* Card Info */}
      <div className="p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onUserClick?.(card.user.handle.replace(/^@/, ''))}
            className="flex items-center gap-2 text-left hover:opacity-80 transition-opacity"
          >
            <span className="text-base leading-none">{card.user.avatar}</span>
            <span className="text-xs font-bold text-white">{card.user.name}</span>
            <span className="text-xs text-[#71767b]">{card.user.handle}</span>
          </button>
          {card.match && (
            <button
              type="button"
              onClick={() => onMatchClick?.(card.match!.id)}
              className="text-[11px] font-semibold text-[#ef4444] hover:underline truncate max-w-[160px]"
            >
              {card.match.home} vs {card.match.away}
            </button>
          )}
        </div>
        {/* Title and Description (Caption) */}
        <div>
          <h3 className="font-bold text-white text-sm leading-tight mb-1">{card.title}</h3>
          <p className="text-xs text-[#71767b] line-clamp-2">{card.description}</p>
        </div>
      </div>
    </motion.div>
  );
}

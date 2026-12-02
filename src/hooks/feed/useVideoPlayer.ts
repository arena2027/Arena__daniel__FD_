import { useCallback, useEffect, useRef, useState } from 'react';

interface UseVideoPlayerOptions {
  autoplay?: boolean;
  loop?: boolean;
  isVisible?: boolean;
  muted?: boolean;
  onAutoplayMutedFallback?: () => void;
}

export function useVideoPlayer({
  autoplay = true,
  loop = false,
  isVisible = true,
  muted = true,
  onAutoplayMutedFallback,
}: UseVideoPlayerOptions = {}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [progress, setProgress] = useState(0);
  const onMutedFallbackRef = useRef(onAutoplayMutedFallback);

  useEffect(() => {
    onMutedFallbackRef.current = onAutoplayMutedFallback;
  }, [onAutoplayMutedFallback]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = muted;
  }, [muted]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isVisible && autoplay) {
      video.muted = muted;
      void video.play().catch(() => {
        // Fallback to muted inline playback when unmuted autoplay is blocked by browser policy.
        if (!video.muted) {
          video.muted = true;
          onMutedFallbackRef.current?.();
          void video.play().catch(() => setIsPlaying(false));
        } else {
          setIsPlaying(false);
        }
      });
    } else {
      video.pause();
    }
  }, [isVisible, autoplay, muted]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const updateProgress = () => {
      const nextDuration = Number.isFinite(video.duration) ? video.duration : 0;
      const nextTime = Number.isFinite(video.currentTime) ? video.currentTime : 0;
      setDuration(nextDuration);
      setCurrentTime(nextTime);
      setProgress(nextDuration > 0 ? Math.min(100, (nextTime / nextDuration) * 100) : 0);
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => {
      if (loop) {
        video.currentTime = 0;
        void video.play().catch(() => setIsPlaying(false));
      } else {
        setIsPlaying(false);
      }
    };

    video.addEventListener('loadedmetadata', updateProgress);
    video.addEventListener('durationchange', updateProgress);
    video.addEventListener('timeupdate', updateProgress);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('ended', handleEnded);
    updateProgress();

    return () => {
      video.removeEventListener('loadedmetadata', updateProgress);
      video.removeEventListener('durationchange', updateProgress);
      video.removeEventListener('timeupdate', updateProgress);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('ended', handleEnded);
    };
  }, [loop]);

  const play = useCallback(() => {
    const video = videoRef.current;
    if (video) void video.play().catch(() => setIsPlaying(false));
  }, []);

  const pause = useCallback(() => videoRef.current?.pause(), []);

  const togglePlay = useCallback(() => {
    if (videoRef.current?.paused) play();
    else pause();
  }, [pause, play]);

  const seek = useCallback((time: number) => {
    const video = videoRef.current;
    if (video && Number.isFinite(time) && Number.isFinite(video.duration)) {
      video.currentTime = Math.max(0, Math.min(time, video.duration));
    }
  }, []);

  return { videoRef, isPlaying, duration, currentTime, progress, play, pause, togglePlay, seek };
}

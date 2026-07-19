import { useEffect, useRef, useState } from 'react';
import { loadYouTubeIframeAPI, nearestYouTubeRate, type YTPlayer } from '../../utils/youtube';
import type { Track } from '../../types';

interface YouTubeLayerProps {
    videoId: string;
    trackId: string;
    isPlaying: boolean;
    startTime: number;
    masterTime: number;
    playbackRate: number;
    volume: number;
    isMuted: boolean;
    isMirrored: boolean;
    updateTrack: (id: string, updates: Partial<Track>, persist?: boolean) => void;
}

export const YouTubeLayer = ({
    videoId, trackId, isPlaying, startTime, masterTime,
    playbackRate, volume, isMuted, isMirrored, updateTrack,
}: YouTubeLayerProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const playerRef = useRef<YTPlayer | null>(null);
    const [isReady, setIsReady] = useState(false);
    const [hasError, setHasError] = useState(false);

    // Create the player once per mount. Nothing in this app currently lets a
    // track's videoId change after creation, so there's no reset-on-change
    // case to handle here — a new video means a new track/component instance.
    useEffect(() => {
        let cancelled = false;

        loadYouTubeIframeAPI().then((YT) => {
            if (cancelled || !containerRef.current) return;
            playerRef.current = new YT.Player(containerRef.current, {
                videoId,
                // autoplay explicitly disabled — this track should only ever
                // play in response to our own isPlaying state, never on its own.
                playerVars: { autoplay: 0, controls: 0, disablekb: 1, modestbranding: 1, playsinline: 1 },
                events: {
                    onReady: (e) => {
                        if (cancelled) return;
                        const iframe = e.target.getIframe();
                        iframe.style.width = '100%';
                        iframe.style.height = '100%';

                        // A freshly-created player for a previously-watched video can
                        // come up already in the "ended" state, which shows a persistent
                        // suggested-videos overlay that seekTo() alone doesn't dismiss.
                        // Briefly playing then pausing kicks it out of that state.
                        e.target.playVideo();
                        e.target.pauseVideo();
                        setIsReady(true);

                        const realDuration = e.target.getDuration();
                        if (realDuration > 0) {
                            // persist:true — without this, the real duration only lives
                            // in memory and every reload reverts to the placeholder.
                            updateTrack(trackId, { duration: realDuration }, true);
                        }
                    },
                    onError: () => setHasError(true),
                },
            });
        });

        return () => {
            cancelled = true;
            playerRef.current?.destroy();
            playerRef.current = null;
        };
        // trackId/updateTrack are stable for a given track; only videoId should recreate the player.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [videoId]);

    // Play/pause
    useEffect(() => {
        if (!isReady || !playerRef.current) return;
        if (isPlaying) playerRef.current.playVideo();
        else playerRef.current.pauseVideo();
    }, [isPlaying, isReady]);

    // Volume/mute
    useEffect(() => {
        if (!isReady || !playerRef.current) return;
        playerRef.current.setVolume(Math.round(volume * 100));
        if (isMuted) playerRef.current.mute();
        else playerRef.current.unMute();
    }, [volume, isMuted, isReady]);

    // Playback rate — snapped to YouTube's supported steps
    useEffect(() => {
        if (!isReady || !playerRef.current) return;
        playerRef.current.setPlaybackRate(nearestYouTubeRate(playbackRate));
    }, [playbackRate, isReady]);

    // Loose drift correction. Unlike a native <video> element, seekTo() is not
    // frame-accurate and shouldn't be called every tick — only when paused
    // (for scrubbing responsiveness) or when drift has grown large.
    useEffect(() => {
        if (!isReady || !playerRef.current) return;
        const targetTime = masterTime - startTime;
        const drift = Math.abs(playerRef.current.getCurrentTime() - targetTime);
        if (!isPlaying || drift > 1.5) {
            playerRef.current.seekTo(targetTime, true);
        }
    }, [masterTime, isPlaying, startTime, isReady]);

    if (hasError) {
        return (
            <div className="w-full h-full flex items-center justify-center bg-red-950/40 text-red-300 text-[10px] font-bold text-center p-2">
                This YouTube video can't be embedded here (removed, private, or embedding disabled).
            </div>
        );
    }

    return (
        <div
            className="absolute inset-0 w-full h-full"
            style={{ transform: isMirrored ? 'scaleX(-1)' : 'none', transition: 'transform 0.3s ease' }}
        >
            <div ref={containerRef} className="w-full h-full" />
        </div>
    );
};

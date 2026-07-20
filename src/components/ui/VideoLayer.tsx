import React, { useEffect } from 'react';

export const VideoLayer = ({ src, isPlaying, startTime, masterTime, playbackRate, volume, isMuted, isMirrored, zoom = 1, cropX = 50, cropY = 50 }: any) => {
    const videoRef = React.useRef<HTMLVideoElement>(null);

    // Sync Playback Rate
    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.playbackRate = playbackRate;
        }
    }, [playbackRate]);

    // 1. Handle Play/Pause
    useEffect(() => {
        if (!videoRef.current) return;

        if (isPlaying) {
            videoRef.current.play().catch(() => { });
        } else {
            videoRef.current.pause();
            videoRef.current.currentTime = Math.max(0, masterTime - startTime); // Snap to the correct time when paused
        }
    }, [isPlaying, masterTime, startTime]);

    // 2. Handle Volume/Mute
    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.volume = volume;
            videoRef.current.muted = isMuted;
        }
    }, [volume, isMuted]);

    // 3. Optimized Sync Logic
    useEffect(() => {
        if (!videoRef.current) return;

        const targetTime = masterTime - startTime;
        const actualTime = videoRef.current.currentTime;
        const drift = Math.abs(actualTime - targetTime);

        // If playing, only snap if the drift is huge (over 0.5s)
        // If paused (scrubbing), snap immediately for responsiveness
        if (!isPlaying || drift > 0.5) {
            videoRef.current.currentTime = targetTime;
        }
    }, [masterTime, isPlaying, startTime]);

    return (
        <video
            ref={videoRef}
            src={src}
            style={{
                transform: `${isMirrored ? 'scaleX(-1) ' : ''}scale(${zoom})`,
                transformOrigin: `${cropX}% ${cropY}%`,
                transition: 'transform 0.3s ease' // Optional: smooth transition when clicking
            }}
            className="absolute inset-0 w-full h-full object-contain z-10"
            playsInline
            disablePictureInPicture
            muted={isMuted}
        />
    );
};

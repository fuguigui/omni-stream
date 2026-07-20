import React from 'react';
import { VideoLayer } from '../ui/VideoLayer';
import { YouTubeLayer } from '../ui/YouTubeLayer';
import { TransformableWrapper } from './TransformableWrapper';
import type { Track } from '../../types';

interface CanvasMediaEngineProps {
    tracks: Track[];
    masterTime: number;
    isPlaying: boolean;
    playbackRate: number;
    volume: number;
    isMuted: boolean;
    updateTrack: (id: string, updates: Partial<Track>) => void;
    selectedTrackIds: string[];
    onSelectTrack: (id: string, options?: { multi?: boolean }) => void;
}

export const CanvasMediaEngine = ({
    tracks,
    masterTime,
    isPlaying,
    playbackRate,
    volume,
    isMuted,
    updateTrack,
    selectedTrackIds,
    onSelectTrack,
}: CanvasMediaEngineProps) => {
    
    const activeTracks = tracks.filter(track => {
        const isVisible = masterTime >= track.startTime && masterTime <= (track.startTime + track.duration);
        return isVisible && track.isDisplayed;
    });

    if (activeTracks.length === 0) {
        return (
            <div className="absolute inset-0 flex items-center justify-center text-white/10 font-bold italic select-none">
                Black Frame (No Active Media)
            </div>
        );
    }

    return (
        <>
            {activeTracks.map((track) => {
                let mediaElement: React.ReactNode = null;

                if (track.type?.startsWith('video')) {
                    mediaElement = (
                        <VideoLayer
                            src={track.url}
                            isPlaying={isPlaying}
                            startTime={track.startTime}
                            masterTime={masterTime}
                            playbackRate={playbackRate}
                            volume={volume}
                            isMuted={!track.isMuted ? isMuted : true}
                            isMirrored={track.isMirrored}
                            zoom={track.zoom}
                            cropX={track.cropX}
                            cropY={track.cropY}
                            className="w-full h-full object-cover" // Ensures it fits its transformed container box
                        />
                    );
                } else if (track.type?.startsWith('image')) {
                    mediaElement = (
                        <img
                            src={track.url}
                            alt={track.label}
                            className="w-full h-full object-cover"
                            style={{
                                transform: `scale(${track.zoom})`,
                                transformOrigin: `${track.cropX}% ${track.cropY}%`,
                            }}
                        />
                    );
                } else if (track.type === 'youtube' && track.youtubeId) {
                    mediaElement = (
                        <YouTubeLayer
                            videoId={track.youtubeId}
                            trackId={track.id}
                            isPlaying={isPlaying}
                            startTime={track.startTime}
                            masterTime={masterTime}
                            playbackRate={playbackRate}
                            volume={volume}
                            isMuted={!track.isMuted ? isMuted : true}
                            isMirrored={track.isMirrored}
                            updateTrack={updateTrack}
                        />
                    );
                } else {
                    mediaElement = (
                        <div className="w-full h-full flex items-center justify-center bg-blue-500/10 border border-blue-500/20">
                            <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest bg-black/60 px-2 py-1 rounded">
                                {track.label} (Audio)
                            </span>
                        </div>
                    );
                }

                return (
                    <TransformableWrapper
                        key={track.id}
                        track={track}
                        updateTrack={updateTrack}
                        isSelected={selectedTrackIds.includes(track.id)}
                        onSelect={(options) => onSelectTrack(track.id, options)}
                    >
                        {mediaElement}
                    </TransformableWrapper>
                );
            })}
        </>
    );
};

import React, { useState } from "react";

interface PlaybackControlsProps {
  videoRef: React.RefObject<HTMLVideoElement>;
}

const PlaybackControls: React.FC<PlaybackControlsProps> = ({ videoRef }) => {
  const [playbackRate, setPlaybackRate] = useState<number>(1);

  const handleRateChange = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate; // Update the playback rate of the video
    }
  };

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play(); // Play the video
      } else {
        videoRef.current.pause(); // Pause the video
      }
    }
  };

  return (
    <div className="flex items-center space-x-4">
      <button
        onClick={handlePlayPause}
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Play/Pause
      </button>
      <label htmlFor="playbackRate">Speed:</label>
      <input
        id="playbackRate"
        type="range"
        min={0.1}
        max={4.0}
        step={0.1}
        value={playbackRate}
        onChange={(e) => handleRateChange(parseFloat(e.target.value))}
        className="w-32"
      />
      <span>{playbackRate.toFixed(1)}x</span>
    </div>
  );
};

export default PlaybackControls;

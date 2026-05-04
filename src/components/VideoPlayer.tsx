import React from "react";

interface VideoPlayerProps {
  videoUrl: string; // URL of the video to be played
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ videoUrl }) => {
  if (!videoUrl) {
    return <p className="text-center text-gray-500">No video selected</p>;
  }

  return (
    <div className="video-container">
      <video
        src={videoUrl}
        controls
        className="w-full h-auto"
        style={{ maxHeight: "500px" }}
      >
        Your browser does not support the video tag.
      </video>
    </div>
  );
};

export default VideoPlayer;

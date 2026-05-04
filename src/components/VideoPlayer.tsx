import React from "react";
import PlaybackControls from "./PlaybackControls";

interface VideoPlayerProps {
    videoUrl: string; // URL of the video to be played
    videoRef: React.RefObject<HTMLVideoElement>; // Ref to the video element for plugin interactions
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ videoUrl, videoRef }) => {
    if (!videoUrl) {
        return <p className="text-center text-gray-500">No video selected</p>;
    }

    return (
        <div className="video-container">
            <video
                src={videoUrl}
                ref={videoRef}
                controls
                className="w-full h-auto"
                style={{ maxHeight: "500px" }}
            >
                Your browser does not support the video tag.
            </video>
            <PlaybackControls videoRef={videoRef} />
        </div>
    );
};

export default VideoPlayer;

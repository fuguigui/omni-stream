import React, { useRef } from "react";

const MultiView: React.FC = () => {
  const videoARef = useRef<HTMLVideoElement | null>(null);
  const videoBRef = useRef<HTMLVideoElement | null>(null);

  const syncVideos = () => {
    if (videoARef.current && videoBRef.current) {
      videoBRef.current.currentTime = videoARef.current.currentTime;
    }
  };

  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <video
          ref={videoARef}
          src="videoA.mp4"
          controls
          className="w-full h-auto"
        >
          Your browser does not support the video tag.
        </video>
      </div>
      <div>
        <video
          ref={videoBRef}
          src="videoB.mp4"
          controls
          className="w-full h-auto"
        >
          Your browser does not support the video tag.
        </video>
      </div>
      <button
        onClick={syncVideos}
        className="col-span-2 bg-blue-500 text-white px-4 py-2 rounded"
      >
        Sync Videos
      </button>
    </div>
  );
};

export default MultiView;

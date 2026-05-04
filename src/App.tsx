import React, { useRef, useState } from "react";
import DragDropZone from "./components/DragDropZone";
import VideoPlayer from "./components/VideoPlayer";
import VideoList from "./components/VideoList";
import PlaybackControls from "./components/PlaybackControls";
import MultiView from "./components/MultiView";

interface Video {
  id: string;
  url: string;
  name: string;
}

const App: React.FC = () => {
  const [videoUrl, setVideoUrl] = useState<string>("");
  const [videos, setVideos] = useState<Video[]>([]);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const handleFileSelect = (file: File) => {
    const videoUrl = URL.createObjectURL(file);
    const newVideo: Video = {
      id: Date.now().toString(),
      url: videoUrl,
      name: file.name,
    };
    setVideos([...videos, newVideo]);
  };

  const handleDisplayVideo = (video: Video) => {
    setVideoUrl(video.url);
  };

  const handleDeleteVideo = (id: string) => {
    setVideos(videos.filter((video) => video.id !== id));
    if (videos.find((v) => v.id === id)?.url === videoUrl) {
      setVideoUrl("");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <h1 className="text-3xl font-bold mb-6">OmniStream</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <DragDropZone onFileSelect={handleFileSelect} />
          
          {videoUrl && (
            <div className="mt-6">
              <div className="mb-4">
                <video
                  ref={videoRef}
                  src={videoUrl}
                  controls
                  className="w-full h-auto rounded shadow"
                >
                  Your browser does not support the video tag.
                </video>
              </div>
              <PlaybackControls videoRef={videoRef} />
            </div>
          )}
          
          {!videoUrl && videos.length > 0 && (
            <p className="text-center text-gray-500 mt-6">Select a video to play</p>
          )}
        </div>

        <div>
          <VideoList
            videos={videos}
            onDisplay={handleDisplayVideo}
            onDelete={handleDeleteVideo}
          />
        </div>
      </div>

      <div className="mt-8">
        <MultiView />
      </div>
    </div>
  );
};

export default App;

import React, { useRef, useState } from "react";
import DragDropZone from "./components/DragDropZone";
import VideoPlayer from "./components/VideoPlayer";
import VideoList from "./components/VideoList";
import VideoEditor from "./components/VideoEditor";
import PlaybackControls from "./components/PlaybackControls";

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
    <div className="flex flex-col w-screen h-screen bg-[#0F0F0F] text-[#E0E0E0] overflow-hidden">
      <VideoEditor />
      {/* <h1 className="text-3xl font-bold mb-6">OmniStream</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <DragDropZone onFileSelect={handleFileSelect} />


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

        {videoUrl && (
          <div className="mt-6">
            <div className="mb-4">
              <VideoPlayer videoUrl={videoUrl} videoRef={videoRef} />
            </div>
          </div>
        )}

      </div> */}
    </div>
  );
};

export default App;

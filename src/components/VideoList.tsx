import React from "react";
import { Trash2, Eye } from "lucide-react";

interface Video {
  id: string;
  url: string;
  name: string;
}

interface VideoListProps {
  videos: Video[];
  onDisplay: (video: Video) => void;
  onDelete: (id: string) => void;
}

const VideoList: React.FC<VideoListProps> = ({ videos, onDisplay, onDelete }) => {
  if (videos.length === 0) {
    return <p className="text-center text-gray-500">No videos added yet</p>;
  }

  return (
    <div className="mt-6">
      <h2 className="text-xl font-bold mb-4">Video List</h2>
      <div className="space-y-2">
        {videos.map((video) => (
          <div
            key={video.id}
            className="flex items-center justify-between bg-white p-4 rounded shadow"
          >
            <span className="text-gray-800">{video.name}</span>
            <div className="flex space-x-2">
              <button
                onClick={() => onDisplay(video)}
                className="bg-green-500 text-white px-3 py-2 rounded flex items-center space-x-1 hover:bg-green-600"
              >
                <Eye size={18} />
                <span>Display</span>
              </button>
              <button
                onClick={() => onDelete(video.id)}
                className="bg-red-500 text-white px-3 py-2 rounded flex items-center space-x-1 hover:bg-red-600"
              >
                <Trash2 size={18} />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default VideoList;

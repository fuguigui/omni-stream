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
      <h2 className="text-xl font-bold mb-4">Added Videos</h2>
      <div className="overflow-x-auto">
        <table className="w-full bg-white rounded shadow">
          <thead>
            <tr className="bg-gray-300 border-b">
              <th className="px-6 py-3 text-center font-semibold text-gray-800">Video Name</th>
              <th className="px-6 py-3 text-center font-semibold text-gray-800">Actions</th>
            </tr>
          </thead>
          <tbody>
            {videos.map((video) => (
              <tr key={video.id} className="border-b hover:bg-gray-100 transition">
                <td className="px-6 py-4 text-center text-gray-800">{video.name}</td>
                <td className="px-6 py-4 text-center space-x-2 flex justify-center">
                  <button
                    onClick={() => onDisplay(video)}
                    className="bg-gray-400 text-white px-3 py-2 rounded flex items-center space-x-1 hover:bg-green-500 transition-colors"
                  >
                    <Eye size={18} />
                    <span>Display</span>
                  </button>
                  <button
                    onClick={() => onDelete(video.id)}
                    className="bg-gray-400 text-white px-3 py-2 rounded flex items-center space-x-1 hover:bg-red-500 transition-colors"
                  >
                    <Trash2 size={18} />
                    <span>Delete</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default VideoList;

import React from "react";

interface DragDropZoneProps {
  onFileSelect: (file: File) => void;
}

const DragDropZone: React.FC<DragDropZoneProps> = ({ onFileSelect }) => {
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("video/")) {
      onFileSelect(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("video/")) {
      onFileSelect(file);
    }
  };

  return (
    <div className="border-2 border-dashed border-gray-400 p-6 text-center rounded bg-gray-50">
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className="p-4"
      >
        <p className="text-gray-600 mb-2">Drag & Drop your video file here</p>
      </div>
      <p className="my-2 text-gray-500">or</p>
      <input
        type="file"
        accept="video/*"
        onChange={handleFileChange}
        className="block mx-auto"
      />
    </div>
  );
};

export default DragDropZone;

import React from "react";

interface DragDropZoneProps {
  onFileSelect: (file: File) => void;
}

const DragDropZone: React.FC<DragDropZoneProps> = ({ onFileSelect }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("video/")) {
      onFileSelect(file);
    }
  };

  return (
    <div className="border-2 border-dashed border-gray-400 p-6 text-center rounded bg-gray-50">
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

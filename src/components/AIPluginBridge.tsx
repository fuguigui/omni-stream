import React from "react";

interface AIPluginBridgeProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  currentTime: number;
}

const AIPluginBridge: React.FC<AIPluginBridgeProps> = ({ videoRef, currentTime }) => {
  return (
    <div className="p-4 border">
      <h3>AI Insights</h3>
      <p>Current Time: {currentTime}</p>
      {/* Add plugin-specific content here */}
    </div>
  );
};

export default AIPluginBridge;

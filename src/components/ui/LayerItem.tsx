import React from 'react';

interface LayerItemProps {
  label: string;
  active?: boolean;
  image?: string; // Optional: used for the PIP layer thumbnail
}

export const LayerItem = ({ label, active = false, image }: LayerItemProps) => {
  return (
    <div 
      className={`flex items-center gap-4 p-2.5 rounded-xl cursor-pointer border transition-all duration-200 ${
        active 
          ? 'bg-white/[0.05] border-white/10 shadow-inner' 
          : 'border-transparent hover:bg-white/[0.02]'
      }`}
    >
      {/* Thumbnail Preview Box */}
      <div className="w-12 h-7 bg-[#1A1A1A] rounded-md overflow-hidden border border-white/5 shrink-0">
        {image ? (
          <img 
            src={image} 
            className={`w-full h-full object-cover transition-opacity ${active ? 'opacity-80' : 'opacity-40 grayscale'}`} 
            alt="layer preview" 
          />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br from-blue-600/20 to-purple-600/20 ${active ? 'opacity-100' : 'opacity-30'}`} />
        )}
      </div>

      {/* Layer Name */}
      <span className={`text-[13px] font-medium truncate ${active ? 'text-white' : 'text-gray-500'}`}>
        {label}
      </span>

      {/* Optional: Active Indicator Dot */}
      {active && (
        <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
      )}
    </div>
  );
};

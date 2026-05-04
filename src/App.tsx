import React, { useRef, useState } from "react";
import { Header } from './components/layout/Header';
import { LeftSidebar } from './components/layout/LeftSidebar';
import { Canvas } from './components/layout/Canvas';
import { RightSidebar } from './components/layout/RightSidebar';

const App: React.FC = () => {
  const [sources, setSources] = useState([]);
    const [tracks, setTracks] = useState([]);
    const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);

    return (
      <div className="flex flex-col h-screen bg-[#121212] text-gray-300 font-sans overflow-hidden">
          <Header />
          <main className="flex flex-1 overflow-hidden">
              <LeftSidebar
                  sources={sources}
                  setSources={setSources}
                  selectedSourceId={selectedSourceId}
                  onSelectSource={setSelectedSourceId}
              />
              <Canvas tracks={tracks} setTracks={setTracks} sources={sources} />
              <RightSidebar
                  tracks={tracks}
                  setTracks={setTracks}
              />
          </main>
      </div>
  );
};

export default App;

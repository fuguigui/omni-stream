import React from 'react';
import { Header } from './layout/Header';
import { LeftSidebar } from './layout/LeftSidebar';
import { Canvas } from './layout/Canvas';
import { RightSidebar } from './layout/RightSidebar';

export default function VideoEditor() {
    return (
        <div className="flex flex-col h-screen bg-[#121212] text-gray-300 font-sans overflow-hidden">
            <Header />
            <main className="flex flex-1 overflow-hidden">
                <LeftSidebar />
                <Canvas />
                <RightSidebar />
            </main>
        </div>
    );
}


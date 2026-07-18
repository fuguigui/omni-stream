# OmniStream

OmniStream is a browser-based multi-track video editor. Drop in videos, images, or audio, arrange them freely on a canvas, scrub a shared timeline, and everything persists locally via IndexedDB — no backend, no upload.

## Features

- **Multi-Track Media Import** — Add multiple video, image, and audio files at once via a file picker; each becomes an independent track.
- **Freeform Canvas Layout** — Drag and resize each track directly on the preview canvas (`TransformableWrapper`) to build custom multi-view compositions.
- **Synchronized Timeline** — A shared master clock drives playback across all tracks, with a clickable/scrubbable timeline axis and per-track rows.
- **Playback Controls** — Play/pause, seek, volume/mute, adjustable playback speed, and fullscreen preview. Keyboard shortcuts: `Space` to play/pause, `←`/`→` to jump 3s.
- **Per-Track Controls** — Toggle visibility, mute, or horizontal mirror flip independently for each track; search/filter the track list by name.
- **Local Persistence** — Tracks and their source files are saved to IndexedDB (via `idb`) so your project survives a page reload.

## Project Structure

```
├── public/                       # Static assets (favicon, icons)
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx        # Top app bar
│   │   │   ├── Sidebar.tsx       # Media library: import, search, per-track controls
│   │   │   └── Canvas.tsx        # Preview canvas + timeline + playback controls
│   │   ├── ui/
│   │   │   ├── CanvasMediaEngine.tsx   # Renders all visible tracks in sync
│   │   │   ├── VideoLayer.tsx          # Single video/image/audio layer
│   │   │   ├── TransformableWrapper.tsx # Drag-to-move / resize handles
│   │   │   ├── TimelineAxis.tsx        # Scrubbable master timeline
│   │   │   ├── TrackRow.tsx            # Per-track timeline row
│   │   │   ├── PlaybackControls.tsx    # Play/pause, volume, speed, fullscreen
│   │   │   ├── LayerItem.tsx
│   │   │   └── NavItem.tsx
│   │   ├── DragDropZone.tsx
│   │   ├── PlaybackControls.tsx
│   │   ├── VideoList.tsx
│   │   └── VideoPlayer.tsx
│   ├── utils/
│   │   └── db.ts                 # IndexedDB read/write helpers (idb)
│   ├── types.ts                  # Shared `Track` type
│   ├── App.tsx                   # App shell: Header + Sidebar + Canvas
│   ├── App.css / index.css       # Styles (Tailwind)
│   └── main.tsx                  # Entry point
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.ts
└── tsconfig*.json
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm

### Installation

```sh
git clone https://github.com/fuguigui/omni-stream.git
cd omni-stream
npm install
```

### Development

```sh
npm run dev
```

The app will be available at `http://localhost:5173`.

### Build

```sh
npm run build
```

### Preview the production build

```sh
npm run preview
```

### Lint

```sh
npm run lint
```

## Tech Stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/) for dev server and bundling
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [idb](https://github.com/jakearchibald/idb) for IndexedDB persistence
- [lucide-react](https://lucide.dev/) for icons
- [video.js](https://videojs.com/) for video playback

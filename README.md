# OmniStream

OmniStream is a React-based video player application built with TypeScript and Vite. It provides features such as drag-and-drop video uploads, synchronized multi-video playback, playback speed controls, and AI plugin integration.

## Features

- **Drag & Drop Video Upload**: Easily upload video files using the drag-and-drop interface.
- **Video Playback**: Play videos with customizable playback options.
- **Playback Controls**: Adjust playback speed dynamically.
- **Multi-View Synchronization**: Synchronize playback between multiple videos.
- **AI Plugin Integration**: Display AI-generated insights during video playback.

## Project Structure

```
├── public/ # Static assets ├── src/ # Source code │ ├── components/ # React components │ │ ├── AIPluginBridge.tsx │ │ ├── DragDropZone.tsx │ │ ├── MultiView.tsx │ │ ├── PlaybackControls.tsx │ │ └── VideoPlayer.tsx │ ├── App.tsx # Main application component │ ├── App.css # Application styles │ ├── index.css # Global styles │ └── main.tsx # Application entry point ├── index.html # HTML template ├── package.json # Project metadata and dependencies ├── tsconfig.json # TypeScript configuration ├── vite.config.ts # Vite configuration └── README.md # Project documentation
```


## Getting Started

### Prerequisites

Ensure you have the following installed:

- Node.js (v16 or higher)
- npm (v8 or higher)

### Installation

1. Clone the repository:
   ```sh
   git clone https://github.com/your-username/omni-stream.git
   cd omni-stream
   ```

2. Install dependencies:

    ```sh
    npm install
    ```

## Development
Start the development server:

```sh
npm run dev
```

The application will be available at `http://localhost:5173`.

### Build

To build the project for production:

```sh
npm run build
```

### Preview
To preview the production build:

```sh
npm run preview
```

### Linting
Run ESLint to check for code quality issues:

```sh
npm run lint
```


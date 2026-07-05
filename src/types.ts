export interface MediaFile {
    id: string; // Unique identifier for the file
    file: any; // File name
    label: string; // File URL or name
    type?: string; // Optional file type (e.g., "video", "image", "audio")
    icon: React.ReactNode; // Icon representing the file type
}


export interface Track {
    id: string;
    label: string;
    file: File; // Added to store the actual file reference
    url: string; // URL for the media file (e.g., Blob URL)
    type: string; // File type (e.g., "video/mp4")
    startTime: number;
    duration: number;
    // Additional properties for track management
    isMuted: boolean;
    isMirrored: boolean;
    isDisplayed: boolean;
    // Spatial layout properties (represented in dynamic percentage 0 - 100)
    x: number;
    y: number;
    width: number;
    height: number;
}

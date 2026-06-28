export interface MediaFile {
    id: string; // Unique identifier for the file
    file: any; // File name
    label: string; // File URL or path
    type?: string; // Optional file type (e.g., "video", "image", "audio")
    icon: React.ReactNode; // Icon representing the file type
}


export interface Track {
    id: string;
    label: string;
    startTime: number;
    duration: number;
    url: string; // URL for the media file (e.g., Blob URL)
    file?: File; // Added to store the actual file reference
    type: string; // File type (e.g., "video/mp4")
    isMuted: boolean;
    isMirrored: boolean;
    isDisplayed: boolean;
}

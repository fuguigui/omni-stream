export interface MediaFile {
    id: string; // Unique identifier for the file
    file: any; // File name
    label: string; // File URL or path
    type: string; // File type (e.g., "video/mp4")
    icon: React.ReactNode; // Icon representing the file type
}

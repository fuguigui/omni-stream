export interface Track {
    id: string;
    label: string;
    file?: File; // Present for local uploads; absent for remote sources (e.g. YouTube)
    url: string; // Blob URL for local files, or the canonical source URL otherwise
    type: string; // File type (e.g., "video/mp4") or "youtube" for embedded YouTube tracks
    youtubeId?: string; // Present only when type === "youtube"

    // Video Play properties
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

    // Crop/zoom into the source frame, independent of the box's own position/size
    // above. zoom is a scale factor (1 = no zoom); cropX/cropY (0-100) are the
    // focus point kept fixed as zoom increases, applied as the CSS
    // transform-origin for a `scale(zoom)` transform on the media element.
    zoom: number;
    cropX: number;
    cropY: number;
}

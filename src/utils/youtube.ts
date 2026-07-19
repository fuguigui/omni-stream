// Minimal ambient types for the parts of the YouTube IFrame Player API we use.
// Not the full official typings — just enough to drive playback from Canvas.tsx.
export interface YTPlayer {
    playVideo(): void;
    pauseVideo(): void;
    seekTo(seconds: number, allowSeekAhead: boolean): void;
    mute(): void;
    unMute(): void;
    setVolume(volume: number): void;
    setPlaybackRate(rate: number): void;
    getDuration(): number;
    getCurrentTime(): number;
    getIframe(): HTMLIFrameElement;
    destroy(): void;
}

interface YTPlayerOptions {
    videoId: string;
    playerVars?: Record<string, number | string>;
    events?: {
        onReady?: (event: { target: YTPlayer }) => void;
        onError?: (event: { data: number }) => void;
    };
}

declare global {
    interface Window {
        YT?: {
            Player: new (elementOrId: HTMLElement | string, options: YTPlayerOptions) => YTPlayer;
        };
        onYouTubeIframeAPIReady?: () => void;
    }
}

let apiPromise: Promise<NonNullable<Window['YT']>> | null = null;

// Loads the YouTube IFrame API script exactly once per page, regardless of how
// many YouTube tracks request it.
export const loadYouTubeIframeAPI = (): Promise<NonNullable<Window['YT']>> => {
    if (window.YT?.Player) {
        return Promise.resolve(window.YT);
    }
    if (apiPromise) {
        return apiPromise;
    }

    apiPromise = new Promise((resolve) => {
        const previousCallback = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
            previousCallback?.();
            resolve(window.YT!);
        };

        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(script);
    });

    return apiPromise;
};

// Extracts the video ID from the common YouTube URL shapes:
// watch?v=, youtu.be/, /embed/, /shorts/. Returns null if the URL isn't
// recognized as a YouTube video link (playlist/radio params are ignored).
export const parseYouTubeVideoId = (input: string): string | null => {
    let url: URL;
    try {
        url = new URL(input.trim());
    } catch {
        return null;
    }

    const host = url.hostname.replace(/^www\.|^m\./, '');
    const isIdLike = (id: string | null) => (id && /^[\w-]{6,}$/.test(id) ? id : null);

    if (host === 'youtu.be') {
        return isIdLike(url.pathname.slice(1).split('/')[0] || null);
    }

    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
        if (url.pathname === '/watch') {
            return isIdLike(url.searchParams.get('v'));
        }
        const embedMatch = url.pathname.match(/^\/embed\/([^/?]+)/);
        if (embedMatch) return isIdLike(embedMatch[1]);
        const shortsMatch = url.pathname.match(/^\/shorts\/([^/?]+)/);
        if (shortsMatch) return isIdLike(shortsMatch[1]);
    }

    return null;
};

// YouTube's IFrame API only supports these discrete playback rates.
const YT_RATE_STEPS = [0.25, 0.5, 1, 1.25, 1.5, 2];

export const nearestYouTubeRate = (rate: number): number =>
    YT_RATE_STEPS.reduce((best, step) => (Math.abs(step - rate) < Math.abs(best - rate) ? step : best));

export const youtubeThumbnailUrl = (videoId: string): string =>
    `https://img.youtube.com/vi/${videoId}/default.jpg`;

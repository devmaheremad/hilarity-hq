// The upload rules, shared by the browser and the server.
export const MAX_FILE_SIZE = 15000000; // 15 MB in bytes

export const VIDEO_EXTENSIONS = {
	"video/mp4": "mp4",
	"video/webm": "webm",
	"video/ogg": "ogg",
} as const;

export type VideoMimeType = keyof typeof VIDEO_EXTENSIONS;

export const isVideoMimeType = (type: string): type is VideoMimeType =>
	Object.keys(VIDEO_EXTENSIONS).includes(type);

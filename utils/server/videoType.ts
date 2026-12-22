import { VideoMimeType } from "@/utils/videoRules";

// Reads the real type from the first bytes: the name and the type a browser
// sends can be anything.
export const detectVideoType = (file: Buffer): VideoMimeType | null => {
	if (file.length < 12) return null;
	if (file.toString("latin1", 4, 8) === "ftyp") return "video/mp4";
	if (file.readUInt32BE(0) === 0x1a45dfa3) return "video/webm";
	if (file.toString("latin1", 0, 4) === "OggS") return "video/ogg";

	return null;
};

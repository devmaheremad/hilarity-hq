import { readBody } from "@/utils/server/body";
import { requireEnv } from "@/utils/server/env";
import { getSessionUserId, isSameOrigin } from "@/utils/server/session";
import {
	isVideoMimeType,
	MAX_FILE_SIZE,
	VideoMimeType,
	VIDEO_EXTENSIONS,
} from "@/utils/videoRules";
import { generateClientTokenFromReadWriteToken } from "@vercel/blob/client";
import { randomUUID } from "crypto";
import type { NextApiRequest, NextApiResponse } from "next";

const TOKEN_LIFETIME_MS = 10 * 60 * 1000;

const blobToken = requireEnv("BLOB_READ_WRITE_TOKEN");

const isVideoType = (value: unknown): value is VideoMimeType =>
	typeof value === "string" && isVideoMimeType(value);

const isAllowedSize = (value: unknown): value is number =>
	Number.isInteger(value) &&
	(value as number) > 0 &&
	(value as number) <= MAX_FILE_SIZE;

// Step 1 of an upload: a signed-in user gets a short-lived permission to put
// one video in the temporary store. The file itself never passes through here,
// because a Vercel function accepts 4.5 MB at most.
const handler = async (
	req: NextApiRequest,
	res: NextApiResponse<{ pathname: string; token: string } | { error: string }>
) => {
	if (req.method !== "POST") {
		res.setHeader("Allow", "POST");
		return res.status(405).json({ error: "Method not allowed" });
	}

	if (!isSameOrigin(req)) return res.status(403).json({ error: "Forbidden" });

	const userId = await getSessionUserId(req);
	if (!userId) return res.status(401).json({ error: "Please sign in" });

	const body = readBody<{ contentType: VideoMimeType; size: number }>(
		req.body,
		{ contentType: isVideoType, size: isAllowedSize }
	);
	if (!body) return res.status(400).json({ error: "Video not accepted" });

	const { contentType } = body;
	const pathname = `uploads/${userId}/${randomUUID()}.${VIDEO_EXTENSIONS[contentType]}`;
	const token = await generateClientTokenFromReadWriteToken({
		token: blobToken,
		pathname,
		allowedContentTypes: [contentType],
		maximumSizeInBytes: MAX_FILE_SIZE,
		validUntil: Date.now() + TOKEN_LIFETIME_MS,
		ttlDays: 1, // an upload that is never finished is deleted by itself
	});

	return res.status(200).json({ pathname, token });
};

export default handler;

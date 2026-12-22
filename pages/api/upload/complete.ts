import { UploadedVideo } from "@/@types/video.types";
import { client } from "@/utils/client";
import { isText, readBody } from "@/utils/server/body";
import { requireEnv } from "@/utils/server/env";
import { getSessionUserId, isSameOrigin } from "@/utils/server/session";
import { detectVideoType } from "@/utils/server/videoType";
import { MAX_FILE_SIZE } from "@/utils/videoRules";
import { del, get } from "@vercel/blob";
import type { NextApiRequest, NextApiResponse } from "next";

const blobToken = requireEnv("BLOB_READ_WRITE_TOKEN");

const PATHNAME =
	/^uploads\/[A-Za-z0-9_-]{1,128}\/[0-9a-f-]{36}\.(mp4|webm|ogg)$/;

const readFile = async (pathname: string): Promise<Buffer | null> => {
	const file = await get(pathname, {
		access: "private",
		token: blobToken,
		useCache: false,
	});
	if (file?.statusCode !== 200 || file.blob.size > MAX_FILE_SIZE) return null;

	return Buffer.from(await new Response(file.stream).arrayBuffer());
};

const saveVideo = async (
	pathname: string,
	filename: string
): Promise<UploadedVideo | null> => {
	const file = await readFile(pathname);
	const contentType = file && detectVideoType(file);
	if (!file || !contentType) return null;

	const asset = await client.assets.upload("file", file, {
		contentType,
		filename,
	});

	return { _id: asset._id, url: asset.url };
};

// Step 2 of an upload: the server reads the temporary file, checks what it
// really is, saves it to Sanity and deletes the temporary copy.
const handler = async (
	req: NextApiRequest,
	res: NextApiResponse<UploadedVideo | { error: string }>
) => {
	if (req.method !== "POST") {
		res.setHeader("Allow", "POST");
		return res.status(405).json({ error: "Method not allowed" });
	}

	if (!isSameOrigin(req)) return res.status(403).json({ error: "Forbidden" });

	const userId = await getSessionUserId(req);
	if (!userId) return res.status(401).json({ error: "Please sign in" });

	const body = readBody<{ pathname: string; filename: string }>(req.body, {
		pathname: isText(PATHNAME, 200),
		filename: isText(/./, 255),
	});
	if (!body) return res.status(400).json({ error: "Invalid request" });

	const { pathname, filename } = body;
	if (!pathname.startsWith(`uploads/${userId}/`)) {
		return res.status(403).json({ error: "Forbidden" });
	}

	let video: UploadedVideo | null = null;
	let failed = false;

	try {
		video = await saveVideo(pathname, filename);
	} catch (error) {
		console.error("Saving the video failed", (error as Error).message);
		failed = true;
	}

	// Before the answer: a Vercel function can be paused once it has answered.
	await del(pathname, { token: blobToken }).catch((error: Error) =>
		console.error("Deleting the temporary video failed", error.message)
	);

	if (failed) return res.status(502).json({ error: "Upload failed" });
	if (!video) return res.status(400).json({ error: "Video not accepted" });
	return res.status(200).json(video);
};

export default handler;

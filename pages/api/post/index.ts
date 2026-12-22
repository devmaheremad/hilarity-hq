import { VideoTypes } from "@/@types/video.types";
import { client } from "@/utils/client";
import { allPostsQuery } from "@/utils/queries";
import { isText, readBody } from "@/utils/server/body";
import { getSessionUserId, isSameOrigin } from "@/utils/server/session";
import { isTopic, Topic } from "@/utils/topics";
import type { NextApiRequest, NextApiResponse } from "next";

const MAX_CAPTION_LENGTH = 5000;

// The id Sanity gave the video when /api/upload/complete saved it.
const VIDEO_ID = /^file-[A-Za-z0-9_]+-[a-z0-9]+$/;

type NewPost = { caption: string; topic: Topic; videoId: string };

const handler = async (
	req: NextApiRequest,
	res: NextApiResponse<VideoTypes[] | { _id: string } | { error: string }>
) => {
	if (req.method === "GET") {
		const query = allPostsQuery();
		const data: VideoTypes[] = await client.fetch(query);
		return res.status(200).json(data);
	}

	if (req.method !== "POST") {
		res.setHeader("Allow", "GET, POST");
		return res.status(405).json({ error: "Method not allowed" });
	}

	if (!isSameOrigin(req)) return res.status(403).json({ error: "Forbidden" });

	const userId = await getSessionUserId(req);
	if (!userId) return res.status(401).json({ error: "Please sign in" });

	const body = readBody<NewPost>(req.body, {
		caption: isText(/\S/, MAX_CAPTION_LENGTH),
		topic: isTopic,
		videoId: isText(VIDEO_ID, 200),
	});
	if (!body) return res.status(400).json({ error: "Invalid request" });

	// The browser only says what to post. The document itself, and who it
	// belongs to, come from here.
	const { caption, topic, videoId } = body;
	try {
		const post = await client.create({
			_type: "post",
			caption,
			video: {
				_type: "file",
				asset: { _type: "reference", _ref: videoId },
			},
			userId,
			postedBy: { _type: "postedBy", _ref: userId },
			topic,
		});
		return res.status(201).json({ _id: post._id });
	} catch (error) {
		console.error("Saving the post failed", (error as Error).message);
		return res.status(502).json({ error: "Saving the post failed" });
	}
};

export default handler;

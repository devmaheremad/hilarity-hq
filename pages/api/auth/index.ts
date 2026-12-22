import { UserPostedToSanity } from "@/@types/userSanity";
import { client } from "@/utils/client";
import { isText, readBody } from "@/utils/server/body";
import { verifyGoogleCredential } from "@/utils/server/google";
import { endSession, isSameOrigin, startSession } from "@/utils/server/session";
import type { NextApiRequest, NextApiResponse } from "next";

const handler = async (
	req: NextApiRequest,
	res: NextApiResponse<UserPostedToSanity | { error: string }>
) => {
	if (req.method !== "POST" && req.method !== "DELETE") {
		res.setHeader("Allow", "POST, DELETE");
		return res.status(405).json({ error: "Method not allowed" });
	}

	if (!isSameOrigin(req)) return res.status(403).json({ error: "Forbidden" });

	if (req.method === "DELETE") {
		endSession(res);
		return res.status(204).end();
	}

	const body = readBody<{ credential: string }>(req.body, {
		credential: isText(/^[\w-]+\.[\w-]+\.[\w-]+$/, 8192),
	});
	if (!body) return res.status(400).json({ error: "Invalid request" });

	const user = await verifyGoogleCredential(body.credential);
	if (!user) return res.status(401).json({ error: "Sign-in failed" });

	try {
		await client.createIfNotExists(user);
	} catch (error) {
		console.error("Saving the user failed", (error as Error).message);
		return res.status(502).json({ error: "Sign-in failed" });
	}

	await startSession(res, user._id);
	return res.status(200).json(user);
};

export default handler;

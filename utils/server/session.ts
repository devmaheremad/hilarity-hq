import { jwtVerify, SignJWT } from "jose";
import type { NextApiRequest, NextApiResponse } from "next";
import { requireEnv } from "./env";

const COOKIE_NAME = "hq_session";
const MAX_AGE_SECONDS = 60 * 60 * 24;
const MIN_SECRET_LENGTH = 32;

const secret = requireEnv("SESSION_SECRET");

if (secret && secret.length < MIN_SECRET_LENGTH) {
	throw new Error(
		`SESSION_SECRET must be at least ${MIN_SECRET_LENGTH} characters long.`
	);
}

const key = new TextEncoder().encode(secret);

const setCookie = (res: NextApiResponse, value: string, maxAge: number) => {
	const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
	res.setHeader(
		"Set-Cookie",
		`${COOKIE_NAME}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`
	);
};

export const startSession = async (res: NextApiResponse, userId: string) => {
	const token = await new SignJWT({})
		.setProtectedHeader({ alg: "HS256" })
		.setSubject(userId)
		.setIssuedAt()
		.setExpirationTime(`${MAX_AGE_SECONDS}s`)
		.sign(key);

	setCookie(res, token, MAX_AGE_SECONDS);
};

export const endSession = (res: NextApiResponse) => setCookie(res, "", 0);

export const getSessionUserId = async (
	req: NextApiRequest
): Promise<string | null> => {
	const token = req.cookies[COOKIE_NAME];
	if (!token) return null;

	try {
		const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
		return payload.sub ?? null;
	} catch {
		return null;
	}
};

// The session is a cookie, so requests sent from another site are refused.
export const isSameOrigin = (req: NextApiRequest): boolean => {
	const { origin, host } = req.headers;
	if (!origin || !host) return false;

	try {
		return new URL(origin).host === host;
	} catch {
		return false;
	}
};

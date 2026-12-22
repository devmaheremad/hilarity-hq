import { UserPostedToSanity } from "@/@types/userSanity";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { isText } from "./body";

const GOOGLE_KEYS = createRemoteJWKSet(
	new URL("https://www.googleapis.com/oauth2/v3/certs")
);

const isUserId = isText(/^[A-Za-z0-9_-]+$/, 128);

// Returns the user only when Google signed the credential for this site.
export const verifyGoogleCredential = async (
	credential: string
): Promise<UserPostedToSanity | null> => {
	const audience = process.env.NEXT_PUBLIC_GOOGLE_API_TOKEN;
	if (!audience) {
		throw new Error(
			"NEXT_PUBLIC_GOOGLE_API_TOKEN is not set. See .env.example."
		);
	}

	try {
		const { payload } = await jwtVerify(credential, GOOGLE_KEYS, {
			algorithms: ["RS256"],
			audience,
			issuer: ["https://accounts.google.com", "accounts.google.com"],
			requiredClaims: ["sub", "exp"],
			clockTolerance: 10,
		});
		const { sub, name, picture } = payload;
		if (!isUserId(sub)) return null;

		return {
			_id: sub,
			_type: "user",
			userName: typeof name === "string" ? name : "",
			image: typeof picture === "string" ? picture : "",
		};
	} catch {
		return null;
	}
};

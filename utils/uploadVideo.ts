import { UploadedVideo } from "@/@types/video.types";

export type UploadProblem = "signin" | "type" | "failed";

export class UploadError extends Error {
	constructor(public problem: UploadProblem) {
		super(problem);
		// The project compiles to ES5, where a class that extends Error loses its type.
		Object.setPrototypeOf(this, UploadError.prototype);
	}
}

const postJson = async <T>(url: string, body: object): Promise<T> => {
	const response = await fetch(url, {
		method: "POST",
		body: JSON.stringify(body),
		headers: { "Content-Type": "application/json" },
	});

	if (response.status === 401) throw new UploadError("signin");
	if (response.status === 400) throw new UploadError("type");
	if (!response.ok) throw new UploadError("failed");

	return response.json();
};

// Browser part of an upload: ask for permission, send the file to the
// temporary store, then let the server check it and save it.
export const uploadVideo = async (file: File): Promise<UploadedVideo> => {
	const { pathname, token } = await postJson<{
		pathname: string;
		token: string;
	}>("/api/upload", { contentType: file.type, size: file.size });

	const { put } = await import("@vercel/blob/client");
	await put(pathname, file, {
		access: "private",
		token,
		contentType: file.type,
	});

	return postJson<UploadedVideo>("/api/upload/complete", {
		pathname,
		filename: file.name.slice(0, 255),
	});
};

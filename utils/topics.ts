// The topics a post can have, shared by the browser and the server.
export const TOPICS = [
	"coding",
	"comedy",
	"gaming",
	"food",
	"beauty",
	"animals",
	"sports",
] as const;

export type Topic = (typeof TOPICS)[number];

export const isTopic = (value: unknown): value is Topic =>
	TOPICS.includes(value as Topic);

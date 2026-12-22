type Checks<T> = { [K in keyof T]: (value: unknown) => value is T[K] };

export const isText =
	(pattern: RegExp, maxLength: number) =>
	(value: unknown): value is string =>
		typeof value === "string" &&
		value.length <= maxLength &&
		pattern.test(value);

// Accepts a JSON body only when it has exactly the expected fields and each one
// passes its check. Anything else, an unknown field included, gives null.
export const readBody = <T extends object>(
	body: unknown,
	checks: Checks<T>
): T | null => {
	if (typeof body !== "object" || body === null || Array.isArray(body)) {
		return null;
	}

	const names = Object.keys(checks) as (keyof T & string)[];
	const values = body as Record<string, unknown>;
	const sent = Object.keys(values);

	if (sent.length !== names.length) return null;
	if (!names.every((name) => sent.includes(name) && checks[name](values[name])))
		return null;

	return body as T;
};

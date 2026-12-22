// A missing secret stops the route that needs it and names the variable, never
// its value. The build itself runs without secrets.
export const requireEnv = (name: string): string => {
	const value = process.env[name];

	if (!value && process.env.NEXT_PHASE !== "phase-production-build") {
		throw new Error(`${name} is not set. See .env.example.`);
	}

	return value ?? "";
};

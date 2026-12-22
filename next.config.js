/** @type {import('next').NextConfig} */
const nextConfig = {
	reactStrictMode: true,
	// Keeps `next dev` from writing an AGENTS.md file into the project.
	agentRules: false,
	experimental: { agentUpgrade: false },
	images: {
		remotePatterns: [
			{ protocol: "https", hostname: "lh3.googleusercontent.com" }
		]
	}
}

module.exports = nextConfig

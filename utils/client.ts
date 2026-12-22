import sanityClient from "@sanity/client";
import { requireEnv } from "./server/env";

// Server only: this client can write to the dataset, so nothing that runs in
// the browser may import it. Use it from pages/api.
const token = requireEnv("SANITY_TOKEN");

export const client = sanityClient({
	projectId: "q8qp2i01",
	dataset: "production",
	apiVersion: "2023-02-07",
	useCdn: false,
	token,
});

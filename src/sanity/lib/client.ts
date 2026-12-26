import { createClient } from "next-sanity";
import { type SanityClient } from "@sanity/client";
import { apiVersion, dataset, projectId } from "../env";

function buildClient(): SanityClient {
  if (!projectId || !dataset) {
    return {
      fetch: async () => null as unknown,
      isReady: false,
    } as unknown as SanityClient;
  }

  return createClient({
    projectId,
    dataset,
    apiVersion: apiVersion || "2024-01-01",
    useCdn: false,
    perspective: "published",
    timeout: 30000,
  });
}

export const client: SanityClient = buildClient();

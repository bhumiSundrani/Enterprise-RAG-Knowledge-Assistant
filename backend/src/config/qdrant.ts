import { QdrantClient } from "@qdrant/js-client-rest";
import {env} from "./env";

const qdrantUrl = env.QDRANT_URL
if(!qdrantUrl) {
    throw new Error("QDRANT_URL environment variable is not set");
}

export const qdrant = new QdrantClient({
    url: qdrantUrl,
});
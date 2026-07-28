import {qdrant} from "../config/qdrant"

export async function createCollectionIfNotExists(){
    const collections = await qdrant.getCollections();
    const exists = collections.collections.some(collection => collection.name === "documents");
    if(!exists){
        await qdrant.createCollection("documents",{
            vectors: {
                size: 3072,
                distance: "Cosine"
            }
        });
    }
}
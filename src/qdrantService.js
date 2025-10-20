// qdrantService.js
const { QdrantClient } = require('@qdrant/js-client-rest');
require('dotenv').config();

const QDRANT_URL = process.env.QDRANT_URL || 'http://localhost:6333';
const client = new QdrantClient({ url: QDRANT_URL });
// Example helpers - adapt as needed
async function createCollectionIfNotExists(name, vectorSize=1536) {
  try {
    await client.getCollection({ collectionName: name });
  } catch (e) {
    await client.createCollection({
      collection_name: name,
      vectors: { size: vectorSize, distance: 'Cosine' }
    });
  }
}

module.exports = { client, createCollectionIfNotExists };

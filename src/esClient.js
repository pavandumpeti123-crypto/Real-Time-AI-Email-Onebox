// esClient.js
const { Client } = require('@elastic/elasticsearch');
require('dotenv').config();

const ES_NODE = process.env.ES_NODE || 'http://localhost:9200';
const esClient = new Client({ node: ES_NODE });

async function ensureIndex() {
  const index = 'emails';
  // for ES 8.x client, indices.exists returns a boolean
  const exists = await esClient.indices.exists({ index });
  if (!exists) {
    await esClient.indices.create({
      index,
      body: {
        mappings: {
          properties: {
            subject: { type: 'text' },
            body: { type: 'text' },
            accountId: { type: 'keyword' },
            folder: { type: 'keyword' },
            date: { type: 'date' },
            aiCategory: { type: 'keyword' },
            indexedAt: { type: 'date' }
          }
        }
      }
    });
    console.log('Created index', index);
  } else {
    console.log('Index exists:', index);
  }
}

module.exports = { esClient, ensureIndex };

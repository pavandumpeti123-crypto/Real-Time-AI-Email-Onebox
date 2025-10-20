// routes/emails.js
const express = require('express');
const router = express.Router();
const { esClient } = require('../esClient');
const { createEmbedding } = require('../llmService');
const { client: qclient } = require('../qdrantService');

router.get('/', async (req, res) => {
  const { q = '', account, folder, page = 1, size = 20 } = req.query;
  const from = (page - 1) * size;
  const must = q ? [{ multi_match: { query: q, fields: ['subject','body'] } }] : [{ match_all: {} }];
  const filter = [];
  if (account) filter.push({ term: { accountId: account } });
  if (folder) filter.push({ term: { folder: folder } });

  const body = { from, size: Number(size), query: { bool: { must, filter } } };
  const r = await esClient.search({ index:'emails', body });
  const hits = r.body.hits.hits.map(h => ({ id:h._id, ...h._source }));
  res.json({ total: r.body.hits.total.value, hits });
});

router.get('/:id', async (req, res) => {
  try {
    const r = await esClient.get({ index:'emails', id: req.params.id });
    res.json(r.body._source);
  } catch (e) {
    res.status(404).json({ error: 'not found' });
  }
});

// RAG suggest reply
router.post('/:id/suggest-reply', async (req, res) => {
  try {
    const r = await esClient.get({ index:'emails', id:req.params.id });
    const email = r.body._source;
    // 1) create query embedding
    const qvec = await createEmbedding(email.body);
    // 2) query qdrant (conceptual) - replace with real qdrant-client call
    // Return placeholder suggestion
    const suggestion = `Hi ${email.from.split(' ')[0] || ''},\n\nThanks for reaching out about "${email.subject}". I'd love to schedule a quick call to discuss—are you available next week? \n\nBest regards.`;
    res.json({ suggestion });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error:'server error' });
  }
});

module.exports = router;

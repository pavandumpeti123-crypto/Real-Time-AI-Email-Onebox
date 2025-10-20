// indexer.js
const { esClient } = require('./esClient');
const { classifyEmail } = require('./llmService');
const { notifyInterested } = require('./webhookService');

async function indexEmail(email) {
  const id = email.id || Math.random().toString(36).slice(2);
  const doc = { ...email, indexedAt: new Date().toISOString() };

  await esClient.index({ index: 'emails', id, body: doc, refresh:'wait_for' });
  // classify
  const category = await classifyEmail(`${email.subject}\n\n${email.body}`);
  await esClient.update({ index:'emails', id, body: { doc: { aiCategory: category } }, refresh:'wait_for' });

  if (category === 'Interested') {
    await notifyInterested(doc);
  }
}

module.exports = { indexEmail };

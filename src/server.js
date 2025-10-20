// server.js
require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { ensureIndex } = require('./esClient');
const { startImap } = require('./imapService');
const { indexEmail } = require('./indexer');

const emailsRouter = require('./routes/emails');
const accountsRouter = require('./routes/accounts');

const app = express();
const PORT = process.env.PORT || 4000;
app.use(cors());
app.use(bodyParser.json());

app.use('/api/emails', emailsRouter);
app.use('/api/accounts', accountsRouter);
app.get('/health', (req,res) => res.json({ ok:true }));

async function main() {
  await ensureIndex();

  // start imap service with handler to index new mail
  startImap(async (email) => {
    try {
      await indexEmail(email);
      console.log('Indexed email', email.subject || email.id);
    } catch (e) {
      console.error('Indexing failed', e);
    }
  }).catch(err => console.error('IMAP start failed', err));

  app.listen(PORT, ()=> console.log(`Server listening ${PORT}`));
}

main().catch(err => {
  console.error('Fatal', err);
  process.exit(1);
});

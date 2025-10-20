// imapService.js - IMAP IDLE via imapflow
const { ImapFlow } = require('imapflow');
const { parseRawEmail } = require('./mailParser');
require('dotenv').config();
const { v4: uuidv4 } = require('uuid');

const client = new ImapFlow({
  host: process.env.IMAP_HOST,
  port: Number(process.env.IMAP_PORT || 993),
  secure: String(process.env.IMAP_SECURE || 'true') === 'true',
  auth: {
    user: process.env.IMAP_USER,
    pass: process.env.IMAP_PASS
  },
  logger: false
});

async function startImap(onNewMail) {
  await client.connect();
  console.log('IMAP connected for', process.env.IMAP_USER);

  // initial sync - fetch UIDs since 30 days (ENVELOPE only)
  const sinceDate = new Date(); sinceDate.setDate(sinceDate.getDate() - 30);
  const uids = await client.search({ since: sinceDate });
  console.log('Initial UIDs count:', uids.length);

  // index metadata only for initial mails (avoid large fetch)
  for await (const msg of client.fetch(uids, { envelope: true })) {
    const email = {
      id: msg.envelope?.messageId || uuidv4(),
      accountId: process.env.IMAP_USER,
      folder: 'INBOX',
      subject: msg.envelope?.subject?.toString() || '',
      body: '', // metadata-only sync
      from: (msg.envelope?.from || []).map(f => f.address).join(', '),
      to: (msg.envelope?.to || []).map(t => t.address),
      date: msg.envelope?.date ? new Date(msg.envelope.date).toISOString() : new Date().toISOString(),
      aiCategory: 'Uncategorized'
    };
    await onNewMail(email);
  }

  // real-time: listen for new messages
  client.on('exists', async () => {
    try {
      // fetch last message (uidnext - 1)
      const status = await client.status('INBOX', { uidnext: true });
      const lastUid = (status.uidnext || 0) - 1;
      if (lastUid <= 0) return;
      const fetched = await client.fetchOne(lastUid, { source: true, envelope: true });
      if (!fetched) return;
      const raw = fetched.source;
      // parse full raw email
      const parsed = await parseRawEmail(raw);
      const email = {
        id: fetched.envelope?.messageId || uuidv4(),
        accountId: process.env.IMAP_USER,
        folder: 'INBOX',
        subject: parsed.subject,
        body: parsed.body,
        from: parsed.from,
        to: parsed.to,
        date: parsed.date,
        aiCategory: 'Uncategorized'
      };
      await onNewMail(email);
    } catch (e) {
      console.error('Error handling new mail event', e);
    }
  });

  // keepalive
  setInterval(async () => {
    try {
      if (!client.closed) await client.noop();
    } catch (e) {
      console.error('IMAP keepalive failed', e);
    }
  }, 1000 * 60 * 10); // 10m
}

module.exports = { startImap };

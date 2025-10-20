// webhookService.js
const fetch = require('node-fetch');
require('dotenv').config();
const SLACK = process.env.SLACK_WEBHOOK_URL;
const GENERIC = process.env.WEBHOOK_SITE_URL;

async function notifyInterested(email) {
  if (SLACK) {
    const payload = { text: `*Interested lead* - ${email.subject}\nFrom: ${email.from}\nAccount: ${email.accountId}` };
    await fetch(SLACK, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) }).catch(console.error);
  }
  if (GENERIC) {
    await fetch(GENERIC, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ event:'InterestedLead', email }) }).catch(console.error);
  }
}
module.exports = { notifyInterested };

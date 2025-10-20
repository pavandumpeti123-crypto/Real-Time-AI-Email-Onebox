// mailParser.js - use mailparser to get plain text
const { simpleParser } = require('mailparser');
const { htmlToText } = require('html-to-text');

async function parseRawEmail(raw) {
  // raw should be Buffer or string of full message source
  const parsed = await simpleParser(raw);
  // prefer text, fallback to html->text
  let body = parsed.text;
  if (!body && parsed.html) {
    body = htmlToText(parsed.html, { wordwrap: false });
  }
  return {
    subject: parsed.subject || '',
    from: parsed.from?.text || '',
    to: parsed.to?.value?.map(v=>v.address) || [],
    date: parsed.date ? parsed.date.toISOString() : new Date().toISOString(),
    body: body || ''
  };
}

module.exports = { parseRawEmail };

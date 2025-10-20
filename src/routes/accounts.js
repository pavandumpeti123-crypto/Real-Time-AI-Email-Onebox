// routes/accounts.js
const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.json([{ id: process.env.IMAP_USER, name: process.env.IMAP_USER }]);
});

module.exports = router;

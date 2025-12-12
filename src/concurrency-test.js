// src/concurrency-test.js
require('dotenv').config();
const fetch = globalThis.fetch || require('node-fetch'); // fallback if needed

const BOOK_URL = process.env.BOOK_URL || 'http://localhost:4000/book';
const SLOT_ID = Number(process.env.SLOT_ID || 1);
const REQUESTS = Number(process.env.REQUESTS || 50);

async function fire(i) {
  try {
    const res = await fetch(BOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slotId: SLOT_ID,
        userMeta: { name: `User${i}`, email: `u${i}@example.com` }
      })
    });
    const json = await res.json();
    return { i, statusCode: res.status, body: json };
  } catch (err) {
    return { i, error: err.message };
  }
}

(async () => {
  console.log(`Firing ${REQUESTS} requests to ${BOOK_URL} for slot ${SLOT_ID}`);
  const promises = Array.from({ length: REQUESTS }, (_, i) => fire(i));
  const results = await Promise.all(promises);

  const success = results.filter(r => r.body && r.body.status === 'CONFIRMED');
  const failed = results.filter(r => r.body && (r.body.status === 'FAILED' || r.statusCode === 409));
  const errors = results.filter(r => r.error);

  console.log('SUMMARY:');
  console.log('Total requests:', results.length);
  console.log('Confirmed:', success.length);
  console.log('Failed (409/slot full):', failed.length);
  console.log('Errors:', errors.length);

  // optional: print details
  // console.log('Details:', results);
})();

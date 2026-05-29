# Free Tier Limits & Concurrency Considerations

This document outlines the system limits for **CertifyNow** when deployed on free tiers (Vercel Hobby, Supabase Free, and Free SMTP Providers) and details a solution for handling bulk certificate issuing/emailing safely.

---

## 1. Bottlenecks on Free Tiers

When a user triggers a bulk certificate generation and email dispatch, the browser initiates parallel HTTP requests to the `/api/issued-docs/send` endpoint. Here is where the limits occur:

### A. Supabase Database Connections
* **Limit**: The Supabase Free Tier permits a maximum of **60 direct concurrent connections**.
* **Impact**: When the frontend fires all API requests in parallel (using `Promise.all`), Vercel spins up concurrent Serverless Functions. Each function opens a Prisma client connection to the database. Firing more than 40–50 requests at once can exhaust the Supabase connection pool, throwing database timeout errors.

### B. SMTP Email Providers (Rate Limiting)
* **Limit**: Free SMTP relays (Gmail SMTP, Resend Free, SendGrid Free) enforce strict rate-limiting policies, typically throttling requests to **5–10 emails per second** or **10–60 emails per minute**.
* **Impact**: Firing 50 simultaneous email requests will cause the SMTP server to refuse connections, resulting in connection resets and setting the certificate status to `FAILED`.

### C. Vercel Execution Timeouts
* **Limit**: Vercel Hobby (Free) Tier limits serverless function execution to **10 seconds**.
* **Impact**: Since we call `/api/issued-docs/send` individually per recipient, each request takes only `1.5 - 2 seconds` (fetching template, compiling PDF in-memory, and sending), which comfortably stays under the 10-second limit. However, if we tried to process 50 recipients inside a *single* API call, it would timeout. The current individual API structure is safe.

---

## 2. Proposed Solution: Client-Side Batching

To avoid hitting connection or rate limits on free plans, we can modify the browser-side dispatch loop in `src/app/(app)/issued-docs/new/page.js` to process requests in small batches (e.g., 3–5 recipients at a time) rather than all at once.

### Current Implementation (Parallel):
```javascript
const sendPromises = createdDocs
  .filter(d => d.recipientEmail && d.recipientEmail.trim() !== '')
  .map(d => api.post('/api/issued-docs/send', { issuedDocId: d.id }));

await Promise.allSettled(sendPromises);
```

### Proposed Batched Implementation:
```javascript
const toSend = createdDocs.filter(d => d.recipientEmail && d.recipientEmail.trim() !== '');
const batchSize = 3; // Safe concurrency limit for free tiers
const results = [];

for (let i = 0; i < toSend.length; i += batchSize) {
  const batch = toSend.slice(i, i + batchSize);
  const batchPromises = batch.map(d => api.post('/api/issued-docs/send', { issuedDocId: d.id }));
  
  // Wait for the current batch to settle before moving to the next one
  const batchResults = await Promise.allSettled(batchPromises);
  results.push(...batchResults);
}
```

This ensures we never open more than 3 database connections or send more than 3 emails concurrently, keeping the system 100% reliable on Vercel and Supabase free accounts.

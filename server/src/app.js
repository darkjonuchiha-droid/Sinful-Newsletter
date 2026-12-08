'use strict';
const path = require('node:path');
const express = require('express');
const storage = require('./storage');

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '256kb' }));

// Hold requests until the storage driver has initialized (matters for the
// Postgres path and for serverless cold starts).
app.use((req, res, next) => { storage.ready.then(() => next(), next); });

const adminApi = require('./admin-api');
const kioskApi = require('./kiosk-api');
const publicRoutes = require('./public-routes');

app.use(publicRoutes.router); // /u/... unsubscribe links (no auth)
app.use('/api/kiosk', kioskApi.router);
app.use('/api', adminApi.router);

// Self-hosting: serve the built React app (frontend/dist, from `npm run build`
// at the repo root). On Vercel the CDN serves it and this never runs.
const DIST = path.join(__dirname, '..', '..', 'frontend', 'dist');
app.use(express.static(DIST, { index: false }));
// SPA fallback: any other GET outside /api and /u is a client-side route.
app.get(/^\/(?!api(?:\/|$)|u(?:\/|$)).*/, (req, res, next) => {
  res.sendFile(path.join(DIST, 'index.html'), (err) => {
    if (err) next(Object.assign(new Error('frontend not built — run `npm run build` at the repo root'), { status: 404 }));
  });
});

// JSON error handler (malformed bodies, DB failures, etc.)
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({ error: err.message || 'server error' });
});

module.exports = app;

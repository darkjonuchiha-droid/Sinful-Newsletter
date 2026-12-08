'use strict';
// Vercel serverless entry. The Express app is unchanged; vercel.json routes
// /api/* and the public /u/* unsubscribe pages here, everything else to the SPA.
module.exports = require('../server/src/app');

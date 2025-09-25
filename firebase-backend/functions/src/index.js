const functions = require('firebase-functions');
const admin = require('firebase-admin');

// Initialize Admin SDK once per instance
if (!admin.apps.length) {
  admin.initializeApp();
}

// Import modular Express app
const app = require('./app');

// Export the API as a single HTTPS function
exports.api = functions.https.onRequest(app);

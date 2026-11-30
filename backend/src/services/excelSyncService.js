'use strict';

/**
 * Excel / Google Sheets Live Sync Service
 * 
 * Supports syncing database events (INSERT, UPDATE, DELETE) to:
 * 1. Google Sheets Web App (Apps Script)
 * 2. Microsoft Power Automate Webhook
 * 3. Any Custom Webhook (Zapier, Make, etc.)
 */

const https = require('https');
const http = require('http');
const { URL } = require('url');

/**
 * Post JSON payload with redirect handling (Google Apps Script redirects 302 -> 200)
 */
function postWithRedirects(targetUrl, payload, maxRedirects = 5) {
  return new Promise((resolve, reject) => {
    if (maxRedirects <= 0) {
      return reject(new Error('Too many redirects'));
    }

    try {
      const parsedUrl = new URL(targetUrl);
      const client = parsedUrl.protocol === 'https:' ? https : http;

      const req = client.request(
        parsedUrl,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(payload),
          },
          timeout: 10000,
        },
        (res) => {
          // Handle 301 / 302 / 307 / 308 redirects (standard for Google Apps Script Web Apps)
          if ([301, 302, 307, 308].includes(res.statusCode) && res.headers.location) {
            let redirectUrl = res.headers.location;
            if (!redirectUrl.startsWith('http')) {
              redirectUrl = new URL(redirectUrl, parsedUrl.origin).toString();
            }
            res.resume();
            return resolve(postWithRedirects(redirectUrl, payload, maxRedirects - 1));
          }

          let responseBody = '';
          res.on('data', (chunk) => { responseBody += chunk; });
          res.on('end', () => {
            resolve({ statusCode: res.statusCode, body: responseBody });
          });
        }
      );

      req.on('error', (err) => reject(err));
      req.write(payload);
      req.end();
    } catch (err) {
      reject(err);
    }
  });
}

/**
 * Sends a sync payload to the configured webhook
 * @param {string} action - 'INSERT' | 'UPDATE' | 'DELETE'
 * @param {string} entity - e.g. 'students', 'companies', 'jobs', 'applications', 'placements'
 * @param {object} data - The row or payload data
 */
async function syncToExcelOnline(action, entity, data) {
  const webhookUrl = process.env.EXCEL_SYNC_WEBHOOK_URL;
  if (!webhookUrl) {
    return;
  }

  const payload = JSON.stringify({
    timestamp: new Date().toISOString(),
    action, // 'INSERT', 'UPDATE', 'DELETE'
    entity, // e.g. 'students'
    data,
  });

  try {
    await postWithRedirects(webhookUrl, payload);
  } catch (err) {
    console.warn(`[Sync Warning] Failed to dispatch event to webhook:`, err.message);
  }
}

module.exports = {
  syncToExcelOnline,
  postWithRedirects,
};

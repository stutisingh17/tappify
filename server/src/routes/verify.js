import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { publicUser } from '../utils/serialize.js';

export const verifyRouter = Router();

/**
 * DigiVerified badge flow.
 *
 * This endpoint is a STUB that simulates what happens after a real
 * DigiLocker / GST verification succeeds, so the product flow can be
 * demoed end-to-end without live government API credentials.
 *
 * To go live, replace the body of this handler with:
 *   1. Redirect the user to DigiLocker's OAuth consent screen
 *      (https://digilocker.meripehchaan.gov.in - requires a registered
 *      partner app and client credentials from the DigiLocker partner portal).
 *   2. Handle the OAuth callback, exchange the code for an access token.
 *   3. Pull the user's eAadhaar / issued document via the DigiLocker API
 *      and check it matches the name/DOB on file.
 *   4. For sellers registering a business, verify the GSTIN against the
 *      GST Public Search API (https://services.gst.gov.in) instead of
 *      trusting client input.
 *   5. Only then set `verified: true` below.
 */
verifyRouter.post('/', requireAuth, async (req, res) => {
  const { method, documentId } = req.body || {};

  if (!method || !['aadhaar', 'gst'].includes(method)) {
    return res.status(400).json({ error: 'Choose a verification method: aadhaar or gst.' });
  }
  if (!documentId || String(documentId).trim().length < 4) {
    return res.status(400).json({ error: 'Enter the document or GSTIN number to continue.' });
  }

  // Simulated processing delay + success, standing in for the real API call.
  req.user.verified = true;
  req.user.verificationMethod = method;
  await db.write();

  res.json({
    user: publicUser(req.user),
    message:
      method === 'aadhaar'
        ? "You're DigiVerified. Your profile now shows the trust badge to other users."
        : 'Your business is DigiVerified via GST. Buyers will see the trust badge on your listings.',
  });
});

const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { dbAdapter } = require('../db/database');
const { getJwtSecret, requireRegisteredUser } = require('../middleware/auth');
const { calculatePlatformFee, getItemPricing, parseGradeNumber } = require('../services/pricingService');

const router = express.Router();

function isRazorpayLive() {
  return Boolean(
    process.env.RAZORPAY_KEY_ID &&
    process.env.RAZORPAY_KEY_ID.trim() &&
    process.env.RAZORPAY_KEY_SECRET &&
    process.env.RAZORPAY_KEY_SECRET.trim()
  );
}

async function createRazorpayOrder(amountInr, receiptId, notes = {}) {
  if (!isRazorpayLive()) {
    return {
      id: `order_sandbox_${crypto.randomBytes(6).toString('hex')}`,
      amount: amountInr * 100,
      currency: 'INR',
      mode: 'sandbox'
    };
  }

  const keyId = process.env.RAZORPAY_KEY_ID.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET.trim();
  const authHeader = 'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64');

  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': authHeader
    },
    body: JSON.stringify({
      amount: amountInr * 100,
      currency: 'INR',
      receipt: receiptId,
      notes
    })
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`Razorpay order creation failed (${response.status}): ${errBody}`);
  }

  const order = await response.json();
  return {
    id: order.id,
    amount: order.amount,
    currency: order.currency,
    mode: 'live'
  };
}

function verifyRazorpaySignature(orderId, paymentId, signature) {
  if (!isRazorpayLive()) {
    return Boolean(orderId && String(orderId).startsWith('order_sandbox_'));
  }
  const secret = process.env.RAZORPAY_KEY_SECRET.trim();
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return expected === signature;
}

// 1. Public Pricing & Gateway Mode Info
router.get('/pricing', (req, res) => {
  const { user_type, class_division, grade } = req.query;
  const platformFee = calculatePlatformFee({ userType: user_type, grade, classDivision: class_division });

  res.json({
    mode: isRazorpayLive() ? 'live' : 'sandbox',
    key_id: isRazorpayLive() ? process.env.RAZORPAY_KEY_ID.trim() : null,
    platform_fee: platformFee,
    tiers: {
      primary_and_standalone: 10,
      middle_school: 15,
      senior_secondary: 20
    },
    unlock_rates: {
      topic_min_inr: 29,
      subject_min_inr: 99,
      vedic_maths_inr: 199,
      english_grammar_inr: 199,
      famous_tales_inr: 149
    }
  });
});

// 2. Create Mandatory Platform Fee Order (Pre-registration; requires verified email token)
router.post('/platform-fee/create-order', async (req, res) => {
  try {
    const { email_verification_token, user_type, class_division, grade } = req.body;
    if (!email_verification_token) {
      return res.status(400).json({ error: 'Please verify your email with the OTP code before paying the platform fee.' });
    }

    let emailClaims;
    try {
      emailClaims = jwt.verify(email_verification_token, getJwtSecret());
      if (emailClaims.purpose !== 'email_otp_verified' || !emailClaims.email) {
        return res.status(401).json({ error: 'Invalid email verification token.' });
      }
    } catch {
      return res.status(401).json({ error: 'Email verification expired. Please request a new OTP.' });
    }

    const { amountInr, tierLabel } = calculatePlatformFee({ userType: user_type, grade, classDivision: class_division });
    const parsedGrade = parseGradeNumber(grade ?? class_division);
    const paymentRowId = `pay_plat_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

    const order = await createRazorpayOrder(amountInr, paymentRowId, {
      email: emailClaims.email,
      payment_type: 'platform_fee',
      tier: tierLabel
    });

    await dbAdapter.execute(
      `INSERT INTO payments (id, email, payment_type, item_id, amount_inr, currency, razorpay_order_id, status)
       VALUES (?, ?, 'platform_fee', ?, ?, 'INR', ?, 'created')`,
      [paymentRowId, emailClaims.email, `platform-fee-${amountInr}`, amountInr, order.id]
    );

    res.json({
      payment_record_id: paymentRowId,
      order_id: order.id,
      amount_inr: amountInr,
      amount_paise: order.amount,
      currency: order.currency,
      tier_label: tierLabel,
      grade: parsedGrade,
      mode: order.mode,
      key_id: isRazorpayLive() ? process.env.RAZORPAY_KEY_ID.trim() : null
    });
  } catch (err) {
    console.error('Platform fee create-order error:', err);
    res.status(500).json({ error: 'Failed to create platform fee order.' });
  }
});

// 3. Verify Platform Fee Payment -> Issues signed platformPaymentToken for registration
router.post('/platform-fee/verify', async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, email_verification_token } = req.body;
    if (!razorpay_order_id || !email_verification_token) {
      return res.status(400).json({ error: 'Order ID and email verification token are required.' });
    }

    let emailClaims;
    try {
      emailClaims = jwt.verify(email_verification_token, getJwtSecret());
      if (emailClaims.purpose !== 'email_otp_verified' || !emailClaims.email) {
        return res.status(401).json({ error: 'Invalid email verification token.' });
      }
    } catch {
      return res.status(401).json({ error: 'Email verification expired.' });
    }

    const paymentRow = await dbAdapter.queryOne(
      'SELECT * FROM payments WHERE razorpay_order_id = ? AND email = ? AND payment_type = ?',
      [razorpay_order_id, emailClaims.email, 'platform_fee']
    );
    if (!paymentRow) {
      return res.status(404).json({ error: 'Platform fee payment order not found.' });
    }

    const effectivePaymentId = razorpay_payment_id || `pay_sandbox_${crypto.randomBytes(6).toString('hex')}`;
    const valid = verifyRazorpaySignature(razorpay_order_id, effectivePaymentId, razorpay_signature);
    if (!valid) {
      await dbAdapter.execute("UPDATE payments SET status = 'failed' WHERE id = ?", [paymentRow.id]);
      return res.status(400).json({ error: 'Payment signature verification failed.' });
    }

    await dbAdapter.execute(
      "UPDATE payments SET status = 'paid', razorpay_payment_id = ?, razorpay_signature = ? WHERE id = ?",
      [effectivePaymentId, razorpay_signature || 'sandbox_verified', paymentRow.id]
    );

    const platformPaymentToken = jwt.sign(
      {
        purpose: 'platform_fee_paid',
        email: emailClaims.email,
        paymentId: paymentRow.id,
        amountInr: paymentRow.amount_inr
      },
      getJwtSecret(),
      { expiresIn: '2h' }
    );

    res.json({
      verified: true,
      amount_inr: paymentRow.amount_inr,
      payment_id: paymentRow.id,
      platform_payment_token: platformPaymentToken
    });
  } catch (err) {
    console.error('Platform fee verify error:', err);
    res.status(500).json({ error: 'Failed to verify platform fee payment.' });
  }
});

// 4. Create Order for Course / Subject / Topic Unlock (Authenticated Registered User)
router.post('/unlock/create-order', requireRegisteredUser, async (req, res) => {
  try {
    const { item_type, item_id, grade } = req.body;
    const cleanType = String(item_type || '').trim().toLowerCase();
    const cleanId = String(item_id || '').trim().toLowerCase();

    if (!['course', 'subject', 'topic'].includes(cleanType) || !cleanId) {
      return res.status(400).json({ error: 'Valid item_type (course|subject|topic) and item_id are required.' });
    }

    const pricing = getItemPricing(cleanType, cleanId, grade || req.user.grade);
    if (!pricing) {
      return res.status(400).json({ error: 'Unable to determine pricing for this item.' });
    }

    const paymentRowId = `pay_unl_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const order = await createRazorpayOrder(pricing.amountInr, paymentRowId, {
      user_id: String(req.user.id),
      item_type: cleanType,
      item_id: cleanId
    });

    await dbAdapter.execute(
      `INSERT INTO payments (id, user_id, email, payment_type, item_id, amount_inr, currency, razorpay_order_id, status)
       VALUES (?, ?, ?, ?, ?, ?, 'INR', ?, 'created')`,
      [paymentRowId, req.user.id, req.user.email || '', cleanType, cleanId, pricing.amountInr, order.id]
    );

    res.json({
      payment_record_id: paymentRowId,
      order_id: order.id,
      item_type: cleanType,
      item_id: cleanId,
      label: pricing.label,
      amount_inr: pricing.amountInr,
      amount_paise: order.amount,
      currency: order.currency,
      mode: order.mode,
      key_id: isRazorpayLive() ? process.env.RAZORPAY_KEY_ID.trim() : null
    });
  } catch (err) {
    console.error('Unlock create-order error:', err);
    res.status(500).json({ error: 'Failed to create unlock order.' });
  }
});

// 5. Verify Unlock Payment -> Activates Course / Subject / Topic in user_enrolments
router.post('/unlock/verify', requireRegisteredUser, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!razorpay_order_id) {
      return res.status(400).json({ error: 'razorpay_order_id is required.' });
    }

    const paymentRow = await dbAdapter.queryOne(
      'SELECT * FROM payments WHERE razorpay_order_id = ? AND user_id = ?',
      [razorpay_order_id, req.user.id]
    );
    if (!paymentRow) {
      return res.status(404).json({ error: 'Unlock order not found.' });
    }

    const effectivePaymentId = razorpay_payment_id || `pay_sandbox_${crypto.randomBytes(6).toString('hex')}`;
    const valid = verifyRazorpaySignature(razorpay_order_id, effectivePaymentId, razorpay_signature);
    if (!valid) {
      await dbAdapter.execute("UPDATE payments SET status = 'failed' WHERE id = ?", [paymentRow.id]);
      return res.status(400).json({ error: 'Payment signature verification failed.' });
    }

    await dbAdapter.execute(
      "UPDATE payments SET status = 'paid', razorpay_payment_id = ?, razorpay_signature = ? WHERE id = ?",
      [effectivePaymentId, razorpay_signature || 'sandbox_verified', paymentRow.id]
    );

    const scope = paymentRow.payment_type; // 'course' | 'subject' | 'topic'
    const itemId = paymentRow.item_id;
    const isTales = itemId === 'famous-tales';
    const courseType = scope === 'course'
      ? (itemId.startsWith('class-') ? 'class_suite' : (isTales ? 'standalone_tales' : 'standalone_masterclass'))
      : scope;
    const expiresAt = isTales ? new Date(Date.now() + 3 * 365 * 24 * 60 * 60 * 1000).toISOString() : null;

    const existing = await dbAdapter.queryOne(
      'SELECT id FROM user_enrolments WHERE user_id = ? AND course_id = ?',
      [req.user.id, itemId]
    );
    if (existing) {
      await dbAdapter.execute(
        "UPDATE user_enrolments SET status = 'active', scope = ?, expires_at = ? WHERE id = ?",
        [scope, expiresAt, existing.id]
      );
    } else {
      const enrId = `enr_${req.user.id}_${scope}_${itemId}`;
      await dbAdapter.execute(
        `INSERT INTO user_enrolments (id, user_id, course_id, course_type, scope, status, expires_at)
         VALUES (?, ?, ?, ?, ?, 'active', ?)`,
        [enrId, req.user.id, itemId, courseType, scope, expiresAt]
      );
    }

    const rows = await dbAdapter.queryAll(
      "SELECT course_id, scope FROM user_enrolments WHERE user_id = ? AND status = 'active'",
      [req.user.id]
    );

    res.json({
      success: true,
      unlocked_type: scope,
      unlocked_id: itemId,
      amount_inr: paymentRow.amount_inr,
      enrolments: rows.map(r => r.course_id),
      unlocks: rows
    });
  } catch (err) {
    console.error('Unlock verify error:', err);
    res.status(500).json({ error: 'Failed to verify unlock payment.' });
  }
});

module.exports = router;

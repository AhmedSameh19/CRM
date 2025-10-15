const express = require('express');
const { body, validationResult, query } = require('express-validator');
const db = require('../config/database');
const router = express.Router();

// Middleware to verify JWT token
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const result = await db.query('SELECT * FROM users WHERE id = $1 AND is_active = true', [decoded.userId]);
    
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    req.user = result.rows[0];
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid token' });
  }
};

// Insert or update all standards for an EP
router.put('/:epId/standard', async (req, res) => {
  const { epId } = req.params;
  const { standardName, value } = req.body;

  try {
    // Check if EP exists
    const existing = await db.query('SELECT ep_id FROM ep_standards WHERE ep_id = $1', [epId]);

    if (existing.rows.length > 0) {
      // Update single standard
      const updated = await db.query(
        `UPDATE ep_standards SET ${standardName} = $1 WHERE ep_id = $2 RETURNING *`,
        [value, epId]
      );
      return res.json({ message: 'Standard updated', data: updated.rows[0] });
    } else {
      // Insert new EP with this standard
      const inserted = await db.query(
        `INSERT INTO ep_standards (ep_id, ${standardName}) VALUES ($1, $2) RETURNING *`,
        [epId, value]
      );
      return res.json({ message: 'EP inserted', data: inserted.rows[0] });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});


// Optional: GET endpoint to fetch standards for an EP
// GET /api/ep-standards/:epId
router.get('/:epId', async (req, res) => {
  const { epId } = req.params;
  try {
    const result = await db.query('SELECT * FROM ep_standards WHERE ep_id = $1', [epId]);
    if (result.rows.length === 0) return res.json({ data: null });
    res.json({ data: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});



module.exports = router;
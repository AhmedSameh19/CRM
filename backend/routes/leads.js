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

// Get all leads with filtering and pagination
router.get('/', authenticateToken, [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isString(),
  query('product').optional().isString(),
  query('lc').optional().isString(),
  query('search').optional().isString(),
  query('assigned_to').optional().isInt(),
  query('date_from').optional().isISO8601(),
  query('date_to').optional().isISO8601()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      page = 1,
      limit = 20,
      status,
      product,
      lc,
      search,
      assigned_to,
      date_from,
      date_to
    } = req.query;

    const offset = (page - 1) * limit;
    const conditions = [];
    const values = [];
    let paramCount = 1;

    // Build WHERE clause based on filters
    if (status) {
      conditions.push(`status = $${paramCount++}`);
      values.push(status);
    }

    if (product) {
      conditions.push(`product = $${paramCount++}`);
      values.push(product);
    }

    if (lc) {
      conditions.push(`lc = $${paramCount++}`);
      values.push(lc);
    }

    if (assigned_to) {
      conditions.push(`assigned_to = $${paramCount++}`);
      values.push(assigned_to);
    }

    if (date_from) {
      conditions.push(`created_at >= $${paramCount++}`);
      values.push(date_from);
    }

    if (date_to) {
      conditions.push(`created_at <= $${paramCount++}`);
      values.push(date_to);
    }

    if (search) {
      conditions.push(`(full_name ILIKE $${paramCount} OR email ILIKE $${paramCount} OR phone ILIKE $${paramCount})`);
      values.push(`%${search}%`);
      paramCount++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Get total count
    const countQuery = `SELECT COUNT(*) FROM leads ${whereClause}`;
    const countResult = await db.query(countQuery, values);
    const totalCount = parseInt(countResult.rows[0].count);

    // Get leads with pagination
    const leadsQuery = `
      SELECT 
        l.*,
        u.full_name as assigned_to_name,
        u.email as assigned_to_email
      FROM leads l
      LEFT JOIN users u ON l.assigned_to = u.id
      ${whereClause}
      ORDER BY l.created_at DESC
      LIMIT $${paramCount++} OFFSET $${paramCount++}
    `;
    
    values.push(limit, offset);
    const leadsResult = await db.query(leadsQuery, values);

    res.json({
      leads: leadsResult.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      }
    });
  } catch (error) {
    console.error('Get leads error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single lead by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(`
      SELECT 
        l.*,
        u.full_name as assigned_to_name,
        u.email as assigned_to_email
      FROM leads l
      LEFT JOIN users u ON l.assigned_to = u.id
      WHERE l.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    // Get lead status history
    const historyResult = await db.query(`
      SELECT 
        h.*,
        u.full_name as changed_by_name
      FROM lead_status_history h
      LEFT JOIN users u ON h.changed_by = u.id
      WHERE h.lead_id = $1
      ORDER BY h.created_at DESC
    `, [id]);

    // Get follow-ups
    const followUpsResult = await db.query(`
      SELECT 
        f.*,
        u.full_name as created_by_name
      FROM follow_ups f
      LEFT JOIN users u ON f.created_by = u.id
      WHERE f.lead_id = $1
      ORDER BY f.scheduled_date ASC
    `, [id]);

    // Get realizations
    const realizationsResult = await db.query(`
      SELECT 
        r.*,
        u.full_name as created_by_name
      FROM realizations r
      LEFT JOIN users u ON r.created_by = u.id
      WHERE r.lead_id = $1
      ORDER BY r.created_at DESC
    `, [id]);

    res.json({
      lead: result.rows[0],
      status_history: historyResult.rows,
      follow_ups: followUpsResult.rows,
      realizations: realizationsResult.rows
    });
  } catch (error) {
    console.error('Get lead error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new lead
router.post('/', authenticateToken, [
  body('full_name').notEmpty().trim(),
  body('email').optional().isEmail().normalizeEmail(),
  body('phone').optional().isString(),
  body('gender').optional().isIn(['male', 'female', 'other']),
  body('dob').optional().isISO8601(),
  body('status').optional().isString(),
  body('product').optional().isString(),
  body('background').optional().isString(),
  body('lc').optional().isString(),
  body('mc').optional().isString(),
  body('keywords').optional().isString(),
  body('is_aiesecer').optional().isBoolean(),
  body('referral_type').optional().isString(),
  body('applications_count').optional().isInt({ min: 0 }),
  body('graduation_date').optional().isISO8601(),
  body('assigned_to').optional().isInt(),
  body('source').optional().isString(),
  body('notes').optional().isString(),
  body('score').optional().isInt({ min: 0, max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      aiesec_id,
      full_name,
      email,
      phone,
      gender,
      dob,
      status = 'open',
      product,
      background,
      lc,
      mc,
      keywords,
      is_aiesecer = false,
      referral_type,
      applications_count = 0,
      graduation_date,
      assigned_to,
      source,
      notes,
      score = 0
    } = req.body;

    // Check if lead with same email already exists
    if (email) {
      const existingLead = await db.query('SELECT id FROM leads WHERE email = $1', [email]);
      if (existingLead.rows.length > 0) {
        return res.status(400).json({ error: 'Lead with this email already exists' });
      }
    }

    const result = await db.query(`
      INSERT INTO leads (
        aiesec_id, full_name, email, phone, gender, dob, status, product,
        background, lc, mc, keywords, is_aiesecer, referral_type,
        applications_count, graduation_date, assigned_to, source, notes, score
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20
      ) RETURNING *
    `, [
      aiesec_id, full_name, email, phone, gender, dob, status, product,
      background, lc, mc, keywords, is_aiesecer, referral_type,
      applications_count, graduation_date, assigned_to, source, notes, score
    ]);

    const newLead = result.rows[0];

    // Log status change
    await db.query(`
      INSERT INTO lead_status_history (lead_id, new_status, changed_by, notes)
      VALUES ($1, $2, $3, $4)
    `, [newLead.id, status, req.user.id, 'Lead created']);

    res.status(201).json({
      message: 'Lead created successfully',
      lead: newLead
    });
  } catch (error) {
    console.error('Create lead error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
// PUT /leads/:id/contact_status
router.put('/:id/contact_status', async (req, res) => {
  const epId = req.params.id;
  const { 
    contact_status, 
    comment,
    interested,   // 'yes' or 'no'
    process,      // 'in process' or 'out of process'
    project, 
    country,
    reason        // one of the reason options
  } = req.body;
  console.log(req.body)
  if (!contact_status) {
    return res.status(400).json({ error: 'contact_status is required' });
  }

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    // Check if a record already exists for this EP_ID
    const last = await client.query(
      `SELECT new_status
         FROM ep_contact_status_history
        WHERE ep_id = $1
        ORDER BY created_at DESC, id DESC
        LIMIT 1`,
      [epId]
    );

    const oldStatus = last.rows[0]?.new_status ?? null;

    // Build an object of fields to insert/update
    const fields = {
      old_status: oldStatus,
      new_status: contact_status,
      changed_by: req.user?.id ?? null,
      comment: comment ?? 'Contact status updated',
      interested: null,
      process: null,
      project: null,
      country: null,
      reason: null
    };

    // Conditional logic
    if (contact_status.toLowerCase() === 'yes') {
      fields.interested = interested ?? null;

      if (interested.toLowerCase() === 'yes') {
        fields.process = process ?? null;
        if (process.toLowerCase() === 'in process') {
          fields.project = project ?? null;
          fields.country = country ?? null;
        } else if (process.toLowerCase( )== "out of process") {
          fields.reason = reason ?? null;
        }

      }
    }
    // If EP exists, update the last record
    let result;
    if (last.rows.length > 0) {
      const updated = await client.query(
        `UPDATE ep_contact_status_history
           SET new_status = $1,
               old_status = $2,
               changed_by = $3,
               comment = $4,
               interested = $5,
               process = $6,
               project = $7,
               country = $8,
               reason = $9,
               created_at = NOW()
         WHERE ep_id = $10
         RETURNING *`,
        [
          fields.new_status,
          fields.old_status,
          fields.changed_by,
          fields.comment,
          fields.interested,
          fields.process,
          fields.project,
          fields.country,
          fields.reason,
          epId
        ]
      );
      result = updated.rows[0];
    } else {
      // If no record exists, insert a new one
      const inserted = await client.query(
        `INSERT INTO ep_contact_status_history
           (ep_id, old_status, new_status, changed_by, comment, interested, process, project, country, reason)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         RETURNING *`,
        [
          epId,
          fields.old_status,
          fields.new_status,
          fields.changed_by,
          fields.comment,
          fields.interested,
          fields.process,
          fields.project,
          fields.country,
          fields.reason
        ]
      );
      result = inserted.rows[0];
    }

    await client.query('COMMIT');

    return res.json({
      message: 'Contact status updated successfully',
      data: result
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Update contact status error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
});

// GET /leads/:id/contact_status
router.get('/:id/contact_status', async (req, res) => {
  const epId = req.params.id;

  try {
    // Fetch the most recent record for this EP_ID
    const result = await db.query(
      `SELECT new_status, old_status, interested, process, reason, project, country, comment, created_at
         FROM ep_contact_status_history
        WHERE ep_id = $1
        ORDER BY created_at DESC, id DESC
        LIMIT 1`,
      [epId]
    );

    if (result.rows.length > 0) {
      // Return all fields from the latest record
      return res.json({
        message: 'Contact status fetched successfully',
        data: result.rows[0],
      });
    } else {
      // If no record exists, return all fields with empty string
      return res.json({
        message: 'No contact status found for this lead',
        data: {
          new_status: '',
          old_status: '',
          interested: '',
          process: '',
          reason: '',
          project: '',
          country: '',
          comment: '',
          created_at: ''
        }
      });
    }
  } catch (error) {
    console.error('Error fetching contact status:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Update lead
router.put('/:id', authenticateToken, [
  body('full_name').optional().notEmpty().trim(),
  body('email').optional().isEmail().normalizeEmail(),
  body('phone').optional().isString(),
  body('gender').optional().isIn(['male', 'female', 'other']),
  body('dob').optional().isISO8601(),
  body('status').optional().isString(),
  body('product').optional().isString(),
  body('background').optional().isString(),
  body('lc').optional().isString(),
  body('mc').optional().isString(),
  body('keywords').optional().isString(),
  body('is_aiesecer').optional().isBoolean(),
  body('referral_type').optional().isString(),
  body('applications_count').optional().isInt({ min: 0 }),
  body('graduation_date').optional().isISO8601(),
  body('assigned_to').optional().isInt(),
  body('source').optional().isString(),
  body('notes').optional().isString(),
  body('score').optional().isInt({ min: 0, max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const updateData = req.body;

    // Get current lead data
    const currentLead = await db.query('SELECT * FROM leads WHERE id = $1', [id]);
    if (currentLead.rows.length === 0) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    // Check if email is being changed and if it already exists
    if (updateData.email && updateData.email !== currentLead.rows[0].email) {
      const existingLead = await db.query('SELECT id FROM leads WHERE email = $1 AND id != $2', [updateData.email, id]);
      if (existingLead.rows.length > 0) {
        return res.status(400).json({ error: 'Lead with this email already exists' });
      }
    }

    // Build update query
    const updateFields = [];
    const values = [];
    let paramCount = 1;

    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        updateFields.push(`${key} = $${paramCount++}`);
        values.push(updateData[key]);
      }
    });

    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    values.push(id);
    const query = `UPDATE leads SET ${updateFields.join(', ')} WHERE id = $${paramCount} RETURNING *`;
    const result = await db.query(query, values);

    const updatedLead = result.rows[0];

    // Log status change if status was updated
    if (updateData.status && updateData.status !== currentLead.rows[0].status) {
      await db.query(`
        INSERT INTO lead_status_history (lead_id, old_status, new_status, changed_by, notes)
        VALUES ($1, $2, $3, $4, $5)
      `, [id, currentLead.rows[0].status, updateData.status, req.user.id, updateData.notes || 'Status updated']);
    }

    res.json({
      message: 'Lead updated successfully',
      lead: updatedLead
    });
  } catch (error) {
    console.error('Update lead error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete lead
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query('DELETE FROM leads WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    res.json({ message: 'Lead deleted successfully' });
  } catch (error) {
    console.error('Delete lead error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Bulk update leads
router.put('/bulk/update', authenticateToken, [
  body('lead_ids').isArray({ min: 1 }),
  body('updates').isObject()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { lead_ids, updates } = req.body;

    // Build update query
    const updateFields = [];
    const values = [];
    let paramCount = 1;

    Object.keys(updates).forEach(key => {
      if (updates[key] !== undefined) {
        updateFields.push(`${key} = $${paramCount++}`);
        values.push(updates[key]);
      }
    });

    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    // Create placeholders for lead IDs
    const idPlaceholders = lead_ids.map((_, index) => `$${paramCount + index}`).join(',');
    values.push(...lead_ids);

    const query = `UPDATE leads SET ${updateFields.join(', ')} WHERE id IN (${idPlaceholders}) RETURNING id`;
    const result = await db.query(query, values);

    res.json({
      message: `Updated ${result.rows.length} leads successfully`,
      updated_count: result.rows.length
    });
  } catch (error) {
    console.error('Bulk update leads error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get lead statistics
router.get('/stats/overview', authenticateToken, async (req, res) => {
  try {
    // Total leads
    const totalLeads = await db.query('SELECT COUNT(*) FROM leads');
    
    // Leads by status
    const statusStats = await db.query(`
      SELECT status, COUNT(*) as count
      FROM leads
      GROUP BY status
      ORDER BY count DESC
    `);

    // Leads by product
    const productStats = await db.query(`
      SELECT product, COUNT(*) as count
      FROM leads
      WHERE product IS NOT NULL
      GROUP BY product
      ORDER BY count DESC
    `);

    // Leads by LC
    const lcStats = await db.query(`
      SELECT lc, COUNT(*) as count
      FROM leads
      WHERE lc IS NOT NULL
      GROUP BY lc
      ORDER BY count DESC
      LIMIT 10
    `);

    // Monthly lead creation trend
    const monthlyTrend = await db.query(`
      SELECT 
        DATE_TRUNC('month', created_at) as month,
        COUNT(*) as count
      FROM leads
      WHERE created_at >= NOW() - INTERVAL '12 months'
      GROUP BY DATE_TRUNC('month', created_at)
      ORDER BY month DESC
    `);

    // Conversion rate (leads with realizations)
    const conversionStats = await db.query(`
      SELECT 
        COUNT(DISTINCT l.id) as total_leads,
        COUNT(DISTINCT r.lead_id) as converted_leads,
        ROUND(COUNT(DISTINCT r.lead_id)::DECIMAL / COUNT(DISTINCT l.id) * 100, 2) as conversion_rate
      FROM leads l
      LEFT JOIN realizations r ON l.id = r.lead_id
    `);

    res.json({
      total_leads: parseInt(totalLeads.rows[0].count),
      status_distribution: statusStats.rows,
      product_distribution: productStats.rows,
      lc_distribution: lcStats.rows,
      monthly_trend: monthlyTrend.rows,
      conversion_stats: conversionStats.rows[0]
    });
  } catch (error) {
    console.error('Get lead stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

//add a comment to a lead
router.post('/:epId/comments', async (req, res) => {
  const epId = req.params.epId;
  const { text } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'Comment text is required' });
  }

  const newComment = {
    text: text.trim(),
    created_at: new Date().toISOString()
  };

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    // Check if EP_ID exists
    const existing = await client.query(
      'SELECT comments FROM ep_comments WHERE ep_id = $1',
      [epId]
    );

    let result;
    if (existing.rows.length > 0) {
      // Append to existing comments array
      const updated = await client.query(
        `UPDATE ep_comments
           SET comments = comments || $1::jsonb
         WHERE ep_id = $2
         RETURNING ep_id, comments`,
        [JSON.stringify(newComment), epId]
      );
      result = updated.rows[0];
    } else {
      // Insert new record
      const inserted = await client.query(
        `INSERT INTO ep_comments (ep_id, comments)
         VALUES ($1, $2::jsonb)
         RETURNING ep_id, comments`,
        [epId, JSON.stringify([newComment])]
      );
      result = inserted.rows[0];
    }

    await client.query('COMMIT');

    return res.json({
      message: 'Comment added successfully',
      data: result
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error adding comment:', error);
    return res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
});

// GET /api/lead/:epId/comments
router.get('/:epId/comments', async (req, res) => {
  const epId = req.params.epId;

  try {
    const result = await db.query(
      `SELECT comments
         FROM ep_comments
        WHERE ep_id = $1`,
      [epId]
    );

    if (result.rows.length > 0) {
      const commentsArray = result.rows[0].comments;

      // Sort comments by created_at descending (newest first)
      commentsArray.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

      return res.json({
        message: 'Comments fetched successfully',
        data: commentsArray
      });
    } else {
      // No comments found for this EP
      return res.json({
        message: 'No comments found for this lead',
        data: []
      });
    }

  } catch (error) {
    console.error('Error fetching comments:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/:epId/follow-ups', async (req, res) => {
  const epId = req.params.epId;
  const { text,created_by, status, next_follow_up_date } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'Comment text is required' });
  }

  // Read created_by from cookie
  const now = new Date().toISOString();

  const newFollowUp = {
    ep_id: epId,
    comment: text.trim(),
    created_by:created_by,
    status: status || 'pending',          // default to pending
    next_follow_up_date: next_follow_up_date || null,
    created_at: now,
    updated_at: now
  };

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    // Insert a new follow-up row
    const inserted = await client.query(
      `INSERT INTO follow_ups 
        (ep_id, comment, created_by, status, next_follow_up_date, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        newFollowUp.ep_id,
        newFollowUp.comment,
        newFollowUp.created_by,
        newFollowUp.status,
        newFollowUp.next_follow_up_date,
        newFollowUp.created_at,
        newFollowUp.updated_at
      ]
    );

    await client.query('COMMIT');

    return res.status(201).json({
      message: 'Follow-up created successfully',
      data: inserted.rows[0],
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating follow-up:', error);
    return res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
});


// GET all follow-ups for a specific EP
router.get('/:epId/follow-ups', async (req, res) => {
  const epId = req.params.epId;

  const client = await db.pool.connect();
  try {
    const result = await client.query(
      `SELECT id, ep_id, comment, created_by, status, next_follow_up_date, completed_at, created_at, updated_at
         FROM follow_ups
        WHERE ep_id = $1
        ORDER BY created_at DESC`,
      [epId]
    );

    return res.status(200).json({
      message: 'Follow-ups fetched successfully',
      data: result.rows
    });

  } catch (error) {
    console.error('Error fetching follow-ups:', error);
    return res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
});
// GET /follow-ups/created-by/:personId
router.get('/follow-ups/created-by/:personId', async (req, res) => {
  const { personId } = req.params;

  try {
    const result = await db.query(
      `SELECT *
       FROM follow_ups
       WHERE created_by = $1
       ORDER BY next_follow_up_date ASC`,
      [personId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'No follow-ups found for this user.' });
    }

    return res.json({
      message: 'Follow-ups fetched successfully',
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching follow-ups by created_by:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT: update follow-up status
router.put('/:epId/follow-ups/:followUpId/status', async (req, res) => {
  const { epId, followUpId } = req.params;
  const { status } = req.body;

  if (!status || !['pending', 'completed'].includes(status)) {
    return res.status(400).json({ error: 'Status must be "pending" or "completed"' });
  }

  const client = await db.pool.connect();
  try {
    const now = new Date().toISOString();
    const completedAt = status === 'completed' ? now : null;

    const result = await client.query(
      `UPDATE follow_ups
         SET status = $1,
             updated_at = $2,
             completed_at = $3
       WHERE id = $4 AND ep_id = $5
       RETURNING id, ep_id, comment, created_by, status, next_follow_up_date, completed_at, created_at, updated_at`,
      [status, now, completedAt, followUpId, epId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Follow-up not found for this EP' });
    }

    return res.json({
      message: 'Follow-up status updated successfully',
      data: result.rows[0]
    });

  } catch (error) {
    console.error('Error updating follow-up status:', error);
    return res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
});


module.exports = router;
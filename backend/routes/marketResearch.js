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


// Insert or update a company
router.post('/companies', async (req, res) => {
    const body = req.body;
    // console.log("body: ", body);
    const { name, industry, size, website, email, phone, address, contact_person, contact_position, podio, contacted, interested, visit, type, created_by, id, currentStep, visitoutcome, visitnumberofslots, visitoutcomenotes, visitactualdate, visitnotes,visitStatus,comments,followups} = body;
    // const { name, industry, size, website, email, phone, address, contact_person, contact_position, podio, contacted, interested, visit, type, created_by, id, currentStep, visitactualdate, visitnotes } = body;

    if (!name) {
      return res.status(400).json({ error: 'Company name is required' });
    }
  
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');
  
      // Check if company exists by ID
      const existing = await client.query('SELECT id FROM companies WHERE id = $1', [id]);
  
      let result;
      if (existing.rows.length > 0) {
        // Update existing company
        const values = [
          name,
          industry,
          size,
          website,
          email,
          phone,
          address,
          contact_person,
          contact_position,
          podio,
          contacted,
          interested,
          visit,
          type,
          currentStep,
          id,
          visitactualdate,
          visitnotes,
          visitoutcome,
          visitnumberofslots,
          visitoutcomenotes,
          visitStatus,
          JSON.stringify(comments),
          JSON.stringify(followups)
                ];
        console.log("values updated: ", values);
        const updated = await client.query(
            `UPDATE companies
               SET name = $1,
                   industry = $2,
                   size = $3,
                   website = $4,
                   email = $5,
                   phone = $6,
                   address = $7,
                   contact_person = $8,
                   contact_position = $9,
                   updated_at = NOW(),
                   podio = $10,
                   contacted = $11,
                   interested = $12,
                   visit = $13,
                   type = $14,
                   currentstep = $15,
                   visitactualdate = $17,
                   visitnotes = $18,
                   visitoutcome = $19,
                   visitnumberofslots = $20,
                   visitoutcomenotes = $21,
                   visitStatus=$22,
                   comments=$23,
                   followups=$24
             WHERE id = $16
             RETURNING *`,
            values
          );
    
        result = updated.rows[0];
      } else {
        // Insert new company
        const values = [
          name,
          industry,
          size,
          website,
          email,
          phone,
          address,
          contact_person,
          contact_position,
          created_by,
          podio,
          contacted,
          interested,
          visit,
          type,
          currentStep, 
          visitactualdate,
          visitnotes,
          visitoutcome,
          visitnumberofslots,
          visitoutcomenotes,
          visitStatus
        ];
        const inserted = await client.query(
          `INSERT INTO companies
            (name, industry, size, website, email, phone, address, contact_person, contact_position, created_by, created_at, updated_at, podio, contacted, interested, visit, type, currentstep, visitactualdate, visitnotes, visitoutcome, visitnumberofslots, visitoutcomenotes,visitStatus)
           VALUES
            ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,NOW(),NOW(),$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22)
           RETURNING *`,
          values
        );
        result = inserted.rows[0];
      }
  
      await client.query('COMMIT');
      res.json({ message: 'Company saved successfully', data: result });
  
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error saving company:', error);
      res.status(500).json({ error: 'Internal server error' });
    } finally {
      client.release();
    }
  });
  router.get('/companies', async (req, res) => {
    try {
    const { created_by } = req.query;
      const result = await db.query('SELECT * FROM companies WHERE created_by = $1', [created_by]);
      res.json(result.rows);
    } catch (error) {
      console.error('Error getting companies:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
  router.delete('/companies', async (req, res) => {
    try {
    const { id } = req.body;
    const result = await db.query('DELETE FROM companies WHERE id = $1', [id]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error deleting company:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
  });
  router.get('/companies/visits', async (req, res) => {
    try {
      const { created_by } = req.query;
      const result = await db.query('SELECT * FROM companies WHERE created_by = $1 AND visitStatus = $2', [created_by, 'Scheduled']);
      res.json(result.rows);
    } catch (error) {
      console.error('Error getting companies:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
  router.get('/companies/:id', async (req, res) => {
    try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM companies WHERE id = $1', [id]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error getting company:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
  });
  router.post('/companies/visits', async (req, res) => {
    try {
      const { id } = req.body;
      const result = await db.query('UPDATE companies SET visit = $1 WHERE id = $2', [req.body.visit, req.body.id]);
      res.json(result.rows);
    }
    catch (error) {
      console.error('Error updating company:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

module.exports = router;

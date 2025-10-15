const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const db = require('../config/database');

async function initializeDatabase() {
  try {
    console.log('🗄️  Initializing AIESEC Egypt CRM Database...');

    // Read and execute schema
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    console.log('📋 Creating database schema...');
    await db.query(schema);
    console.log('✅ Database schema created successfully');

    // Check if admin user exists
    const adminCheck = await db.query('SELECT id FROM users WHERE email = $1', ['admin@aiesec-egypt.org']);
    
    if (adminCheck.rows.length === 0) {
      console.log('👤 Creating admin user...');
      
      const saltRounds = 12;
      const passwordHash = await bcrypt.hash('admin123', saltRounds);
      
      await db.query(`
        INSERT INTO users (email, password_hash, full_name, role, lc_code, lc_name, mc_code, mc_name)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `, [
        'admin@aiesec-egypt.org',
        passwordHash,
        'AIESEC Egypt Admin',
        'admin',
        1609,
        'MC Egypt',
        1609,
        'MC Egypt'
      ]);
      
      console.log('✅ Admin user created successfully');
      console.log('📧 Email: admin@aiesec-egypt.org');
      console.log('🔑 Password: admin123');
      console.log('⚠️  Please change the password after first login!');
    } else {
      console.log('✅ Admin user already exists');
    }

    // Insert sample LC codes and names
    console.log('🏢 Inserting LC codes...');
    const lcCodes = [
      { code: 2820, name: '6th October University' },
      { code: 1788, name: 'AAST Alexandria' },
      { code: 1322, name: 'AAST in Cairo' },
      { code: 1789, name: 'Ain Shams University' },
      { code: 899, name: 'Alexandria' },
      { code: 1489, name: 'AUC' },
      { code: 2126, name: 'Beni Suef' },
      { code: 1064, name: 'Cairo University' },
      { code: 109, name: 'Damietta' },
      { code: 5688, name: 'Galala' },
      { code: 257, name: 'GUC' },
      { code: 2124, name: 'Helwan' },
      { code: 171, name: 'Mansoura' },
      { code: 1727, name: 'Menofia' },
      { code: 2125, name: 'MIU' },
      { code: 2817, name: 'MSA' },
      { code: 2818, name: 'MUST' },
      { code: 15, name: 'Suez' },
      { code: 1725, name: 'Tanta' },
      { code: 1114, name: 'Zagazig' },
      { code: 6683, name: 'New Capital' },
      { code: 1609, name: 'MC Egypt' }
    ];

    // Create a temporary table to store LC codes (for reference)
    await db.query(`
      CREATE TABLE IF NOT EXISTS lc_codes (
        code INTEGER PRIMARY KEY,
        name VARCHAR(255) NOT NULL
      )
    `);

    for (const lc of lcCodes) {
      await db.query(`
        INSERT INTO lc_codes (code, name) 
        VALUES ($1, $2) 
        ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name
      `, [lc.code, lc.name]);
    }

    console.log('✅ LC codes inserted successfully');

    // Create some sample data for testing
    console.log('📊 Creating sample data...');
    
    // Sample leads
    const sampleLeads = [
      {
        full_name: 'Ahmed Mohamed',
        email: 'ahmed.mohamed@example.com',
        phone: '+201234567890',
        gender: 'male',
        status: 'open',
        product: 'GV New',
        lc: 'Cairo University',
        mc: 'MC Egypt',
        is_aiesecer: false,
        source: 'Website',
        score: 75
      },
      {
        full_name: 'Sara Ahmed',
        email: 'sara.ahmed@example.com',
        phone: '+201234567891',
        gender: 'female',
        status: 'pending',
        product: 'GTa',
        lc: 'AUC',
        mc: 'MC Egypt',
        is_aiesecer: true,
        source: 'Referral',
        score: 85
      },
      {
        full_name: 'Omar Hassan',
        email: 'omar.hassan@example.com',
        phone: '+201234567892',
        gender: 'male',
        status: 'accepted',
        product: 'GTe',
        lc: 'Alexandria',
        mc: 'MC Egypt',
        is_aiesecer: false,
        source: 'Event',
        score: 90
      }
    ];

    for (const lead of sampleLeads) {
      await db.query(`
        INSERT INTO leads (
          full_name, email, phone, gender, status, product, 
          lc, mc, is_aiesecer, source, score
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      `, [
        lead.full_name, lead.email, lead.phone, lead.gender, lead.status, lead.product,
        lead.lc, lead.mc, lead.is_aiesecer, lead.source, lead.score
      ]);
    }

    console.log('✅ Sample leads created successfully');

    // Sample campaign
    await db.query(`
      INSERT INTO campaigns (name, description, start_date, end_date, status, created_by)
      VALUES ($1, $2, $3, $4, $5, $6)
    `, [
      'Summer 2024 Recruitment',
      'Recruitment campaign for summer programs',
      '2024-05-01',
      '2024-08-31',
      'active',
      1
    ]);

    console.log('✅ Sample campaign created successfully');

    console.log('\n🎉 Database initialization completed successfully!');
    console.log('\n📋 Summary:');
    console.log('   ✅ Database schema created');
    console.log('   ✅ Admin user created');
    console.log('   ✅ LC codes inserted');
    console.log('   ✅ Sample data created');
    console.log('\n🔗 You can now start the server with: npm run dev');

  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  } finally {
    await db.pool.end();
  }
}

// Run initialization if this file is executed directly
if (require.main === module) {
  initializeDatabase();
}

module.exports = initializeDatabase; 
const mysql = require('mysql2/promise');
require('dotenv').config({ path: __dirname + '/../.env' });

async function migrate() {
  console.log('Migrasi: Menambahkan kolom payment_method dan payment_status...');
  
  try {
    const pool = mysql.createPool({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      waitForConnections: true,
      connectionLimit: 1,
      queueLimit: 0,
    });

    // Cek apakah kolom payment_method sudah ada
    const [cols] = await pool.execute("SHOW COLUMNS FROM orders LIKE 'payment_method'");
    
    if (cols.length === 0) {
      console.log('Kolom belum ada. Menambahkan...');
      await pool.execute(
        `ALTER TABLE orders 
         ADD COLUMN payment_method ENUM('transfer', 'cod') NOT NULL DEFAULT 'transfer' AFTER status,
         ADD COLUMN payment_status ENUM('pending', 'unpaid', 'paid', 'failed') NOT NULL DEFAULT 'pending' AFTER payment_method`
      );
      console.log('✓ Kolom payment_method dan payment_status berhasil ditambahkan!');

      // Update data lama
      await pool.execute("UPDATE orders SET payment_method='transfer', payment_status='paid' WHERE customer_email='budi@email.com'");
      await pool.execute("UPDATE orders SET payment_method='cod', payment_status='unpaid' WHERE customer_email='siti@email.com'");
      await pool.execute("UPDATE orders SET payment_method='transfer', payment_status='pending' WHERE customer_email='ahmad@email.com'");
      console.log('✓ Data lama berhasil diupdate!');
    } else {
      console.log('✓ Kolom payment_method sudah ada. Tidak perlu migrasi.');
    }

    await pool.end();
    console.log('Migrasi selesai!');
  } catch (error) {
    console.error('✗ Migrasi gagal:', error.message);
    process.exit(1);
  }
  
  process.exit(0);
}

migrate();
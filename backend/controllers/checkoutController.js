const Order = require('../models/Order');
const Product = require('../models/Product');
const Category = require('../models/Category');

class CheckoutController {
  // POST /api/checkout
  static async checkout(req, res) {
    try {
      const { customer_name, customer_email, customer_phone, shipping_address, payment_method, items } = req.body;

      // Validasi field wajib
      if (!customer_name || !customer_email || !shipping_address || !items) {
        return res.status(400).json({
          success: false,
          message: 'Field customer_name, customer_email, shipping_address, dan items wajib diisi',
        });
      }

      // Validasi payment_method
      const validMethods = ['transfer', 'cod'];
      const method = validMethods.includes(payment_method) ? payment_method : 'transfer';

      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Items harus berupa array dan tidak boleh kosong',
        });
      }

      // Validasi setiap item dan ambil data produk dari database
      const validatedItems = [];
      for (let i = 0; i < items.length; i++) {
        const item = items[i];

        const normalizedProductId = resolveProductId(item.product_id);
        if (!normalizedProductId || !item.quantity) {
          return res.status(400).json({
            success: false,
            message: `Item ke-${i + 1} harus memiliki product_id dan quantity`,
          });
        }

        if (item.quantity <= 0) {
          return res.status(400).json({
            success: false,
            message: `Item ke-${i + 1}: quantity harus lebih dari 0`,
          });
        }

        let product = await Product.getById(normalizedProductId);
        if (!product) {
          const fallbackCategory = await getFallbackCategory();
          const fallbackPrice = Number(item.price) || 0;
          const fallbackStock = Number(item.stock) || 9999;
          const fallbackName = item.product_name || `Produk ${normalizedProductId}`;

          product = await Product.create({
            category_id: fallbackCategory.id,
            name: fallbackName,
            price: fallbackPrice,
            stock: fallbackStock,
            description: 'Produk dibuat otomatis saat checkout',
            image: null,
          });
        }

        if (product.stock < item.quantity) {
          return res.status(400).json({
            success: false,
            message: `Stok ${product.name} tidak mencukupi (tersedia: ${product.stock}, diminta: ${item.quantity})`,
          });
        }

        validatedItems.push({
          product_id: product.id,
          product_name: product.name,
          quantity: item.quantity,
          price: parseFloat(product.price),
        });
      }

      // Simpan pesanan ke database
      const order = await Order.create({
        customer_name,
        customer_email,
        customer_phone: customer_phone || null,
        shipping_address,
        payment_method: method,
        items: validatedItems,
      });

      // Generate WhatsApp link — kirim notifikasi ke nomor owner dari .env
      const ownerPhone = process.env.OWNER_WHATSAPP ? process.env.OWNER_WHATSAPP.replace(/[^0-9]/g, '') : '';
      const waMessage = generateWhatsAppMessage(order, validatedItems);
      const waLink = ownerPhone
        ? `https://wa.me/${ownerPhone}?text=${encodeURIComponent(waMessage)}`
        : null;

      res.status(201).json({
        success: true,
        message: 'Checkout berhasil',
        data: {
          order,
          whatsapp_link: waLink,
          whatsapp_message: waMessage,
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Gagal melakukan checkout',
        error: error.message,
      });
    }
  }
}

// Helper: Generate WhatsApp message
function generateWhatsAppMessage(order, items) {
  const date = new Date(order.created_at).toLocaleString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  let message = `🛒 *PESANAN BARU - ONLINE SHOP*\n\n`;
  message += `📋 *ID Pesanan:* ${order.id}\n`;
  message += `📅 *Tanggal:* ${date}\n\n`;
  message += `👤 *Data Pelanggan:*\n`;
  message += `Nama: ${order.customer_name}\n`;
  message += `Email: ${order.customer_email}\n`;
  message += `No. HP: ${order.customer_phone || '-'}\n`;
  message += `Alamat: ${order.shipping_address}\n\n`;
  message += `📦 *Detail Pesanan:*\n`;

  items.forEach((item, index) => {
    const subtotal = item.price * item.quantity;
    message += `${index + 1}. ${item.product_name}\n`;
    message += `   ${item.quantity} x Rp ${formatNumber(item.price)} = Rp ${formatNumber(subtotal)}\n`;
  });

  message += `\n💰 *Total: Rp ${formatNumber(order.total_amount)}*\n`;
  message += `💳 *Pembayaran:* ${(order.payment_method || 'transfer') === 'cod' ? 'Cash On Delivery (COD)' : 'Transfer Bank (VA)'}\n`;
  message += `📌 *Status Pembayaran:* ${(order.payment_status || 'pending').toUpperCase()}\n`;
  message += `📌 *Status Pesanan:* ${(order.status || 'pending').toUpperCase()}\n\n`;
  message += `Terima kasih telah berbelanja! 🙏`;

  return message;
}

function formatNumber(num) {
  return new Intl.NumberFormat('id-ID').format(num);
}

function resolveProductId(productId) {
  if (productId === null || productId === undefined || productId === '') return null;
  if (typeof productId === 'number' && Number.isFinite(productId)) return productId;

  const rawValue = String(productId).trim();
  if (!rawValue) return null;

  const match = rawValue.match(/\d+/);
  if (match) return Number(match[0]);

  const numericValue = Number(rawValue);
  return Number.isFinite(numericValue) ? numericValue : null;
}

async function getFallbackCategory() {
  try {
    const categories = await Category.getAll();
    return categories[0] || { id: 1 };
  } catch (error) {
    return { id: 1 };
  }
}

module.exports = CheckoutController;
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStore } from './store.js';
import { requestLogger } from './logger.js';

const HOST = '127.0.0.1'; // chỉ máy của bạn truy cập được
const PORT = Number(process.env.PORT) || 3000;
const ROOT = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const store = createStore(path.join(ROOT, 'data.json'));

app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' })); // đọc body application/json
app.use(express.urlencoded({ extended: false, limit: '10kb' })); // đọc body của form HTML
app.use(requestLogger);

// 1. File tĩnh: HTML, CSS, JavaScript, ảnh
app.use(express.static(path.join(ROOT, 'public')));

// 2. Tìm kiếm: dữ liệu nằm trên URL (query string)
app.get('/api/products', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
  const items = store.searchProducts(q);
  res.json({ q, total: items.length, items });
});

// 3. Đặt hàng: dữ liệu nằm trong body dạng JSON, làm thay đổi dữ liệu trên server
app.post('/api/orders', (req, res) => {
  const { productId, quantity, customerName } = req.body ?? {};
  const name = typeof customerName === 'string' ? customerName.trim() : '';

  if (!name || name.length > 50) {
    return res.status(400).json({ error: 'Tên người mua phải có từ 1 đến 50 ký tự.' });
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    return res.status(400).json({ error: 'Số lượng phải là số nguyên từ 1 trở lên.' });
  }

  const result = store.createOrder({ productId, quantity, customerName: name });
  if (result.error === 'NOT_FOUND') {
    return res.status(404).json({ error: 'Không tìm thấy sản phẩm.' });
  }
  if (result.error === 'OUT_OF_STOCK') {
    return res.status(409).json({ error: `Chỉ còn ${result.stock} sản phẩm trong kho.` });
  }
  res.status(201).json(result);
});

app.get('/api/orders', (_req, res) => {
  res.json({ items: store.listOrders() });
});

// 4. Góp ý: form HTML thuần, không dùng JavaScript.
//    Server trả 303 để trình duyệt tự chuyển trang.
app.post('/feedback', (req, res) => {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (!message || message.length > 500) {
    return res.status(400).type('text').send('Góp ý phải có từ 1 đến 500 ký tự.');
  }
  store.addFeedback(message);
  res.redirect(303, '/thanks.html');
});

app.use((_req, res) => {
  res.status(404).json({ error: 'Không có đường dẫn này.' });
});

app.use((err, _req, res, _next) => {
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Lỗi server.' : 'Request không hợp lệ.' });
});

const server = app.listen(PORT, HOST);
server.on('listening', () => {
  console.log(`Web đang chạy: http://localhost:${PORT}  (Ctrl + C để dừng)`);
});
server.on('error', (err) => {
  console.error(
    err.code === 'EADDRINUSE'
      ? `Cổng ${PORT} đang bị chiếm. Đổi giá trị PORT trong server.js rồi chạy lại.`
      : err,
  );
  process.exit(1);
});

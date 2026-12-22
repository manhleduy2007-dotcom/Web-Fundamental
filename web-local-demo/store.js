import fs from 'node:fs';

// "Database" tối giản: toàn bộ dữ liệu nằm trong data.json.
// Xóa data.json rồi chạy lại server để đưa dữ liệu về ban đầu.
const SEED = {
  products: [
    { id: 1, name: 'Sổ tay bìa cứng', price: 45000, stock: 20, image: '/images/so-tay.svg' },
    { id: 2, name: 'Bút chì gỗ', price: 8000, stock: 50, image: '/images/but-chi.svg' },
    { id: 3, name: 'Cốc sứ', price: 69000, stock: 12, image: '/images/coc.svg' },
    { id: 4, name: 'Túi vải', price: 85000, stock: 8, image: '/images/tui-vai.svg' },
    { id: 5, name: 'Đèn bàn', price: 210000, stock: 5, image: '/images/den-ban.svg' },
    { id: 6, name: 'Lịch để bàn', price: 55000, stock: 3, image: '/images/lich.svg' },
  ],
  orders: [],
  feedback: [],
};

// "Đèn" -> "den": tìm được cả khi gõ không dấu
const normalize = (text) =>
  text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

export function createStore(file) {
  const data = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8'))
    : structuredClone(SEED);

  const save = () => fs.writeFileSync(file, JSON.stringify(data, null, 2));
  save();

  return {
    searchProducts(q) {
      const keyword = normalize(q);
      return data.products.filter((p) => normalize(p.name).includes(keyword));
    },

    createOrder({ productId, quantity, customerName }) {
      const product = data.products.find((p) => p.id === productId);
      if (!product) return { error: 'NOT_FOUND' };
      if (product.stock < quantity) return { error: 'OUT_OF_STOCK', stock: product.stock };

      product.stock -= quantity;
      const order = {
        id: data.orders.length + 1,
        productId,
        productName: product.name,
        quantity,
        total: product.price * quantity,
        customerName,
        createdAt: new Date().toISOString(),
      };
      data.orders.push(order);
      save();
      return { order, remainingStock: product.stock };
    },

    listOrders: () => data.orders.toReversed?.() ?? [...data.orders].reverse(),

    addFeedback(message) {
      data.feedback.push({ message, createdAt: new Date().toISOString() });
      save();
    },
  };
}

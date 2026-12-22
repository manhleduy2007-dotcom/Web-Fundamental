const $ = (selector) => document.querySelector(selector);
const formatVnd = (n) => `${n.toLocaleString('vi-VN')} đ`;

async function requestJson(url, options) {
  const res = await fetch(url, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

// Dùng textContent thay vì innerHTML để dữ liệu người dùng nhập không chạy thành mã HTML/JS.
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

async function loadProducts(q = '') {
  const query = q ? `?${new URLSearchParams({ q })}` : '';
  const { items, total } = await requestJson(`/api/products${query}`);

  $('#result-info').textContent = q ? `${total} kết quả cho "${q}"` : `${total} sản phẩm`;
  $('#products').replaceChildren(
    ...items.map((p) =>
      el('li', {},
        el('img', { src: p.image, alt: '', width: 120, height: 120 }),
        el('h3', { textContent: p.name }),
        el('p', { className: 'price', textContent: formatVnd(p.price) }),
        el('p', { className: 'stock', textContent: `Còn ${p.stock}` }),
      ),
    ),
  );
  return items;
}

async function loadOrders() {
  const { items } = await requestJson('/api/orders');
  $('#orders').replaceChildren(
    ...(items.length
      ? items.map((o) =>
          el('li', { textContent: `${o.customerName}: ${o.quantity} × ${o.productName}, ${formatVnd(o.total)}` }),
        )
      : [el('li', { className: 'empty', textContent: 'Chưa có đơn nào.' })]),
  );
}

function showError(err) {
  $('#result-info').textContent = `Không tải được dữ liệu: ${err.message}`;
}

// Tìm kiếm -> GET /api/products?q=...
$('#search-form').addEventListener('submit', (event) => {
  event.preventDefault();
  loadProducts($('#q').value.trim()).catch(showError);
});

// Đặt hàng -> POST /api/orders với body JSON
$('#order-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const status = $('#order-status');
  const button = form.querySelector('button');
  const fields = new FormData(form);

  button.disabled = true;
  try {
    const { order, remainingStock } = await requestJson('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId: Number(fields.get('productId')),
        quantity: Number(fields.get('quantity')),
        customerName: fields.get('customerName'),
      }),
    });
    status.className = 'ok';
    status.textContent = `Đã đặt đơn #${order.id}. Kho còn ${remainingStock}.`;
    await Promise.all([loadProducts($('#q').value.trim()), loadOrders()]);
  } catch (err) {
    status.className = 'error';
    status.textContent = err.message;
  } finally {
    button.disabled = false;
  }
});

async function init() {
  const [products] = await Promise.all([loadProducts(), loadOrders()]);
  $('#order-form select').replaceChildren(
    ...products.map((p) => el('option', { value: p.id, textContent: p.name })),
  );
}

init().catch(showError);

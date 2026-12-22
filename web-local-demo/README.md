# Tiệm Góc Bàn - web local để học request/response

## Chạy

Cần Node.js 18 trở lên.

```bash
npm install
npm start
```

Mở http://localhost:3000. Server chỉ nhận kết nối từ chính máy bạn.

Muốn đưa dữ liệu về ban đầu: dừng server, xóa `data.json`, chạy lại.

## Cấu trúc

| File | Vai trò |
| --- | --- |
| `public/` | Frontend: HTML, CSS, JS, ảnh mà trình duyệt tải về |
| `server.js` | Backend: nhận request, kiểm tra dữ liệu, trả response |
| `store.js` | Đọc/ghi dữ liệu |
| `logger.js` | In từng request ra terminal |
| `data.json` | "Database", tự tạo khi chạy lần đầu |

## Các endpoint

| Method | URL | Dữ liệu gửi đi nằm ở đâu | Status khi thành công |
| --- | --- | --- | --- |
| GET | `/api/products?q=den` | Query string trên URL | 200 |
| POST | `/api/orders` | Body JSON | 201 |
| GET | `/api/orders` | Không có | 200 |
| POST | `/feedback` | Body dạng form (urlencoded) | 303, chuyển sang `/thanks.html` |

## Làm theo đề

Mở DevTools (F12) → **Network**, tích **Disable cache** (để thấy 200 thay vì 304) và **Preserve log** (để không mất request khi chuyển trang).

### Bước 1. Request tải trang

Tải lại trang rồi lọc theo loại:

| Bộ lọc | Request |
| --- | --- |
| Doc | `/` |
| CSS | `/css/style.css` |
| JS | `/js/app.js` |
| Img | `/images/*.svg` |
| Fetch/XHR | `/api/products`, `/api/orders` |

Xem cột **Initiator** để biết request nào kéo theo request nào. Ảnh sản phẩm chỉ được tải sau khi `app.js` nhận kết quả từ `/api/products`.

### Bước 2. Request trước và sau thao tác

Bấm vào request để xem các tab Headers, Payload và Response. Nên ghi lại cả ba trường hợp để so sánh:

1. **Tìm kiếm** "đèn": GET, từ khóa nằm trên URL và bị mã hóa thành `%C4%91%C3%A8n`, không có body.
2. **Đặt hàng**: POST, `Content-Type: application/json`. Sau đó trang tự gọi lại hai request GET để cập nhật số tồn kho và danh sách đơn.
3. **Góp ý**: POST, `Content-Type: application/x-www-form-urlencoded`, response 303 kèm header `Location`.

Thử thêm lỗi: đặt 999 chiếc đèn bàn, server trả 409.

### Bước 3. DNS

`localhost` được máy tự phân giải, không cần hỏi DNS server bên ngoài, nên bước này dùng một tên miền thật:

```bash
nslookup example.com
nslookup www.cloudflare.com
```

### Bước 4. Đường đi của từ khóa tìm kiếm

```text
Người dùng gõ "đèn" vào ô #q                      public/index.html
  -> JS đọc giá trị, ghép vào URL                 public/js/app.js: loadProducts()
  -> HTTP GET /api/products?q=%C4%91%C3%A8n       tab Network
  -> Express giải mã thành req.query.q = "đèn"    server.js
  -> Lọc danh sách sản phẩm theo tên              store.js: searchProducts()
  -> Response JSON { q, total, items }            tab Response
  -> JS đưa kết quả vào trang bằng textContent    public/js/app.js: loadProducts()
```

Muốn theo dõi dữ liệu làm thay đổi server thì dùng đơn hàng: mở `data.json` trước và sau khi đặt, `stock` giảm và `orders` có thêm một dòng.

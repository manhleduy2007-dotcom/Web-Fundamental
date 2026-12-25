# Web Fundamental Report 

## Target 1: URL, DNS và đường đi tới server 

**1. Tách URL cụ thể thành scheme, host, port, path và queury string** 

*  Đầu tiên là tách phần URL: 

    ```
    http://localhost:3000/api/products?q=but
    ```
    | Phần | Giá trị | Ý nghĩa |
    | --- | --- | --- |
    | Scheme | http | giao thức giao tiếp |
    | Host | localhost | máy chủ |
    | Port | 3000 | xác định chương trình kết nối | 
    | Path | /api/products | tài nguyên cần server trả về | 
    | Query string | q=but | tham số gửi kèm => lọc hoặc tuỳ chỉnh kết quả |

* Khi truy cập trang thì những phần trên hoạt động như nào ?
  Các bước truy cập trang khi nhấn Enter đường link sẽ diễn ra theo thứ tự: 

  1. Trình duyệt tìm và kết nối tới server theo giao thức http với máy chủ local (máy bản thân đang dùng) tại cổng port 3000. 
  2. Trình duyệt gửi yều cầu tới cho server là muốn lấy path là `/api/products` với điều kiện querystring là `?q=bút` (nó được mã hoá nên thành `q=bC3%BAt`) (tức là tìm sản phẩm có tên là Bút). 
  3. Server xử lí và trả kết quả bằng cách nhìn vào path và query string vì host và port đã đúng. Path `/api/products` chọn đoạn code phía dưới để chạy trong file server.js. 
  ```
  app.get('/api/products', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
  const items = store.searchProducts(q);
  res.json({ q, total: items.length, items });
  });
  ```
  Server trả về (gọi là response) sẽ gồm 3 phần: 
  * Status code: 200 (Kết quả xử lí thành công) 
  * Header: Content-type: application/json (Thông tin về dữ liệu trả về, kiểu JSON)
    (Content-Type là cái nhãn cho biết body thuộc kiểu dữ liệu gì, vì thứ gửi qua internet chỉ là 1 dãy byte, nên server gán cái nhãn đấy cho trình duyệt nhận biết và đọc nó như thế nào). 
  * Body `{ "q": "bút", "total": 1, ... ` => nội dung chính là sản phẩm bút chì
  ![alt text](image.png)
  ![alt text](image-1.png)
  
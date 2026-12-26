# Web Fundamental Report 

## Target 1: URL, DNS và đường đi tới server 

**1. Tách URL cụ thể thành scheme, host, port, path và queury string. Những phần này dùng ở bước nào khi truy cập trang** 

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
  

**2. DNS giải quyết việc gì? Sau khi có địa chỉ IP, trình duyệt đã nhận được nội dung website chưa? Vì sao?** 


* Định nghĩa DNS: 
  - Các máy trên internet tìm nhau bằng địa chỉ IP (ví dụ như dãy số kiểu `57.144.64.1`, con người thì khó nhớ số nên sẽ dùng tên miền cho dễ nhớ như `facebook.com`). 
  => Nên cần có 1 thứ đổi tên miền thành địa chỉ IP gọi là `DNS` (Domain Name System, hệ thống tên miền). 

* Sử dụng lệnh `nslookup tên miền.com` 
  ![alt text](image-2.png)
  (IP của trang là dòng Address nằm ở cuối cùng)
  - Sau khi có địa chỉ IP, trình duyệt chưa nhận được nội dung website vì DNS chỉ trả về địa chỉ IP của tên miền. Muốn có nội dung website, trình duyệt phải dùng IP đó tới server rồi xin trang. 


**3. Mô tả flow cơ bản khi truy cập một URL HTTP: xác định địa chỉ đích, thiết lập kết nối, gửi request và nhận response. Khi dùng tên miền, DNS tham gia ở bước nào? Nếu nhập trực tiếp IP trong LAN thì khác gì?**

**Flow cơ bản khi truy cập 1 URL HTTP:**

**B1:** HTTP là giao thức request - response, khi nhập 1 url vào thì trình duyệt sẽ tự hỏi DNS xem tên miền này có tồn tại ko (Nếu ko thì dừng luôn, trình duyệt sẽ báo là ko tìm thấy trang, nếu có thì sẽ chạy tiếp). (DNS chỉ biết tên miền chứ ko xem được những phần sau của url. Ví dụ http://facebook.com/abc trình duyệt hỏi DNS phần facebook.com còn /abc thì có tồn tại hay ko là do sever trả lời). 

**B2:** DNS chuyển tên miền thành địa chỉ IP sau đó trình duyệt dùng IP đấy để kết nối tới server, rồi sau đấy sẽ gửi request.

**B3**: Trình duyệt gửi request cho sever trong đó có method và path. (ví dụ `GET /`, `GET` làm gì (method) , `/` với cái gì (path) => nó đưa về trang chủ của web) cùng với Host thì sẽ cho biết muốn vào trang web nào.  

**B4:** Khi Sever gửi response, trình duyệt đọc HTML từ response đấy và vẽ thành trang web.  

**Nhập trực tiếp IP vào LAN :** 

* **LAN** là mạng nội bộ, các máy sử dụng chung Wifi trong nhà thì mỗi máy sẽ có 1 IP riêng, thường sẽ có dạng là `192.168.x.x`. Khi nhập trực tiếp địa chỉ IP của một máy trong LAN thì nó có địa chỉ sẵn r ko cần DNS nữa còn các bước còn lại nó vẫn như nhau, nó vẫn theo 1 flow cơ bản của 1 url http đã nêu như ở trên. 

![alt text](image-3.png)

**4. Domain, IP và port khác nhau thế nào? Vì sao truy cập trực tiếp bằng IP có thể không cho ra đúng website như khi dùng tên miền?**

`Domain` (facebook.com) chính là tên dễ nhớ của website được DNS phần chuyển đổi từ địa chỉ IP -> sang tên miền giúp con người có thể dễ dàng ghi nhớ hơn.

`IP` (192.168.1.1) là địa chỉ của một máy trên mạng vì thông thường trên internet các máy sẽ dựa vào địa chỉ IP để giao tiếp với nhau. 

`Port` (3000, 443, 80) là số của chương trình trên máy đó, ví dụ là 1 web đấy nhưng nó sẽ lưu web và database PostgreSQL thì khi lưu trên cùng trên 1 địa chỉ IP, số port xuất hiện để phân biệt, biết rằng kết nối này dành cho chương trình nào. Hình dung port là các số phòng xong những người đang ở trong phòng đấy là những chương trình đang chạy. 

Khi truy cập trực tiếp bằng địa chỉ IP có thể ko cho ra đúng website như khi dùng tên miền vì 1 địa chỉ IP có thể bao gồm nhiều website khác nhau. Việc thuê máy chủ có thể tốn thêm tiền nên nhiều trang thường dùng chung. 
* Khi gõ tên miền, trình duyệt gửi kèm dòng `Host` là tên miền đó (ví dụ `Host: facebook.com`), nên server biết cần trả về website nào.
* Khi gõ IP, dòng `Host` chỉ là địa chỉ IP (ví dụ `Host: 192.168.x.x`), không có tên website, nên server không biết chọn trang nào và sẽ trả về trang mặc định hoặc báo lỗi.

**5. Nếu trình duyệt báo không tìm thấy tên miền và nếu website trả về 404, hai lỗi này xảy ra ở hai giai đoạn nào khác nhau?**

| | Không tìm thấy tên miền | Lỗi 404 |
| --- | --- | --- |
| Xảy ra ở bước | B1: Xác định địa chỉ đích | B4: Nhận response |
| Ai báo lỗi | Trình duyệt | Server |
| Đã kết nối tới server chưa | Chưa | Rồi |
| Nguyên nhân | DNS không tìm ra IP của tên miền | Server không có tài nguyên ở path được yêu cầu |

* **Không tìm thấy tên miền:** DNS không trả về được địa chỉ IP, nên trình duyệt không biết kết nối tới đâu và dừng lại ngay. Chưa có request nào được gửi tới server.
* **Lỗi 404:** DNS, kết nối và gửi request đều đã thành công. Server nhận được request nhưng không tìm thấy path đó, nên trả về response có status code 404. Vì vậy 404 chứng tỏ server vẫn đang chạy.

![alt text](image-4.png)
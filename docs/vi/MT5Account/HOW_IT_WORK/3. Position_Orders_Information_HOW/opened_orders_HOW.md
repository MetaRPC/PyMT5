## opened_orders — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách dùng phương thức bất đồng bộ cấp thấp `opened_orders()` để lấy **bản chụp nhanh trạng thái hiện tại của tài khoản giao dịch**, gồm:

* danh sách lệnh chờ
* danh sách vị thế đang mở

Phương thức này dùng để theo dõi tài khoản, hiển thị trạng thái giao dịch và làm cơ sở đưa ra quyết định tiếp theo.

---

## Chữ ký phương thức

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Điểm chính:

* Phương thức bất đồng bộ và được gọi bằng `await`
* `sort_mode` chỉ ảnh hưởng đến **thứ tự của lệnh chờ**
* vị thế được trả về mà không sắp xếp
* Phương thức trả về một object trạng thái đã tổng hợp

---

## 🧩 Ví dụ mã — Lấy lệnh và vị thế đang mở

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"Lệnh chờ: {len(data.opened_orders)}")
print(f"Vị thế đang mở: {len(data.position_infos)}")

# Hiển thị các vị thế
for pos in data.position_infos:
    print(
        f"Vị thế #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lot tại {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# Hiển thị các lệnh
for order in data.opened_orders:
    print(
        f"Lệnh #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lot tại {order.price_open}"
    )
```

Ví dụ này minh họa cách sử dụng kết quả mà không lọc hoặc chuyển đổi thêm.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Gọi phương thức opened_orders

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

Ở bước này:

* một request bất đồng bộ được gửi
* máy chủ tổng hợp trạng thái giao dịch hiện tại của tài khoản
* dữ liệu được trả về trong một object

Object này biểu thị **bản chụp nhanh trạng thái tại một thời điểm cụ thể**.

---

### 2️⃣ Cấu trúc kết quả

Response chứa hai danh sách độc lập:

```python
data.opened_orders     # các lệnh chờ
data.position_infos    # các vị thế đang mở
```

Đây là hai loại dữ liệu khác nhau về bản chất:

* vị thế — các giao dịch đã được mở
* lệnh — chỉ thị đang chờ khớp

Chúng được trả về cùng nhau vì cùng phản ánh trạng thái của một tài khoản.

---

### 3️⃣ Đếm lệnh và vị thế

```python
len(data.opened_orders)
len(data.position_infos)
```

Ở đây:

* các danh sách đã được máy chủ tạo sẵn
* client chỉ cần đếm số phần tử

Phương thức không lọc hoặc ẩn dữ liệu.

---

### 4️⃣ Duyệt các vị thế đang mở

```python
for pos in data.position_infos:
```

Mỗi phần tử trong danh sách vị thế chứa một số trường, chẳng hạn:

* `ticket` — định danh vị thế
* `symbol` — công cụ giao dịch
* `volume` — khối lượng vị thế
* `price_open` — giá mở
* `profit` — lãi hoặc lỗ hiện tại

Mã ứng dụng:

* chọn các trường cần thiết
* định dạng nội dung hiển thị
* quyết định thông tin nào quan trọng

---

### 5️⃣ Duyệt lệnh chờ

```python
for order in data.opened_orders:
```

lệnh chờ:

* không có lợi nhuận hiện tại
* dùng `volume_initial` thay cho `volume`
* được lưu riêng, không phải vị thế

Điều này cho thấy vì sao phương thức trả về hai danh sách riêng biệt.

---

### 6️⃣ Vai trò của tham số sort_mode

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

Lưu ý:

* việc sắp xếp chỉ áp dụng **cho lệnh chờ**
* vị thế không được sắp xếp
* máy chủ thực hiện việc sắp xếp

Client nhận được danh sách lệnh đã sắp xếp.

---

## Vai trò của phương thức cấp thấp

Phân định rõ trách nhiệm:

**`opened_orders()`**:

* trả về trạng thái hiện tại của lệnh và vị thế
* tổng hợp dữ liệu ở phía máy chủ
* không lọc hoặc phân tích dữ liệu
* không đưa ra quyết định giao dịch

**User code**:

* quyết định dùng trường nào
* quyết định cách hiển thị dữ liệu
* chọn hành động tiếp theo

---

## Tóm tắt

Ví dụ này minh họa quy trình cơ bản khi làm việc với phương thức cấp thấp có chức năng tổng hợp:

> **lấy bản chụp nhanh trạng thái → phân tích dữ liệu → đưa ra quyết định**

Phương thức `opened_orders()` cung cấp trạng thái giao dịch hiện tại; toàn bộ logic phân tích và hành động tiếp theo do mã ứng dụng đảm nhiệm.

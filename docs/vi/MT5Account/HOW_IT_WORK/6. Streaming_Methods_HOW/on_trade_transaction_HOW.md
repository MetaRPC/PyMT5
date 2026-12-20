## on_trade_transaction — Cách hoạt động

---

## 📌 Tổng quan

`on_trade_transaction()` là phương thức streaming cấp thấp dùng để nhận **các giao dịch riêng lẻ** theo thời gian thực.

Mỗi giao dịch phản ánh **một thao tác giao dịch hoặc chuyển đổi trạng thái cụ thể**, ví dụ:

* lệnh xuất hiện
* trạng thái lệnh thay đổi
* khớp lệnh
* đóng lệnh

Khác với stream giao dịch đã tổng hợp, phương thức này được thiết kế để **audit, debug và khôi phục toàn bộ lịch sử sự kiện**.

Trong ví dụ này, `on_trade_transaction()` được dùng để **theo dõi vòng đời lệnh**, ghi lại mọi trạng thái theo `order_ticket`.

---

## Chữ ký phương thức

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

Đặc điểm chính:

* stream bất đồng bộ (`async for`)
* trả về giao dịch riêng lẻ
* không tổng hợp sự kiện
* không lưu lịch sử
* được thiết kế để phân tích chi tiết quy trình giao dịch

---

## 🧩 Ví dụ mã — Theo dõi vòng đời lệnh

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> danh sách trạng thái

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Lệnh #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Trạng thái: {state['state']}, "
                          f"Loại: {state['type']}, "
                          f"Giá: {state['price']}")

    except KeyboardInterrupt:
        print("\nĐang dừng trình theo dõi vòng đời...")
        print(f"\nĐã theo dõi {len(order_states)} lệnh")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Đăng ký nhận stream giao dịch

```python
async for tx_data in account.on_trade_transaction():
```

Tạo đăng ký nhận stream giao dịch cấp thấp:

* máy chủ gửi từng giao dịch
* sự kiện được gửi ngay khi phát sinh
* stream không tổng hợp hoặc lọc dữ liệu

Mỗi lượt lặp tương ứng với **một sự kiện đơn lẻ**.

---

### 2️⃣ Trích xuất giao dịch

```python
tx = tx_data.trade_transaction
```

`trade_transaction` mô tả một thao tác giao dịch và chứa:

* định danh lệnh (`order_ticket`)
* trạng thái lệnh hiện tại (`order_state`)
* loại thao tác
* giá và khối lượng

Đây là đơn vị nhỏ nhất của lịch sử giao dịch.

---

### 3️⃣ Lọc giao dịch của lệnh

```python
if tx.order_ticket > 0:
```

Không phải giao dịch nào cũng liên quan đến lệnh.

Việc lọc giúp:

* loại bỏ sự kiện hệ thống và sự kiện không liên quan
* tập trung vào vòng đời lệnh
* tránh trộn lẫn các loại đối tượng giao dịch khác nhau

---

### 4️⃣ Khởi tạo lịch sử lệnh

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

Khi `order_ticket` xuất hiện lần đầu:

* tạo bản ghi mới
* bắt đầu thu thập lịch sử trạng thái
* các sự kiện tiếp theo được thêm lần lượt

---

### 5️⃣ Ghi lại trạng thái lệnh

```python
order_states[tx.order_ticket].append({...})
```

Mỗi giao dịch được lưu lại như một bước trong vòng đời:

* trạng thái lệnh
* loại thao tác
* tham số giao dịch

Phương thức `on_trade_transaction()` không lưu lịch sử; đây là trách nhiệm của ứng dụng.

---

### 6️⃣ Tái dựng vòng đời

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

Toàn bộ lịch sử lệnh được hiển thị lại sau mỗi sự kiện mới:

* có thể xem trình tự chuyển trạng thái
* thuận tiện để phân tích hoạt động của lệnh
* hữu ích cho chẩn đoán và audit

Đây là kỹ thuật chẩn đoán, không phải quy trình bắt buộc.

---

### 7️⃣ Kết thúc stream

Trong ví dụ này, stream chạy vô thời hạn:

* dừng thủ công (`Ctrl+C`)
* bắt exception `KeyboardInterrupt`
* đóng kết nối đúng cách

---

## Phân định trách nhiệm

**`on_trade_transaction()`**:

* cung cấp các giao dịch riêng lẻ
* phản ánh từng bước của quy trình giao dịch
* không tổng hợp hoặc diễn giải sự kiện
* không lưu lịch sử

**User code**:

* nhóm các giao dịch
* tái dựng vòng đời
* thực hiện audit và phân tích
* xây dựng công cụ chẩn đoán

---

## Tóm tắt

Ví dụ này minh họa quy trình event sourcing ở cấp giao dịch:

**đăng ký nhận dữ liệu → nhận event riêng lẻ → nhóm theo đối tượng → dựng lại vòng đời**

Điểm chính:

* `on_trade_transaction()` cung cấp sự kiện giao dịch riêng lẻ, không phải trạng thái đã tổng hợp
* mỗi sự kiện đại diện cho một bước trong quy trình giao dịch
* mã ứng dụng chịu trách nhiệm:
  * nhóm sự kiện theo `order_ticket`
  * giữ nguyên thứ tự sự kiện
  * tái dựng ý nghĩa ở cấp cao hơn (vòng đời lệnh)

API chỉ đóng vai trò nguồn cung cấp dữ kiện; mọi diễn giải, xây dựng lịch sử và phân tích đều do ứng dụng đảm nhiệm.

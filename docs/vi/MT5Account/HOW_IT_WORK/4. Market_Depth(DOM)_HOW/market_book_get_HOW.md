## market_book_get — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách dùng phương thức bất đồng bộ cấp thấp `market_book_get()` để lấy **bản chụp nhanh Độ sâu thị trường (DOM) hiện tại** và **tự tính thanh khoản** theo hai phía BUY và SELL.

Trong trường hợp này, DOM cung cấp trạng thái thị trường tức thời; mọi phân tích và diễn giải được thực hiện ở phía client.

---

## Chữ ký phương thức

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Điểm chính:

* phương thức bất đồng bộ và được gọi bằng `await`
* trả về **bản chụp nhanh DOM hiện tại**, không phải stream cập nhật
* không tổng hợp hoặc phân tích dữ liệu
* yêu cầu đăng ký theo dõi DOM đã được mở

---

## 🧩 Ví dụ mã — Tính tổng thanh khoản

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # 1. Mở DOM
        await account.market_book_add(symbol)

        # 2. Lấy bản chụp nhanh DOM hiện tại
        dom_data = await account.market_book_get(symbol)

        # 3. Tính tổng khối lượng theo từng phía
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Tổng số mức DOM: {len(dom_data.mql_book_infos)}")
        print(f"  Khối lượng phía BUY: {buy_volume:.2f} lot")
        print(f"  Khối lượng phía SELL: {sell_volume:.2f} lot")
        print(f"  Tổng khối lượng: {total_volume:.2f} lot")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Thanh khoản phía BUY mạnh")
            elif sell_percent > 60:
                print("  [SIGNAL] Thanh khoản phía SELL mạnh")
            else:
                print("  [SIGNAL] Thanh khoản cân bằng")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

Ví dụ này minh họa cách ứng dụng tính thanh khoản hoàn chỉnh dựa trên dữ liệu DOM.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Mở DOM

```python
await account.market_book_add(symbol)
```

Ở bước này:

* terminal bắt đầu duy trì sổ lệnh của mã giao dịch
* nếu không gọi phương thức này, `market_book_get` có thể trả về dữ liệu rỗng

---

### 2️⃣ Lấy bản chụp nhanh DOM

```python
dom_data = await account.market_book_get(symbol)
```

Phương thức trả về:

* danh sách các mức lệnh `mql_book_infos`
* mỗi phần tử tương ứng với một mức trong sổ lệnh

Đây là **bản chụp nhanh tức thời**, không phải stream.

---

### 3️⃣ Phân loại lệnh theo phía

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

Loại lệnh xác định phía thị trường:

* SELL — phía cung thanh khoản
* BUY — phía cầu thanh khoản

Ứng dụng tự diễn giải loại lệnh.

---

### 4️⃣ Tổng hợp khối lượng

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

Ở bước này:

* khối lượng được cộng riêng theo từng phía
* API không thực hiện việc tổng hợp

---

### 5️⃣ Phân tích ở phía ứng dụng

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

Các giá trị ngưỡng:

* do người dùng lựa chọn
* không có giá trị cố định trong API

---

## Vai trò của phương thức cấp thấp

Phân định rõ trách nhiệm:

**`market_book_get()`**:

* trả về trạng thái sổ lệnh hiện tại
* không lưu lịch sử
* không tính thanh khoản
* không tạo tín hiệu

**User code**:

* tổng hợp khối lượng
* tính tỷ lệ phần trăm
* diễn giải tương quan cung và cầu

---

## Tóm tắt

Ví dụ này minh họa quy trình phân tích DOM:

> **lấy bản chụp nhanh sổ lệnh → tổng hợp các mức giá → đánh giá thanh khoản → rút ra kết luận**

Phương thức `market_book_get()` cung cấp dữ liệu DOM thô; toàn bộ phân tích và tín hiệu được tạo ở phía ứng dụng.

## market_book_add / market_book_get / market_book_release — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa **toàn bộ vòng đời làm việc với Độ sâu thị trường (DOM)**:

1. đăng ký theo dõi DOM của mã giao dịch
2. định kỳ lấy trạng thái sổ lệnh hiện tại
3. hiển thị các mức trong sổ lệnh
4. đóng đăng ký đúng cách

Ở đây, DOM được dùng làm **trạng thái thị trường trực tiếp** thay đổi theo thời gian; các phương thức cấp thấp cung cấp dữ liệu và điều khiển thao tác.

---

## Các phương thức được dùng

Ví dụ này sử dụng ba phương thức cấp thấp:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

Vai trò của từng phương thức:

* `market_book_add` — mở DOM và đăng ký theo dõi
* `market_book_get` — trả về bản chụp nhanh sổ lệnh hiện tại
* `market_book_release` — đóng DOM và giải phóng tài nguyên

---

## 🧩 Ví dụ mã — Đăng ký và theo dõi DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Đăng ký và theo dõi DOM trong khoảng thời gian chỉ định"""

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
        # 1. Đăng ký theo dõi DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Không thể đăng ký theo dõi DOM của {symbol}")
            return

        print(f"[SUBSCRIBED] Đang theo dõi DOM của {symbol} trong {duration} giây\n")

        start_time = asyncio.get_event_loop().time()

        # 2. Định kỳ đọc bản chụp nhanh DOM
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # xóa màn hình

            print(f"=== Độ sâu thị trường của {symbol} ===")
            print(f"Tổng số mức: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Loại':<10} {'Giá':<15} {'Khối lượng':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. Hủy đăng ký theo dõi DOM
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Đã dừng theo dõi DOM của {symbol}")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Đăng ký theo dõi DOM

```python
result = await account.market_book_add(symbol)
```

Ở bước này:

* terminal mở sổ lệnh của mã giao dịch
* máy chủ bắt đầu duy trì trạng thái DOM
* phương thức trả về flag cho biết thao tác có thành công hay không

Thiếu bước này thì `market_book_get` sẽ không hoạt động.

---

### 2️⃣ Vòng lặp theo dõi

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

Vòng lặp này:

* chạy trong khoảng thời gian đã chỉ định
* thường xuyên truy vấn trạng thái DOM hiện tại
* không lưu lịch sử mà chỉ giữ bản chụp nhanh hiện tại

---

### 3️⃣ Lấy trạng thái sổ lệnh hiện tại

```python
dom_data = await account.market_book_get(symbol)
```

Phương thức trả về:

* danh sách các mức trong sổ lệnh
* mỗi mức chứa giá, khối lượng và loại lệnh

Đây là **bản chụp nhanh trạng thái thị trường tại thời điểm hiện tại**.

---

### 4️⃣ Hiển thị các mức

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

Mã ứng dụng:

* chọn số mức cần hiển thị
* diễn giải loại lệnh (BUY / SELL)
* định dạng nội dung hiển thị

API không tham gia vào việc trình bày dữ liệu.

---

### 5️⃣ Đóng đăng ký theo dõi

```python
await account.market_book_release(symbol)
```

Lưu ý:

* phải chủ động đóng DOM
* thao tác này giải phóng tài nguyên trên máy chủ và terminal
* nếu không đóng, đăng ký theo dõi sẽ tiếp tục hoạt động

---

## Vai trò của các phương thức cấp thấp

Phân định rõ trách nhiệm:

**`market_book_add`**:

* mở DOM
* đăng ký theo dõi

**`market_book_get`**:

* trả về bản chụp nhanh sổ lệnh hiện tại
* không stream dữ liệu

**`market_book_release`**:

* đóng DOM
* giải phóng tài nguyên

**User code**:

* xác định tần suất polling
* định dạng dữ liệu
* quyết định thời gian theo dõi thị trường

---

## Tóm tắt

Ví dụ này minh họa quy trình DOM tiêu chuẩn:

> **đăng ký nhận dữ liệu → lấy trạng thái định kỳ → xử lý → hủy đăng ký đúng cách**

Các phương thức cấp thấp điều khiển việc truy cập DOM; toàn bộ logic theo dõi và sử dụng dữ liệu do ứng dụng đảm nhiệm.

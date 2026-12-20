# Đăng ký nhận dữ liệu độ sâu thị trường (DOM)

> **Yêu cầu:** đăng ký nhận cập nhật độ sâu thị trường (sổ lệnh) của một mã giao dịch.

**Thông tin API:**

* **API Python:** `MT5Account.market_book_add(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.MarketInfo`
* **Định nghĩa proto:** `MarketBookAdd` (được định nghĩa trong `mt5-term-api-market-info.proto`)
* **Enum trong phương thức này:** không có enum (kết quả boolean đơn giản)

### RPC

* **Dịch vụ:** `mt5_term_api.MarketInfo`
* **phương thức:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **Client cấp thấp (được tạo tự động):** `MarketInfoStub.MarketBookAdd(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_add(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookAddData:
        """
        Mở Depth of Market (DOM) của symbol và đăng ký nhận cập nhật.

        Trả về:
            MarketBookAddData: Kết quả đăng ký.
        """
```

**Request message:**

```protobuf
MarketBookAddRequest {
  string symbol = 1;  // Tên symbol
}
```

---

## 🔽 Đầu vào

| Tham số              | Kiểu                           | Mô tả                                         |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Tên mã giao dịch (ví dụ: "EURUSD")                  |
| `deadline`           | `Optional[datetime]`           | Thời hạn thao tác (không bắt buộc)             |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event dùng để hủy request (không bắt buộc)    |

---

## ⬆️ Đầu ra

Trả về đối tượng `MarketBookAddData`.

**Các trường của MarketBookAddData:**

| Trường                 | Kiểu   | Mô tả                                  |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | True nếu đăng ký thành công            |

---

## 💬 Tóm tắt

* **Đây là gì.** Đăng ký nhận dữ liệu thị trường Level 2 (sổ lệnh) của một mã giao dịch.
* **Dùng để làm gì.** Cần gọi phương thức này trước khi dùng `market_book_get` để lấy dữ liệu DOM.
* **Chỉ đăng ký một lần.** Gọi một lần cho mỗi mã giao dịch, sau đó dùng `market_book_get` để lấy dữ liệu.

---

## 🎯 Mục đích

Dùng phương thức này để:

* Đăng ký nhận cập nhật độ sâu thị trường (DOM)
* Bật quyền truy cập dữ liệu Level 2 của mã giao dịch
* Chuẩn bị dữ liệu để phân tích sổ lệnh
* Theo dõi các mức thanh khoản bid/ask
* Phân tích cấu trúc vi mô của thị trường

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng kèm ví dụ, hãy tham khảo:
**[market_book_add - Cách hoạt động](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 Ghi chú và mẹo

* **Tự động kết nối lại:** Các phương thức của `MT5Account` có cơ chế bảo vệ trước lỗi gRPC tạm thời và tự kết nối lại thông qua `execute_with_reconnect`.
* **Cần đăng ký trước:** Phải gọi phương thức này trước `market_book_get`.
* **Cần chọn mã giao dịch:** Đảm bảo mã giao dịch có trong Market Watch trước khi đăng ký.
* **Hỗ trợ từ nhà môi giới:** Không phải nhà môi giới nào cũng cung cấp dữ liệu DOM.
* **Dọn dẹp tài nguyên:** Gọi `market_book_release` khi dùng xong để hủy đăng ký.
* **Một lần đăng ký:** Chỉ cần đăng ký một lần cho mỗi mã giao dịch.
* **Kiểm tra kết quả:** Luôn xác nhận `opened_successfully == True`.

---

## 🔗 Ví dụ sử dụng

### 1) Đăng ký DOM cho EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_dom():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourNhà môi giới-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Đăng ký nhận DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Đã đăng ký nhận DOM của EURUSD")
        else:
            print(f"[FAILED] Không thể đăng ký nhận DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) Đăng ký và xác minh

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_and_verify():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourNhà môi giới-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # Trước tiên, đảm bảo mã giao dịch đã được chọn trong Market Watch
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] Đã chọn mã giao dịch {symbol} trong Market Watch")

        # Sau đó đăng ký nhận DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] Đã đăng ký nhận DOM của {symbol} thành công")

            # Xác minh bằng cách lấy dữ liệu DOM
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM có {len(dom_data.mql_book_infos)} mức giá")
        else:
            print(f"[2] Không thể đăng ký nhận DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) Đăng ký nhiều mã giao dịch

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_multiple():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourNhà môi giới-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        for symbol in symbols:
            result = await account.market_book_add(symbol)

            if result.opened_successfully:
                print(f"[OK] {symbol} - đã đăng ký DOM")
            else:
                print(f"[FAIL] {symbol} - không thể đăng ký")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) Đăng ký và xử lý lỗi

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def subscribe_with_error_handling():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourNhà môi giới-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"

    try:
        # Đăng ký nhận DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] Đã đăng ký nhận DOM của {symbol}")
            return True
        else:
            print(f"[WARNING] Kết quả đăng ký trả về false")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] Lỗi không mong đợi: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) Kiểm tra nhà môi giới có hỗ trợ DOM hay không

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def check_dom_support():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourNhà môi giới-Demo",
        base_chart_symbol="EURUSD"
    )

    test_symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

    try:
        print("Kiểm tra hỗ trợ DOM cho các mã giao dịch:\n")
        print(f"{'Mã giao dịch':<12} {'Hỗ trợ DOM':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # Thử lấy dữ liệu DOM
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'CÓ ('+str(len(dom_data.mql_book_infos))+' mức)':<15}")
                    else:
                        print(f"{symbol:<10} {'KHÔNG CÓ DỮ LIỆU':<15}")

                    # Dọn dẹp
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'KHÔNG HỖ TRỢ':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'LỖI':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) Đăng ký và theo dõi DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Đăng ký và theo dõi DOM trong khoảng thời gian đã chỉ định"""
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourNhà môi giới-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Đăng ký nhận DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Không thể đăng ký nhận DOM của {symbol}")
            return

        print(f"[SUBSCRIBED] Đang theo dõi DOM của {symbol} trong {duration} giây\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # Lấy trạng thái DOM hiện tại
            dom_data = await account.market_book_get(symbol)

            # Xóa màn hình
            print("\033[2J\033[H")

            print(f"=== Độ sâu thị trường của {symbol} ===")
            print(f"Tổng số mức giá: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Loại':<10} {'Giá':<15} {'Khối lượng':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # Hiển thị 10 mức đầu tiên
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # Cập nhật mỗi giây

        # Hủy đăng ký sau khi dùng xong
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Đã dừng theo dõi DOM của {symbol}")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 Xem thêm

* [MarketBookGet](./market_book_get.md) - Lấy dữ liệu DOM hiện tại
* [MarketBookRelease](./market_book_release.md) - Hủy đăng ký DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Thêm mã giao dịch vào Market Watch

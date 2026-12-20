# Hủy đăng ký dữ liệu độ sâu thị trường

> **Yêu cầu:** hủy đăng ký nhận cập nhật Depth of Market (sổ lệnh) của một mã giao dịch.

**Thông tin API:**

* **API Python:** `MT5Account.market_book_release(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.MarketInfo`
* **Định nghĩa proto:** `MarketBookRelease` (được định nghĩa trong `mt5-term-api-market-info.proto`)
* **Enum trong phương thức này:** không có enum (kết quả boolean đơn giản)

### RPC

* **Dịch vụ:** `mt5_term_api.MarketInfo`
* **phương thức:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **Client cấp thấp (được tạo tự động):** `MarketInfoStub.MarketBookRelease(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_release(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookReleaseData:
        """
        Đóng Depth of Market (DOM) của một symbol và hủy đăng ký nhận cập nhật.

        Trả về:
            MarketBookReleaseData: Kết quả hủy đăng ký.
        """
```

**Request message:**

```protobuf
MarketBookReleaseRequest {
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

Trả về đối tượng `MarketBookReleaseData`.

**Các trường của MarketBookReleaseData:**

| Trường                 | Kiểu   | Mô tả                                  |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | True nếu hủy đăng ký thành công        |

---

## 💬 Tóm tắt

* **Đây là gì.** Hủy đăng ký nhận dữ liệu thị trường Level 2 (sổ lệnh) của một mã giao dịch.
* **Dùng để làm gì.** Dọn dẹp tài nguyên và ngừng nhận cập nhật DOM khi không còn cần thiết.
* **Cách làm nên dùng.** Luôn gọi phương thức này khi đã theo dõi DOM xong để giải phóng tài nguyên.

---

## 🎯 Mục đích

Dùng phương thức này để:

* Hủy đăng ký nhận cập nhật DOM
* Giải phóng tài nguyên hệ thống
* Dọn dẹp sau khi phân tích DOM
* Dừng theo dõi độ sâu thị trường
* Quản lý vòng đời đăng ký
* Giảm mức sử dụng băng thông

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng kèm ví dụ, hãy tham khảo:
**[MarketBookRelease - Cách hoạt động](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 Ghi chú và mẹo

* **Tự động kết nối lại:** Các phương thức của `MT5Account` có cơ chế bảo vệ trước lỗi gRPC tạm thời và tự kết nối lại thông qua `execute_with_reconnect`.
* **Dọn dẹp tài nguyên:** Luôn gọi phương thức này khi đã theo dõi DOM xong.
* **Không lỗi nếu chưa đăng ký:** Có thể gọi an toàn ngay cả khi hiện chưa đăng ký.
* **Theo từng mã giao dịch:** Phải hủy riêng từng mã giao dịch.
* **Đi đôi với add:** Mỗi lần gọi `market_book_add` cần có một lần gọi `market_book_release` tương ứng.
* **Dọn dẹp phiên:** Đăng ký vẫn còn hiệu lực cho đến khi được hủy rõ ràng hoặc phiên kết thúc.
* **Kiểm tra kết quả:** Luôn xác nhận `closed_successfully == True`.

---

## 🔗 Ví dụ sử dụng

### 1) Hủy đăng ký cơ bản

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def unsubscribe_dom():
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

        # Đăng ký nhận DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] Đã đăng ký DOM của {symbol}")

        # Thực hiện phân tích...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] Có {len(dom_data.mql_book_infos)} mức DOM")

        # Hủy đăng ký sau khi dùng xong
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] Đã giải phóng DOM của {symbol}")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) Mẫu context manager

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager tự động dọn dẹp đăng ký DOM"""
    try:
        # Đăng ký
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Không thể đăng ký nhận DOM của {symbol}")

        print(f"[SUBSCRIBED] Đã đăng ký DOM của {symbol}")
        yield
    finally:
        # Luôn giải phóng khi thoát
        await account.market_book_release(symbol)
        print(f"[RELEASED] Đã giải phóng DOM của {symbol}")

async def main():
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
        async with dom_subscription(account, "EURUSD"):
            # DOM đang hoạt động tại đây
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} mức DOM")
        # DOM được tự động giải phóng tại đây

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) Hủy đăng ký nhiều mã giao dịch

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def release_multiple_symbols():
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
        # Đăng ký nhiều mã giao dịch
        print("[SUBSCRIBING] Đang đăng ký nhiều mã giao dịch...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] Đã đăng ký {symbol}")

        # Thực hiện phân tích...
        await asyncio.sleep(5)

        # Hủy đăng ký tất cả mã giao dịch
        print("\n[RELEASING] Đang hủy tất cả đăng ký...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] Đã giải phóng {symbol}")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) Xử lý lỗi và dọn dẹp

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def safe_dom_usage():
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
    subscribed = False

    try:
        # Đăng ký
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Không thể đăng ký {symbol}")
            return

        subscribed = True
        print(f"[SUBSCRIBED] Đã đăng ký DOM của {symbol}")

        # Thực hiện phân tích
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] Có {len(dom_data.mql_book_infos)} mức")

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")

    except Exception as e:
        print(f"[ERROR] Lỗi không mong đợi: {e}")

    finally:
        # Luôn dọn dẹp nếu đã đăng ký
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] Đã giải phóng DOM của {symbol} thành công")
                else:
                    print(f"[WARNING] Không thể giải phóng DOM của {symbol}")
            except Exception as e:
                print(f"[CLEANUP ERROR] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) Class quản lý đăng ký

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """Đăng ký nhận DOM và theo dõi đăng ký"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] {symbol} (Tổng số: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Không thể đăng ký {symbol}")
            return False

    async def unsubscribe(self, symbol: str):
        """Hủy đăng ký DOM"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol} không nằm trong các đăng ký đang hoạt động")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol} (Còn lại: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Không thể hủy đăng ký {symbol}")
            return False

    async def release_all(self):
        """Giải phóng tất cả đăng ký đang hoạt động"""
        print(f"[RELEASING] Đang giải phóng {len(self.active_subscriptions)} đăng ký...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] Đã giải phóng tất cả đăng ký")

    def list_active(self):
        """Liệt kê tất cả đăng ký đang hoạt động"""
        return list(self.active_subscriptions)

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourNhà môi giới-Demo",
        base_chart_symbol="EURUSD"
    )

    manager = DOMSubscriptionManager(account)

    try:
        # Đăng ký nhiều mã giao dịch
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] Các đăng ký: {manager.list_active()}")

        # Thực hiện phân tích...
        await asyncio.sleep(5)

        # Hủy đăng ký mã giao dịch cụ thể
        await manager.unsubscribe("GBPUSD")

        # Giải phóng tất cả đăng ký còn lại
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) Hàm trợ giúp lấy ảnh chụp DOM tạm thời

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Hàm trợ giúp lấy nhanh ảnh chụp DOM và tự động dọn dẹp.
    Đăng ký -> Lấy dữ liệu -> Giải phóng
    """
    try:
        # Đăng ký
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Không thể đăng ký {symbol}")
            return None

        # Lấy dữ liệu DOM
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # Luôn giải phóng
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] Lỗi khi dọn dẹp: {e}")

async def main():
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
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        for symbol in symbols:
            print(f"\n[SNAPSHOT] Đang lấy DOM của {symbol}...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  Số mức: {len(dom_data.mql_book_infos)}")
                print(f"  Khối lượng BUY: {buy_volume:.2f} lot")
                print(f"  Khối lượng SELL: {sell_volume:.2f} lot")

            await asyncio.sleep(1)  # Tạm dừng ngắn giữa các lần chụp

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Xem thêm

* [MarketBookAdd](./market_book_add.md) - Đăng ký nhận cập nhật DOM
* [MarketBookGet](./market_book_get.md) - Lấy dữ liệu DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Quản lý mã giao dịch trong Market Watch

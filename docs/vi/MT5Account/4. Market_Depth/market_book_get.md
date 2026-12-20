# Lấy dữ liệu độ sâu thị trường

> **Yêu cầu:** lấy dữ liệu Depth of Market (sổ lệnh) hiện tại của mã giao dịch đã đăng ký.

**Thông tin API:**

* **API Python:** `MT5Account.market_book_get(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.MarketInfo`
* **Định nghĩa proto:** `MarketBookGet` (được định nghĩa trong `mt5-term-api-market-info.proto`)
* **Enum trong phương thức này:** 1 enum với 4 hằng số (1 đầu ra)

### RPC

* **Dịch vụ:** `mt5_term_api.MarketInfo`
* **phương thức:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **Client cấp thấp (được tạo tự động):** `MarketInfoStub.MarketBookGet(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_get(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookGetData:
        """
        Lấy dữ liệu Depth of Market (DOM) hiện tại của một symbol.

        Trả về:
            MarketBookGetData: Danh sách các mục trong sổ lệnh DOM của symbol.
        """
```

**Request message:**

```protobuf
MarketBookGetRequest {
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

Trả về đối tượng `MarketBookGetData`.

**Các trường của MarketBookGetData:**

| Trường                 | Kiểu                     | Mô tả                                  |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | Danh sách các mục trong sổ lệnh       |

**Các trường của MrpcMqlBookInfo:**

| Trường                 | Kiểu      | Mô tả                                  |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | Loại lệnh (enum)                     |
| `price`                | `double`  | Mức giá                              |
| `volume`               | `int64`   | Khối lượng tính bằng lot (kiểu cũ)   |
| `volume_real`          | `double`  | Khối lượng thực tính bằng lot        |

---

## 🧱 Enum liên quan (trong proto)

### `BookType`

Được dùng trong `MrpcMqlBookInfo` để biểu thị loại mục trong sổ lệnh.

| Tên hằng số             | Giá trị | Mô tả                                |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | Lệnh SELL                            |
| `BOOK_TYPE_BUY`         | 1     | Lệnh BUY                             |
| `BOOK_TYPE_SELL_MARKET` | 2     | Lệnh SELL theo giá thị trường        |
| `BOOK_TYPE_BUY_MARKET`  | 3     | Lệnh BUY theo giá thị trường         |

**Cách dùng:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# Truy cập các giá trị enum
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 Tóm tắt

* **Đây là gì.** Lấy dữ liệu thị trường Level 2 (sổ lệnh) hiện tại của một mã giao dịch.
* **Dùng để làm gì.** Phân tích độ sâu thị trường, thanh khoản bid/ask và luồng lệnh.
* **Cần đăng ký trước.** Phải gọi `market_book_add` trước.

---

## 🎯 Mục đích

Dùng phương thức này để:

* Lấy ảnh chụp DOM hiện tại
* Phân tích các mức thanh khoản bid/ask
* Theo dõi độ sâu sổ lệnh
* Xác định vùng hỗ trợ/kháng cự
* Tính khối lượng tại từng mức giá
* Phát hiện lệnh lớn (lệnh iceberg)
* Phân tích cấu trúc vi mô của thị trường

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng kèm ví dụ, hãy tham khảo:
**[MarketBookGet - Cách hoạt động](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 Ghi chú và mẹo

* **Tự động kết nối lại:** Các phương thức của `MT5Account` có cơ chế bảo vệ trước lỗi gRPC tạm thời và tự kết nối lại thông qua `execute_with_reconnect`.
* **Cần đăng ký trước:** Phải gọi `market_book_add` trước phương thức này.
* **Dữ liệu rỗng:** Trả về danh sách rỗng nếu không có dữ liệu DOM.
* **Hỗ trợ từ nhà môi giới:** Không phải nhà môi giới nào cũng cung cấp dữ liệu DOM.
* **Ảnh chụp thời gian thực:** Trả về trạng thái tại thời điểm request.
* **Trường khối lượng:** Dùng `volume_real` (double) thay cho `volume` (int64).
* **Các mức giá:** Được sắp xếp theo giá (bid/ask tốt nhất trước).

---

## 🔗 Ví dụ sử dụng

### 1) Lấy dữ liệu DOM hiện tại

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom():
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
        # Trước tiên, đăng ký nhận DOM
        await account.market_book_add("EURUSD")

        # Lấy dữ liệu DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] Độ sâu thị trường EURUSD:")
        print(f"Tổng số mức giá: {len(dom_data.mql_book_infos)}\n")

        print(f"{'Loại':<10} {'Giá':<15} {'Khối lượng':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # Hiển thị 10 mức đầu tiên
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) Phân tích spread bid/ask

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def analyze_spread():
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

        # Đăng ký nhận và lấy DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        if not dom_data.mql_book_infos:
            print(f"[WARNING] Không có dữ liệu DOM cho {symbol}")
            return

        # Tách riêng lệnh BUY và SELL
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD ANALYSIS] {symbol}")
            print(f"  Bid tốt nhất: {best_bid.price:.5f} (Khối lượng: {best_bid.volume_real:.2f})")
            print(f"  Ask tốt nhất: {best_ask.price:.5f} (Khối lượng: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pip)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) Tính tổng thanh khoản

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
        server_name="YourNhà môi giới-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Tính tổng khối lượng ở mỗi phía
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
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

### 4) Tìm các mức hỗ trợ/kháng cự

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def find_key_levels():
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

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Tìm 5 mức có khối lượng lớn nhất
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[KEY LEVELS] {symbol} - Các mức khối lượng cao nhất:\n")
        print(f"{'Hạng':<6} {'Loại':<10} {'Giá':<15} {'Khối lượng':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] Các cụm khối lượng lớn có thể đóng vai trò hỗ trợ/kháng cự")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) Theo dõi mất cân bằng DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """Theo dõi mất cân bằng DOM trong khoảng thời gian đã chỉ định"""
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

        await account.market_book_add(symbol)
        print(f"[MONITORING] Đang theo dõi mất cân bằng DOM của {symbol} trong {duration} giây\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # Tính mức mất cân bằng
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # Xóa màn hình
                print("\033[2J\033[H")

                print(f"=== Mất cân bằng DOM của {symbol} ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lot")
                print(f"SELL: {sell_volume:>8.2f} lot")
                print(f"\nMức mất cân bằng: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] Áp lực BUY mạnh")
                elif imbalance < -20:
                    print("\n[SIGNAL] Áp lực SELL mạnh")
                else:
                    print("\n[SIGNAL] Thị trường cân bằng")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] Đã kết thúc theo dõi")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) Phân tích khối lượng theo mức giá (Volume at Price, VAP)

```python
import asyncio
from MetaRpcMT5 import MT5Account
from collections import defaultdict

async def volume_at_price():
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

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Gom khối lượng theo khoảng giá (ví dụ: mỗi khoảng 5 pip)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # Làm tròn giá về khoảng gần nhất
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # Sắp xếp theo giá
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[khối lượng AT PRICE] {symbol} (các khoảng {pip_range} pip)\n")
        print(f"{'Khoảng giá':<20} {'Khối lượng':<15} {'Biểu đồ':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # Hiển thị 15 khoảng lớn nhất
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lot  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 Xem thêm

* [MarketBookAdd](./market_book_add.md) - Đăng ký nhận cập nhật DOM
* [MarketBookRelease](./market_book_release.md) - Hủy đăng ký DOM
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Lấy giá tick hiện tại

# MT5Account - Tổng quan về độ sâu thị trường

> Đăng ký nhận, truy xuất và quản lý dữ liệu độ sâu thị trường (DOM): theo dõi sổ lệnh, phân tích thanh khoản và các mức Bid/Ask.

## 📁 Trong nhóm này có gì

### Thao tác với DOM

* **[market_book_add](./market_book_add.md)** - đăng ký nhận cập nhật DOM của một mã giao dịch.
* **[market_book_get](./market_book_get.md)** - lấy dữ liệu DOM hiện tại.
* **[market_book_release](./market_book_release.md)** - hủy đăng ký nhận cập nhật DOM.

---

## 📚 Hướng dẫn từng bước

**Lưu ý:** Tất cả thao tác DOM đều là phương thức async. Xem trang của từng phương thức để biết ví dụ chi tiết.

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - Ví dụ đăng ký
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - Các cách phân tích DOM
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - Ví dụ giải phóng tài nguyên

---

## 🧭 Giải thích đơn giản

* **market_book_add** -> **đăng ký nhận** dữ liệu thị trường Level 2 (sổ lệnh).
* **market_book_get** -> **lấy** bản chụp dữ liệu DOM hiện tại cùng các mức Bid/Ask.
* **market_book_release** -> **hủy đăng ký** và giải phóng tài nguyên sau khi dùng xong.

> Quy tắc chung: **đăng ký một lần** bằng `market_book_add`, **truy vấn lặp lại** bằng `market_book_get`, rồi **dọn dẹp** bằng `market_book_release`.

---

## Chọn nhanh

| Nhu cầu                                          | Dùng                  | Giá trị trả về              | Tham số chính                       |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| Đăng ký nhận cập nhật DOM                        | `market_book_add`     | MarketBookAddData          | mã giao dịch                              |
| Lấy ảnh chụp sổ lệnh hiện tại                    | `market_book_get`     | MarketBookGetData          | mã giao dịch                              |
| Hủy đăng ký DOM                                  | `market_book_release` | MarketBookReleaseData      | mã giao dịch                              |
| Phân tích thanh khoản bid/ask                    | `market_book_get`     | MarketBookGetData          | mã giao dịch                              |
| Theo dõi luồng lệnh                              | `market_book_get`     | MarketBookGetData          | mã giao dịch (trong vòng lặp)             |
| Tìm các mức hỗ trợ/kháng cự                      | `market_book_get`     | MarketBookGetData          | mã giao dịch                              |

---

## ℹ️ Lưu ý và liên kết liên quan

* **Hỗ trợ từ nhà môi giới:** Không phải nhà môi giới nào cũng cung cấp dữ liệu DOM; hãy kiểm tra với nhà môi giới của bạn.
* **Cần đăng ký trước:** Phải gọi `market_book_add` trước khi gọi `market_book_get`.
* **Cần chọn mã giao dịch:** Đảm bảo mã giao dịch có trong Market Watch trước khi đăng ký.
* **Luôn giải phóng:** Gọi `market_book_release` khi dùng xong để giải phóng tài nguyên.
* **Dữ liệu rỗng:** Trả về danh sách rỗng nếu không có dữ liệu DOM hoặc chưa đăng ký.
* **phương thức async:** Tất cả thao tác DOM đều async; hãy dùng `await`.
* **Tự động kết nối lại:** Các phương thức có cơ chế kết nối lại tích hợp thông qua `execute_with_reconnect`.
* **Theo từng mã giao dịch:** Đăng ký/hủy đăng ký riêng cho từng mã giao dịch.
* **Enum kiểu dữ liệu:** Trong `MrpcMqlBookInfo`, type 0 và 2 là lệnh SELL, type 1 và 3 là lệnh BUY.
* **Trường khối lượng:** Dùng `volume_real` (double) thay cho `volume` (int64).
* **Dữ liệu thời gian thực:** DOM được cập nhật liên tục; gọi `market_book_get` lặp lại để theo dõi.

---

## 🟢 Ví dụ ngắn

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Đăng ký nhận DOM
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
        # Đăng ký nhận DOM của EURUSD
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Đã đăng ký nhận DOM của EURUSD")
        else:
            print(f"[FAILED] Không thể đăng ký")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# Lấy dữ liệu DOM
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
        # Đăng ký trước
        await account.market_book_add("EURUSD")

        # Lấy ảnh chụp DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD có {len(dom_data.mql_book_infos)} mức giá")

        for entry in dom_data.mql_book_infos[:5]:  # Hiển thị 5 mức đầu tiên
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} Khối lượng: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# Hủy đăng ký DOM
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
        # Đăng ký
        await account.market_book_add("EURUSD")

        # Thực hiện phân tích...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYSIS] Có {len(dom_data.mql_book_infos)} mức giá")

        # Hủy đăng ký sau khi dùng xong
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCESS] Đã giải phóng DOM")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# Quy trình DOM hoàn chỉnh
async def dom_workflow():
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
        # 1. Đăng ký nhận DOM
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Không thể đăng ký nhận DOM của {symbol}")
            return

        print(f"[1] Đã đăng ký nhận DOM của {symbol}")

        # 2. Theo dõi DOM trong 10 giây
        print(f"[2] Đang theo dõi DOM...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # Tính thanh khoản
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] Số mức: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. Hủy đăng ký
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] Đã giải phóng DOM thành công")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# Phân tích spread Bid/Ask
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

        # Đăng ký và lấy DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Tách riêng lệnh mua và lệnh bán
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  Bid tốt nhất: {best_bid.price:.5f}")
            print(f"  Ask tốt nhất: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pip")

        # Dọn dẹp
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# Theo dõi nhiều mã giao dịch
async def monitor_multiple_symbols():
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
        # Đăng ký tất cả mã giao dịch
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[SUBSCRIBED] {symbol}")

        # Theo dõi tất cả mã giao dịch
        print("\n[MONITORING] DOM của tất cả mã giao dịch:")

        for _ in range(5):  # Theo dõi qua 5 lượt
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} Số mức: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # Hủy đăng ký tất cả mã giao dịch
        print("\n[RELEASING] Đang hủy tất cả đăng ký...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# Context manager để tự động dọn dẹp
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager tự động dọn dẹp đăng ký DOM"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Không thể đăng ký nhận DOM của {symbol}")
        yield
    finally:
        await account.market_book_release(symbol)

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
        # DOM sẽ tự động được giải phóng khi thoát
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] Có {len(dom_data.mql_book_infos)} mức giá")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# Tìm các mức thanh khoản quan trọng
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
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[KEY LEVELS] {symbol} - 5 mức có khối lượng lớn nhất:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lot")

        # Dọn dẹp
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 Xem thêm

* **mã giao dịch:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - thêm mã giao dịch vào Market Watch trước khi đăng ký
* **Giá:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - lấy giá tick hiện tại
* **Streaming:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - stream tick theo thời gian thực

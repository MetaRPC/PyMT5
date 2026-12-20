# Tính ký quỹ cần thiết

> **Yêu cầu:** tính ký quỹ cần thiết cho một giao dịch dự kiến.

**Thông tin API:**

* **API Python:** `MT5Account.order_calc_margin(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.TradeFunctions`
* **Định nghĩa proto:** `OrderCalcMargin` (được định nghĩa trong `mt5-term-api-trade-functions.proto`)
* **Enum trong phương thức này:** 1 enum với 9 hằng số (1 đầu vào)

### RPC

* **Dịch vụ:** `mt5_term_api.TradeFunctions`
* **phương thức:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **Client cấp thấp (được tạo tự động):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 Tóm tắt

* **Đây là gì.** Tính ký quỹ cần thiết cho giao dịch mà không thực hiện lệnh.
* **Dùng để làm gì.** Lập kế hoạch khối lượng vị thế và quản lý rủi ro.
* **Đồng tiền tài khoản.** Ký quỹ được trả theo đồng tiền của tài khoản (USD, EUR, v.v.).

---

## 🎯 Mục đích

Dùng phương thức này để:

* Tính ký quỹ cần thiết trước khi giao dịch
* Xác định khối lượng vị thế tối đa theo ký quỹ khả dụng
* Lập kế hoạch mở nhiều vị thế
* Tính toán để quản lý rủi ro
* Phân tích ký quỹ của danh mục
* So sánh yêu cầu ký quỹ giữa các mã giao dịch

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng kèm ví dụ, hãy tham khảo:
**[OrderCalcMargin - Cách hoạt động](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_margin(
        self,
        request: trade_pb2.OrderCalcMarginRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcMarginData:
        """
        Tính margin cần thiết cho một giao dịch dự kiến.

        Trả về:
            OrderCalcMarginData: Margin cần thiết theo đồng tiền tài khoản.
        """
```

**Request message:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Tên symbol
  ENUM_ORDER_TYPE_TF order_type = 2;  // Loại lệnh
  double volume = 3;            // Khối lượng giao dịch tính bằng lot
  double open_price = 4;        // Giá mở lệnh
}
```

---

## 🔽 Đầu vào

| Tham số              | Kiểu                           | Mô tả                                         |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | Request tính ký quỹ                           |
| `deadline`           | `Optional[datetime]`           | Thời hạn thao tác (không bắt buộc)             |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event dùng để hủy request (không bắt buộc)    |

**Các trường của OrderCalcMarginRequest:**

| Trường       | Kiểu                    | Mô tả                                  |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | Tên mã giao dịch (ví dụ: "EURUSD")         |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | Loại lệnh (enum)                     |
| `volume`     | `double`                | Khối lượng giao dịch tính bằng lot    |
| `open_price` | `double`                | Giá mở lệnh                         |

---

## ⬆️ Đầu ra

Trả về đối tượng `OrderCalcMarginData` chứa kết quả tính ký quỹ.

**Các trường của OrderCalcMarginData:**

| Trường   | Kiểu     | Mô tả                                  |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | ký quỹ cần thiết theo đồng tiền tài khoản |

---

## 🧱 Enum liên quan (trong proto)

### `ENUM_ORDER_TYPE_TF`

Được dùng trong `OrderCalcMarginRequest` để chỉ định loại lệnh khi tính ký quỹ.

| Tên hằng số                   | Giá trị | Mô tả                                |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | Lệnh BUY thị trường                  |
| `ORDER_TYPE_TF_SELL`          | 1     | Lệnh SELL thị trường                 |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | Lệnh chờ Buy Limit                   |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | Lệnh chờ Sell Limit                  |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | Lệnh chờ Buy Stop                    |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | Lệnh chờ Sell Stop                   |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | Lệnh chờ Buy Stop Limit              |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | Lệnh chờ Sell Stop Limit             |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | Đóng vị thế bằng vị thế đối ứng       |

**Cách dùng:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Truy cập các giá trị enum
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 Ghi chú và mẹo

* **Tự động kết nối lại:** Các phương thức của `MT5Account` có cơ chế bảo vệ trước lỗi gRPC tạm thời và tự kết nối lại thông qua `execute_with_reconnect`.
* **Không thực hiện lệnh:** phương thức này chỉ tính ký quỹ, KHÔNG gửi lệnh.
* **Cùng cấu trúc request:** Dùng cấu trúc request giống `order_send`.
* **Ảnh hưởng của đòn bẩy:** Kết quả phụ thuộc vào đòn bẩy của mã giao dịch và cài đặt tài khoản.
* **Tính theo thời gian thực:** Dùng giá thị trường hiện tại để tính toán.
* **Khác với order_check:** phương thức này chỉ trả về ký quỹ; `order_check` xác thực toàn bộ lệnh.

---

## 🔗 Ví dụ sử dụng

### 1) Tính ký quỹ cho một giao dịch

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_margin():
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
        # Tính ký quỹ cho EURUSD khối lượng 0.10 lot
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] Kết quả tính ký quỹ:")
        print(f"  mã giao dịch: EURUSD")
        print(f"  Khối lượng: 0.10 lot")
        print(f"  Ký quỹ cần thiết: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) So sánh ký quỹ giữa các mã giao dịch

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.10

    try:
        print(f"Ký quỹ cần thiết cho khối lượng {volume} lot:\n")
        print(f"{'Mã giao dịch':<12} {'Margin':<15}")
        print("-" * 30)

        for symbol in symbols:
            # ký quỹ phụ thuộc vào giá thực và thông số mã giao dịch:
            # dùng giá báo hiện tại, không dùng giá cố định.
            tick = await account.symbol_info_tick(symbol)

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)
            print(f"{symbol:<10} ${result.margin:>12,.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_margin())
```

### 3) Tính khối lượng vị thế tối đa

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """Tính khối lượng vị thế tối đa dựa trên X% ký quỹ khả dụng"""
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
        # Lấy ký quỹ khả dụng
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"Tính khối lượng vị thế tối đa cho {symbol}:")
        print(f"  Ký quỹ khả dụng: ${summary.account_margin_free:,.2f}")
        print(f"  Sử dụng {margin_percent}% = ${available_margin:,.2f}\n")

        # ký quỹ phụ thuộc vào giá thực của mã giao dịch; dùng giá báo hiện tại.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # Tìm khối lượng tối đa bằng tìm kiếm nhị phân
        min_vol = 0.01
        max_vol = 100.0
        best_volume = 0.01

        while max_vol - min_vol > 0.01:
            test_volume = (min_vol + max_vol) / 2

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=test_volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            if result.margin <= available_margin:
                best_volume = test_volume
                min_vol = test_volume
            else:
                max_vol = test_volume

        print(f"[RESULT] Khối lượng vị thế tối đa: {best_volume:.2f} lot")

        # Xác minh phép tính cuối cùng
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  Ký quỹ cần thiết: ${final_result.margin:,.2f}")
        print(f"  Mức sử dụng ký quỹ: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) Tính ký quỹ cho danh mục

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def portfolio_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Danh mục dự kiến
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # Lấy trạng thái tài khoản hiện tại
        summary = await account.account_summary()

        print(f"Phân tích ký quỹ danh mục\n")
        print(f"Trạng thái hiện tại:")
        print(f"  Số dư: ${summary.account_balance:,.2f}")
        print(f"  Ký quỹ khả dụng: ${summary.account_margin_free:,.2f}\n")

        print(f"Các giao dịch dự kiến:")
        print(f"{'Mã giao dịch':<12} {'Khối lượng':<10} {'Margin':<15}")
        print("-" * 40)

        total_margin = 0.0

        for symbol, volume in trades:
            tick = await account.symbol_info_tick(symbol)
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)

            print(f"{symbol:<10} {volume:<10.2f} ${result.margin:>12,.2f}")
            total_margin += result.margin

        print("-" * 40)
        print(f"{'TỔNG':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # Kiểm tra danh mục có nằm trong ký quỹ khả dụng hay không
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] Danh mục nằm trong giới hạn ký quỹ!")
            print(f"  Mức sử dụng ký quỹ: {usage_percent:.1f}%")
            print(f"  Ký quỹ khả dụng còn lại: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] Không đủ ký quỹ!")
            print(f"  Cần thiết: ${total_margin:,.2f}")
            print(f"  Khả dụng: ${summary.account_margin_free:,.2f}")
            print(f"  Thiếu hụt: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) Xác định khối lượng theo mức sử dụng ký quỹ

> **Lưu ý:** ký quỹ cần thiết **không phải** khoản lỗ tối đa của giao dịch. Ví dụ này giới hạn **mức sử dụng ký quỹ** theo phần trăm số dư; để xác định khối lượng theo rủi ro thực tế (khoản lỗ tiềm năng đến SL), hãy dùng `order_calc_profit` với giá SL.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """Xác định khối lượng vị thế bằng cách giới hạn mức sử dụng ký quỹ ở X% số dư"""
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
        # Lấy số dư tài khoản
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # ký quỹ phụ thuộc vào giá thực của mã giao dịch; dùng giá báo hiện tại.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"Xác định khối lượng theo mức sử dụng ký quỹ cho {symbol}:")
        print(f"  Số dư tài khoản: ${summary.account_balance:,.2f}")
        print(f"  Mức sử dụng ký quỹ tối đa: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # Thử các khối lượng khác nhau
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'Khối lượng':<10} {'Margin':<15} {'% số dư':<15}")
        print("-" * 45)

        for volume in volumes:
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            margin_percent = (result.margin / summary.account_balance) * 100

            status = "[OK]" if margin_percent <= max_margin_percent else "[OVER]"

            print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")

    finally:
        await account.channel.close()

asyncio.run(margin_based_sizing("EURUSD", max_margin_percent=20.0))
```

### 6) Class trợ giúp tính ký quỹ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # Lưu cache các phép tính

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """Lấy ký quỹ và lưu cache kết quả"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # ký quỹ phụ thuộc vào giá thực của mã giao dịch; dùng giá báo hiện tại.
        tick = await self.account.symbol_info_tick(symbol)

        request = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=order_type,
            volume=volume,
            open_price=tick.ask
        )

        result = await self.account.order_calc_margin(request)

        self.cache[cache_key] = result.margin
        return result.margin

    async def get_leverage_ratio(self, symbol: str, volume: float = 1.0,
                                 contract_size: float = 100000):
        """Tính đòn bẩy thực tế của mã giao dịch.

        contract_size là kích thước hợp đồng của symbol (100000 chỉ áp dụng cho
        các cặp FX tiêu chuẩn); với công cụ khác, truyền kích thước hợp đồng thực tế.
        """
        # Giá hiện tại (symbol_info_tick trả về tick trực tiếp)
        tick = await self.account.symbol_info_tick(symbol)

        # Tính ký quỹ cho khối lượng đã cho
        margin = await self.get_margin(symbol, volume)

        # Giá trị hợp đồng = giá * contract_size * khối lượng
        contract_value = tick.ask * contract_size * volume

        leverage = contract_value / margin if margin > 0 else 0

        return leverage

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    calc = MarginCalculator(account)

    try:
        # Tính ký quỹ
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"Ký quỹ cho EURUSD khối lượng 0.10 lot: ${margin:,.2f}")

        # Tính đòn bẩy
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"Đòn bẩy thực tế: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Xem thêm

* [OrderCheck](./order_check.md) - Xác thực toàn bộ lệnh (bao gồm ký quỹ)
* [OrderCalcProfit](./order_calc_profit.md) - Tính lãi/lỗ tiềm năng
* [OrderSend](./order_send.md) - Thực hiện lệnh
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Lấy thông tin ký quỹ tài khoản

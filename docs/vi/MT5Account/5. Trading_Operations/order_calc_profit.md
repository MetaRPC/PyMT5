# Tính lãi/lỗ tiềm năng

> **Yêu cầu:** tính lãi hoặc lỗ tiềm năng cho một giao dịch dự kiến.

**Thông tin API:**

* **API Python:** `MT5Account.order_calc_profit(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.TradeFunctions`
* **Định nghĩa proto:** `OrderCalcProfit` (được định nghĩa trong `mt5-term-api-trade-functions.proto`)
* **Enum trong phương thức này:** 1 enum với 9 hằng số (1 đầu vào)

### RPC

* **Dịch vụ:** `mt5_term_api.TradeFunctions`
* **phương thức:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **Client cấp thấp (được tạo tự động):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 Tóm tắt

* **Đây là gì.** Tính lãi/lỗ tiềm năng của giao dịch mà không thực hiện lệnh.
* **Dùng để làm gì.** Lập kế hoạch giao dịch, tính tỷ lệ rủi ro/lợi nhuận và xác định khối lượng vị thế.
* **Đồng tiền tài khoản.** Kết quả lãi/lỗ được trả theo đồng tiền của tài khoản (USD, EUR, v.v.).

---

## 🎯 Mục đích

Dùng phương thức này để:

* Tính lãi/lỗ trước khi mở giao dịch
* Xác định tỷ lệ rủi ro/lợi nhuận
* Lập kế hoạch thoát lệnh
* So sánh khả năng sinh lời giữa các mã giao dịch
* Tính giá trị pip cho các khối lượng lot khác nhau
* Dự báo lãi/lỗ của danh mục

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng kèm ví dụ, hãy tham khảo:
**[OrderCalcProfit - Cách hoạt động](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_profit(
        self,
        request: trade_pb2.OrderCalcProfitRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcProfitData:
        """
        Tính lãi/lỗ tiềm năng cho một giao dịch dự kiến.

        Trả về:
            OrderCalcProfitData: Lãi/lỗ tiềm năng theo đồng tiền tài khoản.
        """
```

**Request message:**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // Loại lệnh
  string symbol = 2;                  // Tên symbol
  double volume = 3;                  // Khối lượng giao dịch tính bằng lot
  double open_price = 4;              // Giá vào lệnh
  double close_price = 5;             // Giá thoát lệnh
}
```

---

## 🔽 Đầu vào

| Tham số              | Kiểu                           | Mô tả                                         |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | Request tính lãi/lỗ                           |
| `deadline`           | `Optional[datetime]`           | Thời hạn thao tác (không bắt buộc)             |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event dùng để hủy request (không bắt buộc)    |

**Các trường của OrderCalcProfitRequest:**

| Trường        | Kiểu                 | Mô tả                                  |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | Loại lệnh (enum)                     |
| `symbol`      | `string`             | Tên mã giao dịch (ví dụ: "EURUSD")         |
| `volume`      | `double`             | Khối lượng giao dịch tính bằng lot    |
| `open_price`  | `double`             | Giá vào lệnh                         |
| `close_price` | `double`             | Giá thoát lệnh                       |

---

## ⬆️ Đầu ra

Trả về đối tượng `OrderCalcProfitData`.

**Các trường của OrderCalcProfitData:**

| Trường   | Kiểu     | Mô tả                                        |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | Lãi/lỗ theo đồng tiền tài khoản (số âm = lỗ) |

---

## 🧱 Enum liên quan (trong proto)

### `ENUM_ORDER_TYPE_TF`

Được dùng trong `OrderCalcProfitRequest` để chỉ định loại lệnh.

| Tên hằng số              | Giá trị | Mô tả                                |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | Lệnh BUY thị trường                  |
| `ORDER_TYPE_TF_SELL`        | 1     | Lệnh SELL thị trường                 |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | Lệnh chờ Buy Limit                   |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | Lệnh chờ Sell Limit                  |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | Lệnh chờ Buy Stop                    |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | Lệnh chờ Sell Stop                   |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | Lệnh chờ Buy Stop Limit              |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Lệnh chờ Sell Stop Limit             |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | Đóng vị thế bằng vị thế đối ứng       |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Truy cập các giá trị enum
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 Ghi chú và mẹo

* **Tự động kết nối lại:** Các phương thức của `MT5Account` có cơ chế bảo vệ trước lỗi gRPC tạm thời và tự kết nối lại thông qua `execute_with_reconnect`.
* **Mã trả về:** Kiểm tra `returned_code == 0` để xác nhận thành công (các phương thức xác thực dùng mã 0, không phải 10009).
* **Giá trị dương/âm:** Lãi dương nghĩa là có lời, lãi âm nghĩa là bị lỗ.
* **Đồng tiền tài khoản:** Kết quả luôn theo đồng tiền tài khoản (USD, EUR, v.v.).
* **Chưa tính spread:** Đây là lợi nhuận lý thuyết; lợi nhuận thực tế có thể khác do spread và hoa hồng.
* **Dùng để lập kế hoạch:** Hữu ích khi tính tỷ lệ rủi ro/lợi nhuận trước khi vào lệnh.
* **Giá trị pip:** Dùng để tính giá trị của 1 pip ứng với khối lượng lot của bạn.

---

## 🔗 Ví dụ sử dụng

### 1) Tính lợi nhuận cho lệnh BUY

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_buy_profit():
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
        # Tính lợi nhuận cho lệnh BUY EURUSD khối lượng 0.10 lot
        # Giá vào: 1.10000, giá thoát: 1.10100 (lãi 10 pip)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[PROFIT CALCULATION]")
        print(f"  Giá vào: 1.10000")
        print(f"  Giá thoát: 1.10100")
        print(f"  Khối lượng: 0.10 lot")
        print(f"  Lợi nhuận: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) Tính khoản lỗ cho lệnh SELL

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_sell_loss():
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
        # Tính khoản lỗ cho lệnh SELL EURUSD khối lượng 0.01 lot
        # Giá vào: 1.10000, giá thoát: 1.10050 (lỗ 5 pip)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # Giá đi ngược hướng lệnh
        )

        result = await account.order_calc_profit(request)

        print(f"[LOSS CALCULATION]")
        print(f"  Giá vào: 1.10000")
        print(f"  Giá thoát: 1.10050")
        print(f"  Khối lượng: 0.01 lot")
        print(f"  Khoản lỗ: ${result.profit:.2f}")  # Giá trị sẽ âm

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) Tính tỷ lệ rủi ro/lợi nhuận

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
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
        entry = 1.10000
        stop_loss = 1.09950  # SL cách 5 pip
        take_profit = 1.10100  # TP cách 10 pip

        # Tính khoản lỗ tiềm năng (khi chạm SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Tính lợi nhuận tiềm năng (khi chạm TP)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        if risk == 0:
            print("[WARNING] Rủi ro tính được bằng 0; không thể tính tỷ lệ R:R.")
            return

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  Giá vào: {entry}")
        print(f"  SL: {stop_loss} (Rủi ro: ${risk:.2f})")
        print(f"  TP: {take_profit} (Lợi nhuận: ${reward:.2f})")
        print(f"  Tỷ lệ R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) Tính giá trị pip

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_pip_value():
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
        # Tính giá trị 1 pip cho EURUSD khối lượng 0.10 lot
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # Biến động 1 pip
        )

        result = await account.order_calc_profit(request)

        print(f"[PIP VALUE CALCULATION]")
        print(f"  mã giao dịch: EURUSD")
        print(f"  Khối lượng: 0.10 lot")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) So sánh khả năng sinh lời giữa các mã giao dịch

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = [
        ("EURUSD", 1.10000, 1.10100),
        ("GBPUSD", 1.30000, 1.30100),
        ("USDJPY", 150.000, 150.100),
    ]

    try:
        print("[PROFITABILITY COMPARISON]")
        print("Cùng mức biến động (10 pip), cùng khối lượng lot (0.10)")
        print()

        for symbol, entry, exit in symbols:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol=symbol,
                volume=0.10,
                open_price=entry,
                close_price=exit
            )

            result = await account.order_calc_profit(request)

            print(f"{symbol}: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_symbols())
```

### 6) Xác định khối lượng vị thế dựa trên rủi ro

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_position_size():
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
        max_risk = 100.00  # Mức rủi ro tối đa là $100
        entry = 1.10000
        stop_loss = 1.09950  # SL cách 5 pip

        # Thử các khối lượng lot khác nhau để tìm mức phù hợp
        recommended_size = None
        for volume in [0.01, 0.05, 0.10, 0.20]:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol="EURUSD",
                volume=volume,
                open_price=entry,
                close_price=stop_loss
            )

            result = await account.order_calc_profit(request)
            risk = abs(result.profit)

            print(f"Khối lượng: {volume} lot -> Rủi ro: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] Ngay cả khối lượng tối thiểu cũng vượt mức rủi ro tối đa ${max_risk}")
        else:
            print(f"\n[RECOMMENDATION] Dùng {recommended_size} lot để giới hạn rủi ro ở ${max_risk}")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 Xem thêm

* [OrderCalcMargin](./order_calc_margin.md) - Tính ký quỹ cần thiết
* [OrderCheck](./order_check.md) - Xác thực lệnh trước khi gửi
* [OrderSend](./order_send.md) - Gửi lệnh thị trường hoặc lệnh chờ
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Lấy giá hiện tại

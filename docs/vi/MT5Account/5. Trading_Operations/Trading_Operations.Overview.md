# MT5Account - Tổng quan về thao tác giao dịch

> Thực hiện, sửa đổi và quản lý giao dịch: gửi lệnh, đóng vị thế, xác thực request và tính ký quỹ.

## 📁 Trong nhóm này có gì

### Thực hiện lệnh

* **[order_send](./order_send.md)** - gửi lệnh thị trường hoặc lệnh chờ.
* **[order_close](./order_close.md)** - đóng vị thế hoặc xóa lệnh chờ.
* **[order_modify](./order_modify.md)** - sửa SL/TP, giá hoặc thời hạn.

### Xác thực và tính toán lệnh

* **[order_check](./order_check.md)** - xác thực lệnh trước khi thực hiện.
* **[order_calc_margin](./order_calc_margin.md)** - tính ký quỹ cần thiết.
* **[order_calc_profit](./order_calc_profit.md)** - tính lãi/lỗ tiềm năng.

---

## 📚 Hướng dẫn từng bước

**Lưu ý:** Tất cả thao tác giao dịch đều là phương thức async. Xem trang của từng phương thức để biết ví dụ chi tiết.

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - Ví dụ thực hiện lệnh
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - Các cách đóng vị thế
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - Ví dụ sửa SL/TP
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - Các cách xác thực lệnh
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - Ví dụ tính ký quỹ
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - Ví dụ tính lãi/lỗ

---

## 🧭 Giải thích đơn giản

* **order_send** -> **mở vị thế** hoặc đặt lệnh chờ (BUY, SELL, LIMIT, STOP).
* **order_close** -> **đóng toàn bộ hoặc một phần vị thế**, hoặc xóa lệnh chờ.
* **order_modify** -> **thay đổi SL/TP** hoặc sửa tham số lệnh chờ.
* **order_check** -> **xác thực lệnh** trước khi gửi (kiểm tra ký quỹ và tham số).
* **order_calc_margin** -> **tính ký quỹ** cần thiết cho giao dịch dự kiến.
* **order_calc_profit** -> **tính lãi/lỗ** cho giao dịch dự kiến (phân tích rủi ro/lợi nhuận).

> Quy tắc chung: **mở** -> `order_send`; **đóng** -> `order_close`; **điều chỉnh** -> `order_modify`; **xác thực** -> `order_check`; **tính ký quỹ** -> `order_calc_margin`; **tính lãi/lỗ** -> `order_calc_profit`.

---

## Chọn nhanh

| Nhu cầu                                          | Dùng                | Giá trị trả về              | Tham số chính                       |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| Mở vị thế thị trường (BUY/SELL)                  | `order_send`        | OrderSendData              | mã giao dịch, operation, khối lượng, giá    |
| Đặt lệnh chờ (LIMIT/STOP)                        | `order_send`        | OrderSendData              | mã giao dịch, operation, khối lượng, giá    |
| Đóng toàn bộ vị thế                              | `order_close`       | OrderCloseData             | ticket, khối lượng=0, slippage          |
| Đóng một phần vị thế                             | `order_close`       | OrderCloseData             | ticket, khối lượng, slippage            |
| Xóa lệnh chờ                                     | `order_close`       | OrderCloseData             | ticket, khối lượng=0                    |
| Thêm/sửa SL hoặc TP              | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| Thay đổi giá lệnh chờ                            | `order_modify`      | OrderModifyData            | ticket, giá                       |
| Xác thực lệnh trước khi gửi                      | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (trong OrderCheckRequest) |
| Tính ký quỹ cho giao dịch dự kiến                | `order_calc_margin` | OrderCalcMarginData        | mã giao dịch, order_type, khối lượng, open_price |
| Tính lãi/lỗ cho giao dịch dự kiến                | `order_calc_profit` | OrderCalcProfitData        | order_type, mã giao dịch, khối lượng, open_price, close_price |

> Lưu ý: mỗi phương thức nhận một đối tượng `request`; các giá trị ở cột cuối là **các trường bên trong request đó**, không phải tham số phương thức riêng lẻ.

---

## ℹ️ Lưu ý và liên kết liên quan

* **Mã trả về:** Luôn kiểm tra `returned_code == 10009` khi gửi/đóng lệnh thành công và `== 0` với các phương thức xác thực.
* **phương thức async:** Tất cả thao tác giao dịch đều async; hãy dùng `await`.
* **Tự động kết nối lại:** Các phương thức có cơ chế kết nối lại tích hợp thông qua `execute_with_reconnect`.
* **khối lượng = 0:** Trong `order_close`, khối lượng=0 nghĩa là đóng toàn bộ vị thế.
* **Ticket:** `order_send` trả về `deal` (ID giao dịch) và `order` (ticket lệnh); **không giá trị nào tự động là ticket vị thế**. Muốn sửa hoặc đóng vị thế, hãy lấy `ticket` từ `opened_orders().position_infos`.
* **Slippage:** Đặt mức slippage phù hợp cho lệnh thị trường (ví dụ: 20 point).
* **SL/TP = 0:** Trong `order_modify`, đặt 0 để xóa SL hoặc TP.
* **Kiểm tra trước khi gửi:** Luôn dùng `order_check` trước `order_send` với lệnh lớn.
* **Tính ký quỹ:** `order_check` bao gồm ký quỹ, còn `order_calc_margin` chỉ tính ký quỹ.
* **Tính lợi nhuận:** `order_calc_profit` tính lãi/lỗ tiềm năng để phân tích rủi ro/lợi nhuận.
* **Freeze level:** Không thể sửa lệnh khi giá quá gần thị trường (theo cài đặt nhà môi giới).
* **Khoảng cách tối thiểu:** nhà môi giới áp dụng khoảng cách tối thiểu giữa giá hiện tại và SL/TP.

---

## 🟢 Ví dụ ngắn

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Gửi lệnh BUY thị trường
async def market_buy():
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
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,  # 0 = BUY
            volume=0.01,
            price=0,
            slippage=20,
            comment="Lệnh BUY thị trường"
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Mã giao dịch: #{result.deal}, Giá: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# Đóng vị thế
async def close_position(ticket):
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
        request = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,  # Đóng toàn bộ
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Đã đóng vị thế")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Sửa SL
async def modify_sl(ticket, new_sl):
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
        request = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=new_sl,
            take_profit=0,  # 0 xóa TP; muốn giữ nguyên thì truyền giá trị hiện tại
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Đã sửa SL thành {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# Kiểm tra lệnh trước khi gửi
async def check_and_send():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # Tạo request giao dịch
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # Kiểm tra trước
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] Ký quỹ: ${check_result.mql_trade_check_result.margin:.2f}")

            # Gửi lệnh
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=0,
                volume=0.10,
                price=0,
                slippage=20
            )

            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] Mã giao dịch: #{send_result.deal}")
        else:
            print(f"[INVALID] {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

```python
# Tính ký quỹ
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,  # ORDER_TYPE_BUY
            volume=0.10,
            open_price=1.10000
        )

        result = await account.order_calc_margin(request)

        if result.returned_code == 0:
            print(f"Ký quỹ cần thiết: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# Quy trình giao dịch hoàn chỉnh
async def trading_workflow():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # 1. Tính ký quỹ
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] Ký quỹ: ${margin_result.margin:.2f}")

        # 2. Kiểm tra lệnh
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,
            symbol="EURUSD",
            volume=0.10,
            order_type=0,
            type_filling=2,
            type_time=0
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)
        check_result = await account.order_check(check_req)
        if check_result.mql_trade_check_result.returned_code != 0:
            print(f"[2] Kiểm tra không đạt: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] Lệnh hợp lệ, ký quỹ khả dụng sau đó: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. Gửi lệnh
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] Gửi lệnh thất bại: {send_result.returned_code_description}")
            return

        print(f"[3] Đã gửi lệnh! Mã giao dịch: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. Sửa lệnh để thêm SL/TP
        await asyncio.sleep(1)  # Chờ một chút


        tick = await account.symbol_info_tick("EURUSD")

        pip_size = 0.0001
        sl = tick.bid - (50 * pip_size)
        tp = tick.bid + (100 * pip_size)

        modify_req = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=sl,
            take_profit=tp,
            price=0
        )

        await account.order_modify(modify_req)
        print(f"[4] Đã thêm SL/TP: SL={sl:.5f}, TP={tp:.5f}")

        # 5. Sau đó đóng vị thế
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] Đã đóng vị thế")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# Thao tác theo lô
async def batch_operations():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # Mở nhiều vị thế

        for symbol in symbols:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=0,
                volume=0.01,
                price=0,
                slippage=20,
                comment=f"Vị thế {symbol}"
            )

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[OPENED] {symbol}: #{result.deal}")

        # Chờ...
        await asyncio.sleep(10)

        # Đóng tất cả vị thế
        opened = await account.opened_orders()
        for position in opened.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[CLOSED] {position.symbol}: #{position.ticket}")

    finally:
        await account.channel.close()

asyncio.run(batch_operations())
```

---

## 📚 Xem thêm

* **Vị thế:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - lấy các vị thế hiện tại
* **Lịch sử:** [order_history](../3.%20Positions_Orders/order_history.md) - lấy lịch sử lệnh
* **Tài khoản:** [account_summary](../1.%20Account_Information/account_summary.md) - lấy trạng thái tài khoản
* **Giá:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - lấy giá hiện tại

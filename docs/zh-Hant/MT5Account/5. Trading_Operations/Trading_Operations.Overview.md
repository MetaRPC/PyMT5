# MT5Account - 交易操作 - 總覽

> 執行、修改並管理交易：送出訂單、平倉部位、驗證請求、計算保證金。

## 📁 這裡有什麼

### 訂單執行

* **[order_send](./order_send.md)** - 送出市價或掛單。
* **[order_close](./order_close.md)** - 平倉部位或刪除掛單。
* **[order_modify](./order_modify.md)** - 修改 SL/TP、價格或到期時間。

### 訂單驗證與計算

* **[order_check](./order_check.md)** - 執行前驗證訂單。
* **[order_calc_margin](./order_calc_margin.md)** - 計算所需保證金。
* **[order_calc_profit](./order_calc_profit.md)** - 計算潛在損益。

---

## 📚 逐步教學

**注意：** 所有交易操作都是非同步方法。詳細範例請參閱各個方法頁面。

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - 訂單執行範例
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - 部位平倉模式
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - SL/TP 修改範例
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - 訂單驗證模式
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - 保證金計算範例
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - 損益計算範例

---

## 🧭 白話說明

* **order_send** -> **開倉部位** 或下掛單（BUY、SELL、LIMIT、STOP）。
* **order_close** -> 完全或部分 **平倉部位**，或刪除掛單。
* **order_modify** -> **變更 SL/TP** 或修改掛單參數。
* **order_check** -> 送出前 **驗證訂單**（檢查保證金、參數）。
* **order_calc_margin** -> **計算** 計畫交易所需的 **保證金**。
* **order_calc_profit** -> 為計畫交易 **計算損益**（風險/報酬分析）。

> 經驗法則：**開倉** -> `order_send`；**平倉** -> `order_close`；**調整** -> `order_modify`；**驗證** -> `order_check`；**規劃保證金** -> `order_calc_margin`；**規劃獲利** -> `order_calc_profit`。

---

## 快速選擇

| 若你需要...                                      | 使用                | 回傳                       | 主要輸入                            |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| 開市價部位（BUY/SELL）                           | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| 下掛單（LIMIT/STOP）                             | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| 完全平倉部位                                     | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| 部分平倉部位                                     | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| 刪除掛單                                         | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| 新增/修改 Stop Loss 或 Take Profit               | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| 變更掛單價格                                     | `order_modify`      | OrderModifyData            | ticket, price                       |
| 送出前驗證訂單                                   | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest（位於 OrderCheckRequest 中）             |
| 為計畫交易計算保證金                             | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price           |
| 為計畫交易計算損益                               | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> 注意：每個方法都接收一個 `request` 物件；最後一欄的值是 **該 request 內的欄位**，而非鬆散的方法引數。

---

## ℹ️ 交叉參照與注意事項

* **回傳代碼：** 務必檢查 `returned_code == 10009` 是否成功（order_send/close），驗證方法則為 `== 0`。
* **非同步方法：** 所有交易操作皆為非同步 - 請使用 `await`。
* **自動重新連線：** 所有方法都內建透過 `execute_with_reconnect` 的重新連線機制。
* **Volume = 0：** 在 `order_close` 中，volume=0 表示平倉整個部位。
* **Ticket：** `order_send` 回傳 `deal`（成交 ID）與 `order`（訂單 ticket）；**兩者皆不會自動成為部位 ticket**。若要修改或平倉部位，請從 `opened_orders().position_infos` 取得其 `ticket`。
* **滑價：** 為市價單設定適當的滑價（例如 20 points）。
* **SL/TP = 0：** 在 `order_modify` 中，使用 0 以移除 SL 或 TP。
* **送出前檢查：** 對大額訂單，務必在 `order_send` 前使用 `order_check`。
* **保證金計算：** `order_check` 包含保證金，`order_calc_margin` 僅計算保證金。
* **獲利計算：** `order_calc_profit` 為風險/報酬分析計算潛在損益。
* **凍結水準：** 無法修改過於接近市場價格的訂單（券商設定）。
* **最小距離：** 券商會強制 SL/TP 與目前價格之間的最小距離。

---

## 🟢 最小程式片段

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# 送出市價 BUY 訂單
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
            comment="Market BUY"
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] 成交: #{result.deal}, 價格: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# 平倉部位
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
            volume=0,  # 全部平倉
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] 部位已平倉")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# 修改 Stop Loss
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
            take_profit=0,  # 0 會移除 TP；若要保留，請傳入其目前的值
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL 已修改為 {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# 送出前檢查訂單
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

        # 建立交易請求
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # 先檢查
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] 保證金: ${check_result.mql_trade_check_result.margin:.2f}")

            # 送出訂單
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=0,
                volume=0.10,
                price=0,
                slippage=20
            )

            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] 成交: #{send_result.deal}")
        else:
            print(f"[INVALID] {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

```python
# 計算保證金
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
            print(f"所需保證金: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# 完整的交易工作流程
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

        # 1. 計算保證金
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] 保證金: ${margin_result.margin:.2f}")

        # 2. 檢查訂單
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
            print(f"[2] 檢查失敗: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] 訂單有效，之後的可用保證金: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. 送出訂單
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] 送出失敗: {send_result.returned_code_description}")
            return

        print(f"[3] 訂單已送出！成交: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. 修改以新增 SL/TP
        await asyncio.sleep(1)  # 稍候片刻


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
        print(f"[4] 已新增 SL/TP: SL={sl:.5f}, TP={tp:.5f}")

        # 5. 稍後...平倉部位
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] 部位已平倉")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# 批次操作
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
        # 開多個部位

        for symbol in symbols:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=0,
                volume=0.01,
                price=0,
                slippage=20,
                comment=f"{symbol} position"
            )

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[OPENED] {symbol}: #{result.deal}")

        # 等待...
        await asyncio.sleep(10)

        # 平倉所有部位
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

## 📚 另請參閱

* **部位：** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - 取得目前部位
* **歷史：** [order_history](../3.%20Positions_Orders/order_history.md) - 取得訂單歷史
* **帳戶：** [account_summary](../1.%20Account_Information/account_summary.md) - 取得帳戶狀態
* **價格：** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - 取得目前價格

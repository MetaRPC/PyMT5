# MT5Account — פעולות מסחר — סקירה

> ביצוע, שינוי וניהול עסקאות: שליחת הזמנות, סגירת פוזיציות, אימות בקשות וחישוב מרג'ין.

## 📁 מה נמצא כאן

### ביצוע הזמנות

* **[order_send](./order_send.md)** — הזמנות שוק או תלויות.
* **[order_close](./order_close.md)** — סגירת פוזיציות או מחיקת הזמנות תלויות.
* **[order_modify](./order_modify.md)** — שינוי SL/TP, מחיר או תפוגה.

### אימות הזמנות וחישובים

* **[order_check](./order_check.md)** — אימות הזמנות לפני ביצוע.
* **[order_calc_margin](./order_calc_margin.md)** — חישוב מרג'ין נדרש.
* **[order_calc_profit](./order_calc_profit.md)** — חישוב רווח/הפסד פוטנציאלי.

---

## 📚 מדריכים שלב-אחר-שלב

**הערה:** כל פעולות המסחר הן מתודות async. לדוגמאות מפורטות — בעמודי המתודות.

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** — ביצוע הזמנות
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** — סגירת פוזיציות
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** — שינוי SL/TP
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** — אימות הזמנות
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** — חישוב מרג'ין
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** — חישוב רווח/הפסד

---

## 🧭 במילים פשוטות

* **order_send** → **פתיחת פוזיציות** או הזמנות תלויות (BUY, SELL, LIMIT, STOP).
* **order_close** → **סגירת פוזיציות** (מלאה/חלקית) או מחיקת תלויות.
* **order_modify** → **שינוי SL/TP** או פרמטרי הזמנה תלויה.
* **order_check** → **אימות** לפני שליחה (מרג'ין, פרמטרים).
* **order_calc_margin** → **חישוב מרג'ין** לעסקה מתוכננת.
* **order_calc_profit** → **חישוב רווח/הפסד** (ניתוח סיכון/תגמול).

> כלל אצבע: **פתיחה** → `order_send`; **סגירה** → `order_close`; **התאמה** → `order_modify`; **אימות** → `order_check`; **תכנון מרג'ין** → `order_calc_margin`; **תכנון רווח** → `order_calc_profit`.

---

## בחירה מהירה

| אם אתם צריכים... | השתמשו ב- | מחזיר | קלט עיקרי |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| פוזיציית שוק (BUY/SELL) | `order_send` | OrderSendData | symbol, operation, volume, price |
| הזמנה תלויה (LIMIT/STOP) | `order_send` | OrderSendData | symbol, operation, volume, price |
| סגירה מלאה של פוזיציה | `order_close` | OrderCloseData | ticket, volume=0, slippage |
| סגירה חלקית | `order_close` | OrderCloseData | ticket, volume, slippage |
| מחיקת הזמנה תלויה | `order_close` | OrderCloseData | ticket, volume=0 |
| הוספה/שינוי SL או TP | `order_modify` | OrderModifyData | ticket, stop_loss, take_profit |
| שינוי מחיר הזמנה תלויה | `order_modify` | OrderModifyData | ticket, price |
| אימות לפני שליחה | `order_check` | OrderCheckData | MrpcMqlTradeRequest (בתוך OrderCheckRequest) |
| חישוב מרג'ין לעסקה מתוכננת | `order_calc_margin` | OrderCalcMarginData | symbol, order_type, volume, open_price |
| חישוב רווח/הפסד מתוכנן | `order_calc_profit` | OrderCalcProfitData | order_type, symbol, volume, open_price, close_price |

> הערה: כל מתודה מקבלת אובייקט `request`; העמודה האחרונה היא **שדות בתוך ה-request**, לא ארגומנטים נפרדים.

---

## ℹ️ הפניות ומלכודות נפוצות

* **קודי החזרה:** `returned_code == 10009` להצלחה (order_send/close), `== 0` לאימות.
* **מתודות async:** השתמשו ב-`await`.
* **חיבור מחדש:** מובנה ב-`execute_with_reconnect`.
* **Volume = 0:** ב-`order_close`, 0 = סגירה מלאה.
* **Tickets:** `order_send` מחזיר `deal` ו-`order`; **אף אחד לא בהכרח ticket של פוזיציה**. לשינוי/סגירה — `ticket` מ-`opened_orders().position_infos`.
* **Slippage:** הגדירו slippage מתאים לשוק (למשל 20 points).
* **SL/TP = 0:** ב-`order_modify`, 0 מסיר SL או TP.
* **בדיקה לפני שליחה:** `order_check` לפני `order_send` בהזמנות גדולות.
* **חישוב מרג'ין:** `order_check` כולל מרג'ין; `order_calc_margin` רק מרג'ין.
* **חישוב רווח:** `order_calc_profit` לניתוח סיכון/תגמול.
* **Freeze level:** לא ניתן לשנות הזמנה קרוב מדי למחיר (הגדרת ברוקר).
* **מרחק מינימלי:** מרחק מינימלי של SL/TP מהמחיר הנוכחי.

---

## 🟢 קטעי קוד מינימליים

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Send market BUY order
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
            print(f"[SUCCESS] Deal: #{result.deal}, Price: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# Close position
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
            volume=0,  # Close all
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Position closed")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Modify Stop Loss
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
            take_profit=0,  # 0 removes the TP; to keep it, pass its current value
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL modified to {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# Check order before sending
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

        # Create trade request
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # Check first
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] Margin: ${check_result.mql_trade_check_result.margin:.2f}")

            # Send order
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=0,
                volume=0.10,
                price=0,
                slippage=20
            )

            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] Deal: #{send_result.deal}")
        else:
            print(f"[INVALID] {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

```python
# Calculate margin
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
            print(f"Required margin: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# Complete trading workflow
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

        # 1. Calculate margin
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] Margin: ${margin_result.margin:.2f}")

        # 2. Check order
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
            print(f"[2] Check failed: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] Order valid, free margin after: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. Send order
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] Send failed: {send_result.returned_code_description}")
            return

        print(f"[3] Order sent! Deal: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. Modify to add SL/TP
        await asyncio.sleep(1)  # Wait a moment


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
        print(f"[4] SL/TP added: SL={sl:.5f}, TP={tp:.5f}")

        # 5. Later... close position
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] Position closed")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# Batch operations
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
        # Open multiple positions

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

        # Wait...
        await asyncio.sleep(10)

        # Close all positions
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

## 📚 ראו גם

* **Positions:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - get current positions
* **History:** [order_history](../3.%20Positions_Orders/order_history.md) - get order history
* **חשבון:** [account_summary](../1.%20Account_Information/account_summary.md) - get account state
* **Prices:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - get current prices

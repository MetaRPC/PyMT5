# MT5Account - تجارتی آپریشنز - جائزہ

> تجارت کو انجام دیں، ترمیم کریں اور ان کا نظم کریں: آرڈر بھیجیں، پوزیشن بند کریں، درخواستوں کی توثیق کریں، مارجن کا حساب لگائیں۔

## 📁 یہاں کیا رہتا ہے۔

### آرڈر پر عمل درآمد

* **[order_send](./order_send.md)** - مارکیٹ یا pending آرڈر بھیجیں۔
* **[order_close](./order_close.md)** - پوزیشنز بند کریں یا pending آرڈرز کو حذف کریں۔
* **[order_modify](./order_modify.md)** - SL/TP، قیمت، یا میعاد ختم ہونے میں ترمیم کریں۔

### آرڈر کی توثیق اور حساب

* **[order_check](./order_check.md)** - عملدرآمد سے پہلے احکامات کی توثیق کریں۔
* **[order_calc_margin](./order_calc_margin.md)** - مطلوبہ مارجن کا حساب لگائیں۔
* **[order_calc_profit](./order_calc_profit.md)** - ممکنہ منافع/نقصان کا حساب لگائیں۔

---

## 📚 مرحلہ وار سبق

**نوٹ:** تمام تجارتی آپریشنز async طریقے ہیں۔ تفصیلی مثالوں کے لیے انفرادی میتھڈ کار کے صفحات کو چیک کریں۔

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - آرڈر پر عمل درآمد کی مثالیں
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - پوزیشن کے اختتامی نمونے
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - SL/TP ترمیم کی مثالیں
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - آرڈر کی توثیق کے نمونے
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - مارجن کیلکولیشن کی مثالیں
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - منافع/نقصان کے حساب کتاب کی مثالیں

---

## 🧭 سادہ انگریزی

* **order_send** → **پوزیشنز کھولیں** یا pending آرڈر دیں (خریدیں، بیچیں، حد کریں، روکیں)۔
* **order_close** → **مکمل طور پر یا جزوی طور پر پوزیشنیں بند کریں، یا pending آرڈرز کو حذف کریں۔
* **order_modify** → **SL/TP کو تبدیل کریں** یا pending آرڈر کے پیرامیٹرز میں ترمیم کریں۔
* **order_check** → **آرڈرز کی توثیق کریں** بھیجنے سے پہلے (مارجن، پیرامیٹرز چیک کریں)۔
* **order_calc_margin** → منصوبہ بند ٹریڈ کے لیے **مطلوبہ مارجن** نکالیں۔
* **order_calc_profit** → **منصوبہ بند تجارت کے لیے منافع/نقصان کا حساب لگائیں** (خطرہ/انعام کا تجزیہ)۔

> انگوٹھے کا اصول: **کھولنا** → `order_send`؛ **بند کرنا** → `order_close`؛ **ترمیم** → `order_modify`؛ **توثیق** → `order_check`؛ **مارجن کی منصوبہ بندی** → `order_calc_margin`؛ **منافع کی منصوبہ بندی** → `order_calc_profit`۔

---

## فوری انتخاب

| اگر آپ کو ضرورت ہے ... | استعمال کریں | واپسی | کلیدی معلومات |
| ------------------------------------------------ | ------------------- | --------------------------- | ----------------------------------- |
| مارکیٹ پوزیشن (خرید/فروخت) | `order_send` | OrderSendData | سمبل، آپریشن، حجم، قیمت |
| pending آرڈر دیں (LIMIT/STOP) | `order_send` | OrderSendData | سمبل، آپریشن، حجم، قیمت |
| پوزیشن کو مکمل طور پر بند کریں | `order_close` | OrderCloseData | ٹکٹ، حجم=0، پھسلنا |
| پوزیشن کو جزوی طور پر بند کریں | `order_close` | OrderCloseData | ٹکٹ، حجم، slippage |
| pending آرڈر کو حذف کریں | `order_close` | OrderCloseData | ٹکٹ، حجم = 0 |
| سٹاپ لاس کو شامل/ترمیم کریں یا منافع لیں | `order_modify` | OrderModifyData | ٹکٹ، سٹاپ_لوس، ٹیک_پرافٹ |
| pending آرڈر کی قیمت تبدیل کریں | `order_modify` | OrderModifyData | ٹکٹ، قیمت |
| بھیجنے سے پہلے آرڈر کی توثیق کریں | `order_check` | OrderCheckData | MrpcMqlTradeRequest (OrderCheckRequest میں) |
| منصوبہ بند تجارت کے لیے مارجن کا حساب لگائیں | `order_calc_margin` | OrderCalcMarginData | سمبل، آرڈر کی_قسم، حجم، کھلی_قیمت |
| منصوبہ بند تجارت کے لیے منافع/نقصان کا حساب لگائیں | `order_calc_profit` | OrderCalcProfitData | آرڈر کی_قسم، سمبل، حجم، کھلی_قیمت، بند_قیمت |

> نوٹ: ہر میتھڈ کو ایک `request` آبجیکٹ موصول ہوتا ہے۔ آخری کالم کی قدریں **اس درخواست کے اندر کی فیلڈز** ہیں، ڈھیلے میتھڈ کے دلائل نہیں۔

---

## ℹ️ کراس ریف اور گٹچز

* **ریٹرن کوڈز:** ہمیشہ کامیابی کے لیے `returned_code== 10009` (order_send/close)، توثیق کے طریقوں کے لیے `== 0` چیک کریں۔
* **Async طریقے:** تمام تجارتی آپریشنز async ہیں - `await` استعمال کریں۔
* **خودکار دوبارہ کنکشن:** تمام طریقوں میں `execute_with_reconnect` کے ذریعے دوبارہ کنکشن ہوتا ہے۔
* **حجم = 0:** `order_close` میں، والیوم=0 کا مطلب پوری پوزیشن کو بند کرنا ہے۔
* **ٹکٹس:**`order_send` `deal` (ڈیل ID) اور `order` (آرڈر ٹکٹ) واپس کرتا ہے۔**نہ ہی خود بخود پوزیشن کا ٹکٹ ہے**۔ کسی پوزیشن میں ترمیم یا بند کرنے کے لیے، اس کا `ticket` `opened_orders().position_infos` سے حاصل کریں۔
* **سلپج:** مارکیٹ آرڈرز کے لیے مناسب سلپیج سیٹ کریں (مثلاً، 20 پوائنٹس)۔
* **SL/TP = 0:** `order_modify` میں، SL یا TP کو ہٹانے کے لیے 0 استعمال کریں۔
* **بھیجنے سے پہلے چیک کریں:** بڑے آرڈرز کے لیے ہمیشہ `order_check` کا استعمال `order_send` سے پہلے کریں۔
* **مارجن کا حساب:** `order_check` میں مارجن شامل ہے، `order_calc_margin` صرف مارجن کا حساب لگاتا ہے۔
* **منافع کا حساب:** `order_calc_profit` خطرے/انعام کے تجزیہ کے لیے ممکنہ منافع/نقصان کا حساب لگاتا ہے۔
* **منجمد کی سطح:** مارکیٹ کی قیمت (بروکر سیٹنگ) کے بہت قریب آرڈرز میں ترمیم نہیں کی جا سکتی۔
* **کم سے کم فاصلہ:** بروکر SL/TP کے لیے موجودہ قیمت سے کم از کم فاصلہ نافذ کرتا ہے۔

---

## 🟢 کم سے کم ٹکڑے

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

## 📚 یہ بھی دیکھیں

* **پوزیشنز:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - موجودہ پوزیشنز حاصل کریں
* **تاریخ:** [order_history](../3.%20Positions_Orders/order_history.md) - آرڈر کی تاریخ حاصل کریں
* **اکاؤنٹ:** [account_summary](../1.%20Account_Information/account_summary.md) - اکاؤنٹ کی حالت حاصل کریں
* **قیمتیں:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - موجودہ قیمتیں حاصل کریں
# MT5Account - trading operations का परिचय

> Trades execute, modify और manage करें: orders भेजें, positions बंद करें, requests की जाँच करें और margin की गणना करें।

## 📁 इस समूह में क्या है

### Order execution

* **[order_send](./order_send.md)** - market या pending orders भेजें।
* **[order_close](./order_close.md)** - positions बंद करें या pending orders हटाएँ।
* **[order_modify](./order_modify.md)** - SL/TP, price या expiration बदलें।

### Order की जाँच और calculation

* **[order_check](./order_check.md)** - execute करने से पहले orders की जाँच करें।
* **[order_calc_margin](./order_calc_margin.md)** - आवश्यक margin की गणना करें।
* **[order_calc_profit](./order_calc_profit.md)** - संभावित profit/loss की गणना करें।

---

## 📚 चरण-दर-चरण ट्यूटोरियल

**ध्यान दें:** सभी trading operations async methods हैं। विस्तृत उदाहरणों के लिए हर method का page देखें।

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - order execution के उदाहरण
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - position बंद करने के तरीके
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - SL/TP बदलने के उदाहरण
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - order जाँचने के तरीके
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - margin calculation के उदाहरण
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - profit/loss calculation के उदाहरण

---

## 🧭 संक्षेप में

* **order_send** -> position **खोलता है** या pending order लगाता है (BUY, SELL, LIMIT, STOP)।
* **order_close** -> position **पूरी या आंशिक रूप से बंद करता है** या pending order हटाता है।
* **order_modify** -> **SL/TP बदलता है** या pending order के parameters बदलता है।
* **order_check** -> भेजने से पहले order की **जाँच करता है** (margin और parameters की पुष्टि करें)।
* **order_calc_margin** -> नियोजित trade के लिए आवश्यक margin **निकालता है**।
* **order_calc_profit** -> नियोजित trade का **profit/loss निकालता है** (risk/reward analysis)।

> याद रखें: position **खोलने** के लिए `order_send`; **बंद करने** के लिए `order_close`; **बदलाव** के लिए `order_modify`; **जाँच** के लिए `order_check`; margin की योजना के लिए `order_calc_margin`; profit की योजना के लिए `order_calc_profit`।

---

## जल्दी चुनें

| ज़रूरत                                   | उपयोग                 | लौटाया गया परिणाम                    | मुख्य inputs                          |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| market position खोलना (BUY/SELL)                  | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| pending order लगाएँ (LIMIT/STOP)                 | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| position पूरी तरह बंद करना                        | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| position का कुछ हिस्सा बंद करना                         | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| pending order हटाना                             | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| Stop Loss या Take Profit जोड़ना/बदलना              | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| pending order का price बदलना                       | `order_modify`      | OrderModifyData            | ticket, price                       |
| भेजने से पहले order जाँचना                    | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (in OrderCheckRequest)                    |
| नियोजित trade का margin निकालना               | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price           |
| नियोजित trade का profit/loss निकालना          | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> ध्यान दें: हर method को `request` object मिलता है; आखिरी column के values उसी request के **fields** हैं, अलग method arguments नहीं।

---

## ℹ️ संबंधित जानकारी और सावधानियाँ

* **Return codes:** सफलता के लिए `returned_code == 10009` जाँचें (order_send/close); validation methods में `== 0` होता है।
* **Async methods:** सभी trading operations async हैं; `await` का उपयोग करें।
* **Automatic reconnection:** सभी methods में `execute_with_reconnect` के ज़रिए automatic reconnection की सुविधा है।
* **Volume = 0:** `order_close` में `volume=0` पूरी position बंद करता है।
* **Tickets:** `order_send` `deal` (deal ID) और `order` (order ticket) लौटाता है; **इनमें से कोई भी अपने-आप position ticket नहीं होता**। position बदलने या बंद करने के लिए `opened_orders().position_infos` से उसका `ticket` लें।
* **Slippage:** market orders के लिए उचित slippage सेट करें (जैसे, 20 points)।
* **SL/TP = 0:** SL या TP हटाने के लिए `order_modify` में 0 दें।
* **भेजने से पहले जाँचें:** बड़े orders के लिए `order_send` से पहले हमेशा `order_check` call करें।
* **Margin की गणना:** `order_check` में margin शामिल होता है; `order_calc_margin` केवल margin की गणना करता है।
* **Profit calculation:** `order_calc_profit` risk/reward analysis के लिए संभावित profit/loss निकालता है।
* **Freeze level:** market price के बहुत करीब होने पर order नहीं बदला जा सकता (यह broker की setting है)।
* **न्यूनतम दूरी:** broker, SL/TP और मौजूदा price के बीच न्यूनतम दूरी लागू करता है।

---

## 🟢 छोटे उदाहरण

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# market BUY order भेजें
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
            print(f"[SUCCESS] Deal ID: #{result.deal}, Price: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# position बंद करें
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
            print(f"[SUCCESS] Position बंद हुई")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Stop Loss में बदलाव करें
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
        print(f"[SUCCESS] SL को {new_sl} पर बदल दिया गया")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# भेजने से पहले order जाँचें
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

        # trade request बनाएँ
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # पहले जाँचें
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] margin: ${check_result.mql_trade_check_result.margin:.2f}")

            # order भेजें
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=0,
                volume=0.10,
                price=0,
                slippage=20
            )

            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] Deal ID: #{send_result.deal}")
        else:
            print(f"[INVALID] {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

```python
# margin की गणना करें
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
            print(f"आवश्यक margin: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# पूरा trading workflow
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

        # 1. margin की गणना करें
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] margin: ${margin_result.margin:.2f}")

        # 2. Order की जाँच करें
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
            print(f"[2] जाँच विफल: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] order मान्य है; इसके बाद उपलब्ध margin: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. order भेजें
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] भेजना विफल: {send_result.returned_code_description}")
            return

        print(f"[3] order भेज दिया गया! deal ID: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. SL/TP जोड़ने के लिए संशोधित करें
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
        print(f"[4] SL/TP जोड़ दिया गया: SL={sl:.5f}, TP={tp:.5f}")

        # 5. बाद में position बंद करें
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] Position बंद हो गई")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# बैच operations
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
        # कई positions खोलें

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

        # प्रतीक्षा करें...
        await asyncio.sleep(10)

        # सभी positions बंद करें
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

## 📚 यह भी देखें

* **Positions:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - मौजूदा positions प्राप्त करें
* **History:** [order_history](../3.%20Positions_Orders/order_history.md) - orders का इतिहास प्राप्त करें
* **Account:** [account_summary](../1.%20Account_Information/account_summary.md) - account की मौजूदा स्थिति प्राप्त करें
* **Prices:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - मौजूदा prices प्राप्त करें

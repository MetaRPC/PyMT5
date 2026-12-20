# MT5Account - வர்த்தகச் செயல்பாடுகள் - மேலோட்டம்

> ஆர்டர் அனுப்புதல், வர்த்தக நிலையை மூடுதல், கோரிக்கையைச் சரிபார்த்தல், மார்ஜினைக் கணக்கிடுதல் ஆகியவற்றுக்கான செயல்முறைகள் இங்கே உள்ளன.

## 📁 இந்தப் பிரிவில் உள்ளவை

### Order செயல்படுத்தல்

* **[order_send](./order_send.md)** - சந்தை ஆர்டர்களையோ நிலுவை ஆர்டர்களையோ அனுப்புதல்.
* **[order_close](./order_close.md)** - வர்த்தக நிலைகளை மூடுதல் அல்லது நிலுவை ஆர்டர்களை ரத்து செய்தல்.
* **[order_modify](./order_modify.md)** - SL/TP, விலை அல்லது காலாவதி நேரத்தை மாற்றுதல்.

### Order சரிபார்ப்பும் கணக்கீடும்

* **[order_check](./order_check.md)** - செயல்படுத்துவதற்கு முன் order-களைச் சரிபார்த்தல்.
* **[order_calc_margin](./order_calc_margin.md)** - தேவையான margin-ஐக் கணக்கிடுதல்.
* **[order_calc_profit](./order_calc_profit.md)** - சாத்தியமான லாபம்/நட்டத்தைக் கணக்கிடுதல்.

---

## 📚 படிப்படியான வழிகாட்டிகள்

**குறிப்பு:** வர்த்தகச் செயல்பாடுகள் அனைத்தும் async method-கள். விரிவான எடுத்துக்காட்டுகளுக்கு ஒவ்வொரு method பக்கத்தையும் பார்க்கவும்.

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - order செயல்படுத்தும் எடுத்துக்காட்டுகள்
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - position-ஐ மூடும் முறைகள்
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - SL/TP மாற்றத்திற்கான எடுத்துக்காட்டுகள்
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - order சரிபார்ப்பு முறைகள்
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - margin கணக்கீட்டுக்கான எடுத்துக்காட்டுகள்
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - லாபம்/நட்டக் கணக்கீட்டுக்கான எடுத்துக்காட்டுகள்

---

## 🧭 எளிய விளக்கம்

* **order_send** -> வர்த்தக நிலையைத் திறக்கச் சந்தை ஆர்டரை அனுப்பலாம் அல்லது நிலுவை ஆர்டரை இடலாம் (BUY, SELL, LIMIT, STOP).
* **order_close** -> position-களை முழுமையாகவோ பகுதியளவிலோ **மூடவும்**, அல்லது pending order-களை நீக்கவும்.
* **order_modify** -> **SL/TP-ஐ மாற்றவும்**, அல்லது pending order அளவுருக்களை மாற்றவும்.
* **order_check** -> அனுப்புவதற்கு முன் order-களைச் **சரிபார்க்கவும்** (margin, அளவுருக்கள்).
* **order_calc_margin** -> திட்டமிட்ட வர்த்தகத்திற்குத் தேவையான **margin-ஐக் கணக்கிடவும்**.
* **order_calc_profit** -> திட்டமிட்ட வர்த்தகத்திற்கான **லாபம்/நட்டத்தைக் கணக்கிடவும்** (risk/reward பகுப்பாய்வு).

> எளிய வழிகாட்டி: **திறக்க** -> `order_send`; **மூட** -> `order_close`; **மாற்ற** -> `order_modify`; **சரிபார்க்க** -> `order_check`; **margin திட்டமிட** -> `order_calc_margin`; **லாபத்தைக் கணக்கிட** -> `order_calc_profit`.

---

## தேவைக்கேற்ற method-ஐத் தேர்வு செய்தல்

| உங்களுக்குத் தேவைப்படுவது...                      | பயன்படுத்தவும்       | கிடைக்கும் முடிவு          | முக்கிய உள்ளீடுகள்                  |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| market position-ஐத் திறத்தல் (BUY/SELL)          | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| pending order வைப்பது (LIMIT/STOP)               | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| position-ஐ முழுமையாக மூடுதல்                      | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| position-ஐ பகுதியளவில் மூடுதல்                    | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| pending order-ஐ நீக்குதல்                         | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| Stop Loss அல்லது Take Profit சேர்த்தல்/மாற்றுதல்  | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| pending order விலையை மாற்றுதல்                    | `order_modify`      | OrderModifyData            | ticket, price                       |
| அனுப்புவதற்கு முன் order-ஐச் சரிபார்த்தல்         | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (in OrderCheckRequest)                    |
| திட்டமிட்ட வர்த்தகத்திற்கான margin கணக்கிடுதல்    | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price           |
| திட்டமிட்ட வர்த்தகத்தின் லாபம்/நட்டத்தைக் கணக்கிடுதல் | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> குறிப்பு: ஒவ்வொரு method-மும் `request` object-ஐப் பெறுகிறது; கடைசி நெடுவரிசையில் உள்ள மதிப்புகள் அந்த request-இன் **புலங்கள்**; method-க்கு நேரடியாக வழங்கும் arguments அல்ல.

---

## ℹ️ தொடர்புடைய குறிப்புகள் மற்றும் கவனிக்க வேண்டியவை

* **Return code-கள்:** வெற்றியை உறுதிப்படுத்த `returned_code == 10009` என்பதைச் சரிபார்க்கவும் (order_send/close); validation method-களுக்கு `== 0` என்பதைச் சரிபார்க்கவும்.
* **Async method-கள்:** வர்த்தகச் செயல்பாடுகள் அனைத்தும் async; `await` பயன்படுத்தவும்.
* **தானியங்கி reconnect:** எல்லா method-களிலும் `execute_with_reconnect` மூலம் reconnect வசதி உள்ளது.
* **Volume = 0:** `order_close`-இல் volume=0 என்றால் முழு position-ஐயும் மூடுவதாகும்.
* **Ticket-கள்:** `order_send`, `deal` (deal ID) மற்றும் `order` (order ticket) ஆகியவற்றைத் தரும்; **இவற்றில் எதுவும் தானாக position ticket ஆகாது**. position-ஐ மாற்ற அல்லது மூட, `opened_orders().position_infos`-இலிருந்து அதன் `ticket`-ஐப் பெறவும்.
* **Slippage:** market order-களுக்கு பொருத்தமான slippage-ஐ அமைக்கவும் (எ.கா., 20 points).
* **SL/TP = 0:** SL அல்லது TP-ஐ நீக்க `order_modify`-இல் 0 பயன்படுத்தவும்.
* **அனுப்புவதற்கு முன் சரிபார்க்கவும்:** பெரிய order-களை அனுப்பும் முன் எப்போதும் `order_check` பயன்படுத்தவும்.
* **Margin கணக்கீடு:** `order_check` முடிவில் margin தகவலும் இருக்கும்; `order_calc_margin` margin-ஐ மட்டும் கணக்கிடும்.
* **லாபக் கணக்கீடு:** risk/reward பகுப்பாய்வுக்காக `order_calc_profit` சாத்தியமான லாபம்/நட்டத்தைக் கணக்கிடும்.
* **Freeze level:** market விலைக்கு மிக அருகில் உள்ள order-களை மாற்ற முடியாது (இது broker அமைப்பு).
* **குறைந்தபட்ச இடைவெளி:** SL/TP-க்கு தற்போதைய விலையிலிருந்து இருக்க வேண்டிய குறைந்தபட்ச இடைவெளியை broker கட்டுப்படுத்தும்.

---

## 🟢 சுருக்கமான code எடுத்துக்காட்டுகள்

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# market BUY order-ஐ அனுப்புதல்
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
            print(f"[வெற்றி] பரிவர்த்தனை: #{result.deal}, விலை: {result.price}")
        else:
            print(f"[தோல்வி] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# position-ஐ மூடுதல்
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
            volume=0,  # அனைத்தையும் மூடுதல்
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[வெற்றி] Position மூடப்பட்டது")
        else:
            print(f"[தோல்வி] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Stop Loss-ஐ மாற்றுதல்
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
            take_profit=0,  # 0 TP-ஐ நீக்கும்; வைத்திருக்க அதன் தற்போதைய மதிப்பை வழங்கவும்
            price=0
        )

        result = await account.order_modify(request)
        print(f"[வெற்றி] SL {new_sl}-ஆக மாற்றப்பட்டது")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# அனுப்புவதற்கு முன் order-ஐச் சரிபார்த்தல்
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

        # trade request-ஐ உருவாக்குதல்
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # முதலில் சரிபார்த்தல்
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] Margin: ${check_result.mql_trade_check_result.margin:.2f}")

            # order-ஐ அனுப்புதல்
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=0,
                volume=0.10,
                price=0,
                slippage=20
            )

            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[வெற்றி] பரிவர்த்தனை: #{send_result.deal}")
        else:
            print(f"[INVALID] {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

```python
# margin-ஐக் கணக்கிடுதல்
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
            print(f"தேவையான margin: ${result.margin:,.2f}")
        else:
            print(f"[தோல்வி] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# முழுமையான trading workflow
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

        # 1. margin-ஐக் கணக்கிடுதல்
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] Margin: ${margin_result.margin:.2f}")

        # 2. order-ஐச் சரிபார்த்தல்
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
            print(f"[2] சரிபார்ப்பு தோல்வியடைந்தது: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] Order செல்லுபடியாகும்; பின்னர் free margin: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. order-ஐ அனுப்புதல்
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] அனுப்புதல் தோல்வியடைந்தது: {send_result.returned_code_description}")
            return

        print(f"[3] Order அனுப்பப்பட்டது! Deal: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. SL/TP சேர்க்க மாற்றுதல்
        await asyncio.sleep(1)  # சிறிது நேரம் காத்திருத்தல்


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
        print(f"[4] SL/TP சேர்க்கப்பட்டது: SL={sl:.5f}, TP={tp:.5f}")

        # 5. பின்னர் position-ஐ மூடுதல்
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] Position மூடப்பட்டது")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# தொகுதி செயல்பாடுகள்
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
        # பல position-களைத் திறத்தல்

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

        # காத்திருத்தல்...
        await asyncio.sleep(10)

        # எல்லா position-களையும் மூடுதல்
        opened = await account.opened_orders()
        for position in opened.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[மூடப்பட்டது] {position.symbol}: #{position.ticket}")

    finally:
        await account.channel.close()

asyncio.run(batch_operations())
```

---

## 📚 தொடர்புடைய பக்கங்கள்

* **Positions:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - தற்போதைய position-களைப் பெறுதல்
* **History:** [order_history](../3.%20Positions_Orders/order_history.md) - order வரலாற்றைப் பெறுதல்
* **Account:** [account_summary](../1.%20Account_Information/account_summary.md) - கணக்கின் state-ஐப் பெறுதல்
* **Prices:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - தற்போதைய விலைகளைப் பெறுதல்

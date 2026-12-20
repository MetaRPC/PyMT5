# MT5Account - အရောင်းအဝယ် လုပ်ဆောင်ချက် - အကျဉ်းချုပ်

> အရောင်းအဝယ် လုပ်၊ ပြင်၊ စီမံတယ်။ order တင်၊ position ပိတ်၊ တောင်းဆိုမှု စစ်၊ margin တွက်။

## 📁 ဒီမှာ ဘာရှိလဲ

### order လုပ်ဆောင်

* **[order_send](./order_send.md)** - market order တင်၊ သို့မဟုတ် စောင့်နေတဲ့ order တင်။
* **[order_close](./order_close.md)** - position ပိတ်၊ သို့မဟုတ် စောင့်နေတဲ့ order ဖျက်။
* **[order_modify](./order_modify.md)** - SL/TP၊ ဈေး၊ သို့မဟုတ် သက်တမ်း ကုန်ချိန် ပြင်။

### order စစ်ဆေး နဲ့ တွက်ချက်

* **[order_check](./order_check.md)** - မလုပ်ခင် order စစ်။
* **[order_calc_margin](./order_calc_margin.md)** - လိုတဲ့ margin တွက်။
* **[order_calc_profit](./order_calc_profit.md)** - ဖြစ်နိုင်တဲ့ အမြတ်/အရှုံး တွက်။

---

## 📚 အဆင့်လိုက် သင်ခန်းစာ

**မှတ်ချက်:** အရောင်းအဝယ် လုပ်ဆောင်ချက် အားလုံး က async မက်သဒ် ဖြစ်တယ်။ အသေးစိတ် ဥပမာ အတွက် မက်သဒ် စာမျက်နှာ တစ်ခုချင်း ကြည့်ပါ။

* **[order_send](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_send_HOW.md)** - order လုပ်ဆောင် ဥပမာ
* **[order_close](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_close_HOW.md)** - position ပိတ် ပုံစံ
* **[order_modify](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_modify_HOW.md)** - SL/TP ပြင် ဥပမာ
* **[order_check](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_check_HOW.md)** - order စစ် ပုံစံ
* **[order_calc_margin](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_calc_margin_HOW.md)** - margin တွက် ဥပမာ
* **[order_calc_profit](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_calc_profit_HOW.md)** - အမြတ်/အရှုံး တွက် ဥပမာ

---

## 🧭 ရိုးရိုး ရှင်းပြချက်

* **order_send** -> **position ဖွင့်** သို့မဟုတ် စောင့်နေတဲ့ order တင် (BUY, SELL, LIMIT, STOP)။
* **order_close** -> **position ပိတ်** အပြည့် သို့မဟုတ် တစ်စိတ်၊ သို့မဟုတ် စောင့်နေတဲ့ order ဖျက်။
* **order_modify** -> **SL/TP ပြောင်း** သို့မဟုတ် စောင့်နေတဲ့ order ပါရာမီတာ ပြင်။
* **order_check** -> မတင်ခင် **order စစ်** (margin၊ ပါရာမီတာ စစ်)။
* **order_calc_margin** -> စီစဉ်ထားတဲ့ အရောင်းအဝယ် အတွက် **margin တွက်**။
* **order_calc_profit** -> စီစဉ်ထားတဲ့ အရောင်းအဝယ် အတွက် **အမြတ်/အရှုံး တွက်** (အန္တရာယ်/အကျိုး သုံးသပ်)။

> မှတ်ထားရန်: **ဖွင့်** -> `order_send`၊ **ပိတ်** -> `order_close`၊ **ပြင်** -> `order_modify`၊ **စစ်** -> `order_check`၊ **margin စီစဉ်** -> `order_calc_margin`၊ **အမြတ် စီစဉ်** -> `order_calc_profit`။

---

## အမြန် ရွေး

| လိုချင်တာ | သုံးရန် | ပြန်လာတာ | အဓိက ထည့်သွင်းချက် |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| market position ဖွင့် (BUY/SELL) | `order_send` | OrderSendData | symbol, operation, volume, price |
| စောင့်နေတဲ့ order တင် (LIMIT/STOP) | `order_send` | OrderSendData | symbol, operation, volume, price |
| position အပြည့် ပိတ် | `order_close` | OrderCloseData | ticket, volume=0, slippage |
| position တစ်စိတ် ပိတ် | `order_close` | OrderCloseData | ticket, volume, slippage |
| စောင့်နေတဲ့ order ဖျက် | `order_close` | OrderCloseData | ticket, volume=0 |
| Stop Loss သို့မဟုတ် Take Profit ထည့်/ပြင် | `order_modify` | OrderModifyData | ticket, stop_loss, take_profit |
| စောင့်နေတဲ့ order ဈေး ပြောင်း | `order_modify` | OrderModifyData | ticket, price |
| မတင်ခင် order စစ် | `order_check` | OrderCheckData | MrpcMqlTradeRequest (OrderCheckRequest ထဲ) |
| စီစဉ်ထားတဲ့ အရောင်းအဝယ် အတွက် margin တွက် | `order_calc_margin` | OrderCalcMarginData | symbol, order_type, volume, open_price |
| စီစဉ်ထားတဲ့ အရောင်းအဝယ် အတွက် အမြတ်/အရှုံး တွက် | `order_calc_profit` | OrderCalcProfitData | order_type, symbol, volume, open_price, close_price |

> မှတ်ချက်: မက်သဒ် တိုင်း က `request` object လက်ခံတယ်။ နောက်ဆုံး ကော်လံ ထဲ က တန်ဖိုး တွေ က **အဲဒီ request ထဲ က အကွက်** ဖြစ်တယ်။ မက်သဒ် ကို လွတ်လပ်တဲ့ argument အနေနဲ့ ပေးတာ မဟုတ်။

---

## ℹ️ ဆက်စပ် အချက် နဲ့ သတိထားရန်

* **ပြန်ကုဒ်:** အောင်မြင်ကြောင်း အမြဲ စစ်ပါ။ order_send/close အတွက် `returned_code == 10009`၊ စစ် မက်သဒ် အတွက် `== 0`။
* **async မက်သဒ်:** အရောင်းအဝယ် လုပ်ဆောင်ချက် အားလုံး က async ဖြစ်တယ် — `await` သုံးပါ။
* **အလိုအလျောက် ပြန်ချိတ်:** မက်သဒ် အားလုံး မှာ `execute_with_reconnect` နဲ့ ပြန်ချိတ် ပါပြီးသား။
* **volume = 0:** `order_close` မှာ volume=0 ဆိုရင် position အပြည့် ပိတ်တယ်။
* **ticket:** `order_send` က `deal` (deal ID) နဲ့ `order` (order ticket) ပြန်တယ်။ **နှစ်ခု လုံး က position ticket အလိုအလျောက် မဟုတ်။** position ပြင်ဖို့ သို့မဟုတ် ပိတ်ဖို့ `opened_orders().position_infos` ကနေ `ticket` ယူပါ။
* **slippage:** market order အတွက် slippage သင့်တော်အောင် သတ်မှတ်ပါ (ဥပမာ 20 point)။
* **SL/TP = 0:** `order_modify` မှာ SL သို့မဟုတ် TP ဖယ်ဖို့ 0 သုံးပါ။
* **မတင်ခင် စစ်:** order ကြီး အတွက် `order_send` မတိုင်ခင် `order_check` အမြဲ သုံးပါ။
* **margin တွက်ချက်:** `order_check` မှာ margin ပါတယ်။ `order_calc_margin` က margin ပဲ တွက်တယ်။
* **အမြတ် တွက်ချက်:** `order_calc_profit` က အန္တရာယ်/အကျိုး သုံးသပ်ဖို့ ဖြစ်နိုင်တဲ့ အမြတ်/အရှုံး တွက်တယ်။
* **freeze level:** ဈေး နဲ့ အရမ်းနီးတဲ့ order ကို ပြင်လို့ မရ (broker သတ်မှတ်ချက်)။
* **အနည်းဆုံး အကွာ:** broker က SL/TP အတွက် လက်ရှိ ဈေး ကနေ အနည်းဆုံး အကွာ ကို ကန့်သတ်တယ်။

---

## 🟢 အတိုဆုံး ကုဒ်

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# market BUY order တင်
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
            print(f"[SUCCESS] deal: #{result.deal}, ဈေး: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# position ပိတ်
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
            volume=0,  # အားလုံး ပိတ်
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] position ပိတ်ပြီးပြီ")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Stop Loss ပြင်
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
            take_profit=0,  # 0 ဆိုရင် TP ဖယ်။ ထားချင်ရင် လက်ရှိ တန်ဖိုး ပြန်ပေး
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL ပြင်ပြီး {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# မတင်ခင် order စစ်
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

        # အရောင်းအဝယ် တောင်းဆိုမှု ဆောက်
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # အရင် စစ်
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] Margin: ${check_result.mql_trade_check_result.margin:.2f}")

            # order တင်
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=0,
                volume=0.10,
                price=0,
                slippage=20
            )

            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] deal: #{send_result.deal}")
        else:
            print(f"[INVALID] {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

```python
# margin တွက်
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
            print(f"လိုအပ်တဲ့ margin: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# အရောင်းအဝယ် လုပ်ငန်းစဉ် အပြည့်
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

        # 1. margin တွက်
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] Margin: ${margin_result.margin:.2f}")

        # 2. order စစ်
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
            print(f"[2] စစ်တာ မအောင်ဘူး: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] Order မှန်တယ်, ပြီးရင် လွတ် margin: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. order တင်
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] ပို့တာ မအောင်ဘူး: {send_result.returned_code_description}")
            return

        print(f"[3] order ပို့ပြီး! deal: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. SL/TP ထည့်ဖို့ ပြင်
        await asyncio.sleep(1)  # ခဏ စောင့်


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
        print(f"[4] SL/TP ထည့်ပြီး: SL={sl:.5f}, TP={tp:.5f}")

        # 5. နောက်မှ... position ပိတ်
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] position ပိတ်ပြီးပြီ")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# အစု လုပ်ဆောင်ချက်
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
        # position အများ ဖွင့်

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

        # စောင့်...
        await asyncio.sleep(10)

        # position အားလုံး ပိတ်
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

## 📚 နောက်ထပ် ကြည့်ရန်

* **position:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - လက်ရှိ position ယူ
* **မှတ်တမ်း:** [order_history](../3.%20Positions_Orders/order_history.md) - order မှတ်တမ်း ယူ
* **အကောင့်:** [account_summary](../1.%20Account_Information/account_summary.md) - အကောင့် အခြေအနေ ယူ
* **ဈေး:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - လက်ရှိ ဈေး ယူ

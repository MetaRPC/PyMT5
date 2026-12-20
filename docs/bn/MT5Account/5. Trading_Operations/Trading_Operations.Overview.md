# MT5Account - ট্রেডিং কার্যক্রম - সংক্ষিপ্ত বিবরণ

> ট্রেড সম্পাদন, পরিবর্তন ও পরিচালনা করুন: অর্ডার পাঠান, পজিশন বন্ধ করুন, request যাচাই করুন এবং margin হিসাব করুন।

## 📁 এখানে কী রয়েছে

### অর্ডার পাঠানো

* **[order_send](./order_send.md)** - MARKET বা পেন্ডিং অর্ডার পাঠান।
* **[order_close](./order_close.md)** - পজিশন বন্ধ করুন অথবা পেন্ডিং অর্ডার মুছে ফেলুন।
* **[order_modify](./order_modify.md)** - SL/TP, মূল্য অথবা মেয়াদ পরিবর্তন করুন।

### অর্ডার যাচাই ও গণনা

* **[order_check](./order_check.md)** - execute করার আগে অর্ডার যাচাই করুন।
* **[order_calc_margin](./order_calc_margin.md)** - প্রয়োজনীয় মার্জিন গণনা করুন।
* **[order_calc_profit](./order_calc_profit.md)** - সম্ভাব্য লাভ/ক্ষতি গণনা করুন।

---

## 📚 ধাপে ধাপে টিউটোরিয়াল

**নোট:** ট্রেডিং-সংক্রান্ত সব অপারেশন async method। বিস্তারিত উদাহরণের জন্য প্রতিটি method-এর আলাদা পৃষ্ঠা দেখুন।

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - অর্ডার পাঠানোর উদাহরণ
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - পজিশন বন্ধ করার pattern
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - SL/TP পরিবর্তনের উদাহরণ
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - অর্ডার যাচাইয়ের pattern
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - মার্জিন গণনার উদাহরণ
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - লাভ/ক্ষতি গণনার উদাহরণ

---

## 🧭 সহজ ভাষায়

* **order_send** -> **পজিশন খুলুন** অথবা পেন্ডিং অর্ডার স্থাপন করুন (BUY, SELL, LIMIT, STOP)।
* **order_close** -> **পজিশন বন্ধ করুন** সম্পূর্ণ বা আংশিকভাবে, অথবা পেন্ডিং অর্ডার মুছে ফেলুন।
* **order_modify** -> **SL/TP পরিবর্তন করুন** অথবা পেন্ডিং অর্ডারের parameter পরিবর্তন করুন।
* **order_check** -> পাঠানোর আগে **অর্ডার যাচাই করুন** (মার্জিন, parameter পরীক্ষা করুন)।
* **order_calc_margin** -> পরিকল্পিত ট্রেডের জন্য প্রয়োজনীয় **মার্জিন গণনা করুন**।
* **order_calc_profit** -> পরিকল্পিত ট্রেডের জন্য **লাভ/ক্ষতি গণনা করুন** (risk/reward বিশ্লেষণ)।

> সাধারণ নিয়ম: **খুলতে** -> `order_send`; **বন্ধ করতে** -> `order_close`; **সমন্বয় করতে** -> `order_modify`; **যাচাই করতে** -> `order_check`; **মার্জিনের পরিকল্পনা করতে** -> `order_calc_margin`; **লাভের পরিকল্পনা করতে** -> `order_calc_profit`।

---

## প্রয়োজন অনুযায়ী method বেছে নিন

| আপনার যা প্রয়োজন... | ব্যবহার করুন | যা ফেরত দেয় | প্রধান ইনপুট |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| মার্কেট পজিশন খোলা (BUY/SELL) | `order_send` | OrderSendData | symbol, operation, volume, price |
| পেন্ডিং অর্ডার স্থাপন করা (LIMIT/STOP) | `order_send` | OrderSendData | symbol, operation, volume, price |
| পজিশন সম্পূর্ণভাবে বন্ধ করা | `order_close` | OrderCloseData | ticket, volume=0, slippage |
| পজিশন আংশিকভাবে বন্ধ করা | `order_close` | OrderCloseData | ticket, volume, slippage |
| পেন্ডিং অর্ডার মুছে ফেলা | `order_close` | OrderCloseData | ticket, volume=0 |
| Stop Loss বা Take Profit যোগ/পরিবর্তন করা | `order_modify` | OrderModifyData | ticket, stop_loss, take_profit |
| পেন্ডিং অর্ডারের মূল্য পরিবর্তন করা | `order_modify` | OrderModifyData | ticket, price |
| পাঠানোর আগে অর্ডার যাচাই করা | `order_check` | OrderCheckData | MrpcMqlTradeRequest (OrderCheckRequest-এর মধ্যে) |
| পরিকল্পিত ট্রেডের জন্য মার্জিন গণনা করা | `order_calc_margin` | OrderCalcMarginData | symbol, order_type, volume, open_price |
| পরিকল্পিত ট্রেডের জন্য লাভ/ক্ষতি গণনা করা | `order_calc_profit` | OrderCalcProfitData | order_type, symbol, volume, open_price, close_price |

> নোট: প্রতিটি method একটি `request` object গ্রহণ করে; শেষ কলামের মানগুলো **সেই request-এর ভেতরের field**, method-এর পৃথক আর্গুমেন্ট নয়।

---

## ℹ️ সংশ্লিষ্ট রেফারেন্স ও সতর্কতা

* **Return code:** সফলতা যাচাই করতে সবসময় `returned_code == 10009` (order_send/close), validation method-এর জন্য `== 0` পরীক্ষা করুন।
* **Async method:** সব ট্রেডিং কার্যক্রম async - `await` ব্যবহার করুন।
* **স্বয়ংক্রিয় পুনঃসংযোগ:** সব method-এ `execute_with_reconnect`-এর মাধ্যমে বিল্ট-ইন পুনঃসংযোগ রয়েছে।
* **Volume = 0:** `order_close`-এ volume=0 মানে সম্পূর্ণ পজিশন বন্ধ করা।
* **টিকিট:** `order_send` থেকে `deal` (Deal ID) এবং `order` (অর্ডারের টিকিট) ফেরত পাওয়া যায়; **কোনোটিই স্বয়ংক্রিয়ভাবে পজিশনের টিকিট নয়**। একটি পজিশন পরিবর্তন বা বন্ধ করতে `opened_orders().position_infos` থেকে তার `ticket` পান।
* **Slippage:** MARKET অর্ডারের জন্য উপযুক্ত slippage সেট করুন (যেমন, 20 পয়েন্ট)।
* **SL/TP = 0:** `order_modify`-এ SL অথবা TP অপসারণ করতে 0 ব্যবহার করুন।
* **পাঠানোর আগে যাচাই করুন:** বড় অর্ডারের জন্য সবসময় `order_send`-এর আগে `order_check` ব্যবহার করুন।
* **মার্জিন গণনা:** `order_check` মার্জিন অন্তর্ভুক্ত করে, `order_calc_margin` শুধু মার্জিন গণনা করে।
* **লাভ গণনা:** `order_calc_profit` risk/reward বিশ্লেষণের জন্য সম্ভাব্য লাভ/ক্ষতি গণনা করে।
* **Freeze level:** মার্কেট মূল্যের খুব কাছাকাছি থাকা অর্ডার পরিবর্তন করা যায় না (ব্রোকারের সেটিংস)।
* **সর্বনিম্ন দূরত্ব:** ব্রোকার SL/TP-এর জন্য বর্তমান মূল্য থেকে সর্বনিম্ন দূরত্ব প্রয়োগ করে।

---

## 🟢 সংক্ষিপ্ত কোড উদাহরণ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# MARKET BUY অর্ডার পাঠান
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
            print(f"[SUCCESS] Deal ID: #{result.deal}, মূল্য: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# পজিশন বন্ধ করুন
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
            volume=0,  # সম্পূর্ণ বন্ধ করুন
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] পজিশন বন্ধ করা হয়েছে")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Stop Loss পরিবর্তন করুন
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
            take_profit=0,  # 0 TP অপসারণ করে; অপরিবর্তিত রাখতে এর বর্তমান মান পাস করুন
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL পরিবর্তন করে {new_sl} করা হয়েছে")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# পাঠানোর আগে অর্ডার যাচাই করুন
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

        # ট্রেড request তৈরি করুন
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # প্রথমে যাচাই করুন
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] মার্জিন: ${check_result.mql_trade_check_result.margin:.2f}")

            # অর্ডার পাঠান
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
# মার্জিন গণনা করুন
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
            print(f"প্রয়োজনীয় মার্জিন: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# সম্পূর্ণ ট্রেডিং workflow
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

        # 1. মার্জিন গণনা করুন
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] মার্জিন: ${margin_result.margin:.2f}")

        # 2. অর্ডার যাচাই করুন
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
            print(f"[2] যাচাই ব্যর্থ হয়েছে: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] অর্ডার বৈধ, অর্ডারের পর Free margin: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. অর্ডার পাঠান
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] পাঠানো ব্যর্থ হয়েছে: {send_result.returned_code_description}")
            return

        print(f"[3] অর্ডার পাঠানো হয়েছে! Deal ID: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. SL/TP যোগ করতে পরিবর্তন করুন
        await asyncio.sleep(1)  # কিছুক্ষণ অপেক্ষা করুন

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
        print(f"[4] SL/TP যোগ করা হয়েছে: SL={sl:.5f}, TP={tp:.5f}")

        # 5. পরে... পজিশন বন্ধ করুন
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] পজিশন বন্ধ করা হয়েছে")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# একাধিক symbol-এর জন্য order পরিচালনা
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
        # একাধিক পজিশন খুলুন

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

        # অপেক্ষা করুন...
        await asyncio.sleep(10)

        # সব পজিশন বন্ধ করুন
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

## 📚 আরও দেখুন

* **পজিশন:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - বর্তমান পজিশনগুলো পান
* **ইতিহাস:** [order_history](../3.%20Positions_Orders/order_history.md) - অর্ডারের ইতিহাস পান
* **অ্যাকাউন্ট:** [account_summary](../1.%20Account_Information/account_summary.md) - অ্যাকাউন্টের state পান
* **মূল্য:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - বর্তমান মূল্য পান

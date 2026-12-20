# সম্ভাব্য লাভ/ক্ষতি গণনা করা

> **Request:** পরিকল্পিত ট্রেডিং কার্যক্রমের জন্য সম্ভাব্য লাভ বা ক্ষতি গণনা করা।

**API সম্পর্কিত তথ্য:**

* **Python API:** `MT5Account.order_calc_profit(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.TradeFunctions`
* **Proto সংজ্ঞা:** `OrderCalcProfit` (`mt5-term-api-trade-functions.proto`-এ সংজ্ঞায়িত)
* **এই method-এর enum:** 1টি enum এবং 9টি constant (1টি ইনপুট)

### RPC

* **service:** `mt5_term_api.TradeFunctions`
* **method:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **নিম্ন-স্তরের client (জেনারেট করা):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 শুধু প্রয়োজনীয় তথ্য

* **এটি কী।** ট্রেড execute না করেই তার সম্ভাব্য লাভ/ক্ষতি গণনা করে।
* **কেন এটি প্রয়োজন।** ট্রেডের পরিকল্পনা করতে, risk/reward অনুপাত গণনা করতে এবং পজিশনের আকার নির্ধারণ করতে।
* **অ্যাকাউন্টের মুদ্রা।** আপনার অ্যাকাউন্টের মুদ্রায় (USD, EUR ইত্যাদি) লাভ/ক্ষতি ফেরত দেয়।

---

## 🎯 উদ্দেশ্য

এটি ব্যবহার করুন:

* ট্রেড খোলার আগে লাভ/ক্ষতি গণনা করতে
* risk/reward অনুপাত নির্ধারণ করতে
* ট্রেড থেকে বের হওয়ার কৌশল পরিকল্পনা করতে
* বিভিন্ন সিম্বলের লাভজনকতা তুলনা করতে
* বিভিন্ন লটের আকারের জন্য pip-এর মূল্য গণনা করতে
* পোর্টফোলিওর সম্ভাব্য লাভ/ক্ষতির পূর্বাভাস দিতে

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**[OrderCalcProfit - এটি কীভাবে কাজ করে](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**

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
        পরিকল্পিত ট্রেডিং কার্যক্রমের জন্য সম্ভাব্য লাভ/ক্ষতি গণনা করে।

        ফেরত দেয়:
            OrderCalcProfitData: অ্যাকাউন্টের মুদ্রায় সম্ভাব্য লাভ/ক্ষতি।
        """
```

**Request message:**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // অর্ডারের ধরন
  string symbol = 2;                  // সিম্বলের নাম
  double volume = 3;                  // লটে ট্রেডের ভলিউম
  double open_price = 4;              // প্রবেশের মূল্য
  double close_price = 5;             // প্রস্থানের মূল্য
}
```

---

## 🔽 ইনপুট

| parameter | type | বিবরণ |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request` | `OrderCalcProfitRequest` | লাভ গণনার request |
| `deadline` | `Optional[datetime]` | অপারেশনের সময়সীমা (ঐচ্ছিক) |
| `cancellation_event` | `Optional[asyncio.Event]` | request বাতিল করার জন্য event (ঐচ্ছিক) |

**OrderCalcProfitRequest-এর fields:**

| field | type | বিবরণ |
| ------------- | -------------------- | ------------------------------------ |
| `order_type` | `ENUM_ORDER_TYPE_TF` | অর্ডারের ধরন (enum) |
| `symbol` | `string` | সিম্বলের নাম (যেমন, "EURUSD") |
| `volume` | `double` | লটে ট্রেডের ভলিউম |
| `open_price` | `double` | প্রবেশের মূল্য |
| `close_price` | `double` | প্রস্থানের মূল্য |

---

## ⬆️ আউটপুট

`OrderCalcProfitData` object ফেরত দেয়।

**OrderCalcProfitData-এর fields:**

| field | type | বিবরণ |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | অ্যাকাউন্টের মুদ্রায় লাভ/ক্ষতি (ঋণাত্মক = ক্ষতি) |

---

## 🧱 সংশ্লিষ্ট enum (proto থেকে)

### `ENUM_ORDER_TYPE_TF`

অর্ডারের ধরন নির্দিষ্ট করতে `OrderCalcProfitRequest`-এ ব্যবহৃত হয়।

| Constant-এর নাম | মান | বিবরণ |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY` | 0 | MARKET BUY অর্ডার |
| `ORDER_TYPE_TF_SELL` | 1 | MARKET SELL অর্ডার |
| `ORDER_TYPE_TF_BUY_LIMIT` | 2 | BUY LIMIT পেন্ডিং অর্ডার |
| `ORDER_TYPE_TF_SELL_LIMIT` | 3 | SELL LIMIT পেন্ডিং অর্ডার |
| `ORDER_TYPE_TF_BUY_STOP` | 4 | BUY STOP পেন্ডিং অর্ডার |
| `ORDER_TYPE_TF_SELL_STOP` | 5 | SELL STOP পেন্ডিং অর্ডার |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6 | BUY STOP LIMIT পেন্ডিং অর্ডার |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | SELL STOP LIMIT পেন্ডিং অর্ডার |
| `ORDER_TYPE_TF_CLOSE_BY` | 8 | বিপরীত পজিশনের মাধ্যমে বন্ধ করা |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum-এর মান অ্যাক্সেস করুন
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---

## 🧩 নোট ও পরামর্শ

* **স্বয়ংক্রিয় পুনঃসংযোগ:** সব `MT5Account` method-এ সাময়িক gRPC error-এর বিরুদ্ধে বিল্ট-ইন সুরক্ষা রয়েছে, যা `execute_with_reconnect`-এর মাধ্যমে স্বয়ংক্রিয়ভাবে পুনঃসংযোগ স্থাপন করে।
* **Return code:** সফলতা যাচাই করতে `returned_code == 0` পরীক্ষা করুন (validation method-গুলো 10009 নয়, 0 ব্যবহার করে)।
* **ধনাত্মক/ঋণাত্মক:** ধনাত্মক profit = লাভ, ঋণাত্মক profit = ক্ষতি।
* **অ্যাকাউন্টের মুদ্রা:** ফলাফল সবসময় অ্যাকাউন্টের মুদ্রায় (USD, EUR ইত্যাদি) থাকে।
* **Spread অন্তর্ভুক্ত নয়:** এটি তাত্ত্বিক লাভ গণনা করে - Spread এবং কমিশনের কারণে প্রকৃত লাভ ভিন্ন হতে পারে।
* **পরিকল্পনার জন্য ব্যবহার করুন:** ট্রেডে প্রবেশের আগে risk/reward গণনা করার জন্য অত্যন্ত উপযোগী।
* **Pip-এর মূল্য:** আপনার লটের আকার অনুযায়ী 1 pip-এর মূল্য কত তা গণনা করতে ব্যবহার করুন।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) একটি BUY ট্রেডের জন্য লাভ গণনা করুন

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
        # EURUSD-এর 0.10 লটের BUY ট্রেডের জন্য লাভ গণনা করুন
        # প্রবেশ: 1.10000, প্রস্থান: 1.10100 (10 pip লাভ)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[PROFIT CALCULATION]")
        print(f"  প্রবেশের মূল্য: 1.10000")
        print(f"  প্রস্থানের মূল্য: 1.10100")
        print(f"  ভলিউম: 0.10 লট")
        print(f"  লাভ: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) একটি SELL ট্রেডের জন্য ক্ষতি গণনা করুন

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
        # EURUSD-এর 0.01 লটের SELL ট্রেডের জন্য ক্ষতি গণনা করুন
        # প্রবেশ: 1.10000, প্রস্থান: 1.10050 (5 pip ক্ষতি)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # মূল্য আমাদের পজিশনের বিপরীত দিকে গেছে
        )

        result = await account.order_calc_profit(request)

        print(f"[LOSS CALCULATION]")
        print(f"  প্রবেশের মূল্য: 1.10000")
        print(f"  প্রস্থানের মূল্য: 1.10050")
        print(f"  ভলিউম: 0.01 লট")
        print(f"  ক্ষতি: ${result.profit:.2f}")  # ঋণাত্মক হবে

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) Risk/reward অনুপাত গণনা করুন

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
        stop_loss = 1.09950  # 5 pip SL
        take_profit = 1.10100  # 10 pip TP

        # সম্ভাব্য ক্ষতি গণনা করুন (SL-এ পৌঁছালে)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # সম্ভাব্য লাভ গণনা করুন (TP-এ পৌঁছালে)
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
            print("[WARNING] গণনা করা ঝুঁকি 0; R:R অনুপাত গণনা করা সম্ভব নয়।")
            return

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  প্রবেশের মূল্য: {entry}")
        print(f"  SL: {stop_loss} (ঝুঁকি: ${risk:.2f})")
        print(f"  TP: {take_profit} (সম্ভাব্য লাভ: ${reward:.2f})")
        print(f"  R:R অনুপাত: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) Pip-এর মূল্য গণনা করুন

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
        # EURUSD-এর 0.10 লটের জন্য 1 pip-এর মূল্য গণনা করুন
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # 1 pip মূল্যের পরিবর্তন
        )

        result = await account.order_calc_profit(request)

        print(f"[PIP VALUE CALCULATION]")
        print(f"  সিম্বল: EURUSD")
        print(f"  ভলিউম: 0.10 লট")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) বিভিন্ন সিম্বলের লাভজনকতা তুলনা করুন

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
        print("একই পরিমাণ pip পরিবর্তন (10 pip), একই লটের আকার (0.10)")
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

### 6) ঝুঁকির ভিত্তিতে পজিশনের আকার নির্ধারণ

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
        max_risk = 100.00  # সর্বাধিক $100 ঝুঁকি
        entry = 1.10000
        stop_loss = 1.09950  # 5 pip SL

        # উপযুক্ত আকার খুঁজে পেতে বিভিন্ন লটের আকার পরীক্ষা করুন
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

            print(f"ভলিউম: {volume} লট -> ঝুঁকি: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] এমনকি সর্বনিম্ন ভলিউমও ${max_risk} সর্বাধিক ঝুঁকির সীমা অতিক্রম করে")
        else:
            print(f"\n[RECOMMENDATION] {recommended_size} লট ব্যবহার করুন সর্বাধিক ${max_risk} ঝুঁকির জন্য")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 আরও দেখুন

* [OrderCalcMargin](./order_calc_margin.md) - প্রয়োজনীয় মার্জিন গণনা করুন
* [OrderCheck](./order_check.md) - পাঠানোর আগে অর্ডার যাচাই করুন
* [OrderSend](./order_send.md) - MARKET বা পেন্ডিং অর্ডার পাঠান
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - বর্তমান মূল্য পান

# প্রয়োজনীয় মার্জিন গণনা করা

> **Request:** পরিকল্পিত ট্রেডিং কার্যক্রমের জন্য প্রয়োজনীয় মার্জিন গণনা করা।

**API সম্পর্কিত তথ্য:**

* **Python API:** `MT5Account.order_calc_margin(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.TradeFunctions`
* **Proto সংজ্ঞা:** `OrderCalcMargin` (`mt5-term-api-trade-functions.proto`-এ সংজ্ঞায়িত)
* **এই method-এর enum:** 1টি enum এবং 9টি constant (1টি ইনপুট)

### RPC

* **service:** `mt5_term_api.TradeFunctions`
* **method:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **নিম্ন-স্তরের client (জেনারেট করা):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 শুধু প্রয়োজনীয় তথ্য

* **এটি কী।** ট্রেড execute না করেই তার জন্য প্রয়োজনীয় মার্জিন গণনা করে।
* **কেন এটি প্রয়োজন।** পজিশনের আকার নির্ধারণ এবং ঝুঁকি ব্যবস্থাপনার পরিকল্পনা করার জন্য।
* **অ্যাকাউন্টের মুদ্রা।** আপনার অ্যাকাউন্টের মুদ্রায় (USD, EUR ইত্যাদি) মার্জিন ফেরত দেয়।

---

## 🎯 উদ্দেশ্য

এটি ব্যবহার করুন:

* ট্রেডিংয়ের আগে প্রয়োজনীয় মার্জিন গণনা করতে
* উপলব্ধ মার্জিন অনুযায়ী পজিশনের সর্বাধিক আকার নির্ধারণ করতে
* একাধিক পজিশনের পরিকল্পনা করতে
* ঝুঁকি ব্যবস্থাপনার হিসাব করতে
* পোর্টফোলিওর মার্জিন বিশ্লেষণ করতে
* বিভিন্ন সিম্বলের মার্জিনের প্রয়োজনীয়তা তুলনা করতে

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**[OrderCalcMargin - এটি কীভাবে কাজ করে](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_margin(
        self,
        request: trade_pb2.OrderCalcMarginRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcMarginData:
        """
        পরিকল্পিত ট্রেডিং কার্যক্রমের জন্য প্রয়োজনীয় মার্জিন গণনা করে।

        ফেরত দেয়:
            OrderCalcMarginData: অ্যাকাউন্টের মুদ্রায় প্রয়োজনীয় মার্জিন।
        """
```

**Request message:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // সিম্বলের নাম
  ENUM_ORDER_TYPE_TF order_type = 2;  // অর্ডারের ধরন
  double volume = 3;            // লটে ট্রেডের ভলিউম
  double open_price = 4;        // অর্ডার খোলার মূল্য
}
```

---

## 🔽 ইনপুট

| parameter | type | বিবরণ |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request` | `OrderCalcMarginRequest` | মার্জিন গণনার request |
| `deadline` | `Optional[datetime]` | অপারেশনের সময়সীমা (ঐচ্ছিক) |
| `cancellation_event` | `Optional[asyncio.Event]` | request বাতিল করার জন্য event (ঐচ্ছিক) |

**OrderCalcMarginRequest-এর fields:**

| field | type | বিবরণ |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol` | `string` | সিম্বলের নাম (যেমন, "EURUSD") |
| `order_type` | `ENUM_ORDER_TYPE_TF` | অর্ডারের ধরন (enum) |
| `volume` | `double` | লটে ট্রেডের ভলিউম |
| `open_price` | `double` | অর্ডার খোলার মূল্য |

---

## ⬆️ আউটপুট

মার্জিন গণনার ফলাফলসহ `OrderCalcMarginData` object ফেরত দেয়।

**OrderCalcMarginData-এর fields:**

| field | type | বিবরণ |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | অ্যাকাউন্টের মুদ্রায় প্রয়োজনীয় মার্জিন |

---

## 🧱 সংশ্লিষ্ট enum (proto থেকে)

### `ENUM_ORDER_TYPE_TF`

মার্জিন গণনার জন্য অর্ডারের ধরন নির্দিষ্ট করতে `OrderCalcMarginRequest`-এ ব্যবহৃত হয়।

| Constant-এর নাম | মান | বিবরণ |
| ----------------------------- | ----- | ------------------------------------ |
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
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# enum-এর মান অ্যাক্সেস করুন
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 নোট ও পরামর্শ

* **স্বয়ংক্রিয় পুনঃসংযোগ:** সব `MT5Account` method-এ সাময়িক gRPC error-এর বিরুদ্ধে বিল্ট-ইন সুরক্ষা রয়েছে, যা `execute_with_reconnect`-এর মাধ্যমে স্বয়ংক্রিয়ভাবে পুনঃসংযোগ স্থাপন করে।
* **অর্ডার execute করে না:** এই method শুধু মার্জিন গণনা করে, অর্ডার execute করে না।
* **একই request:** `order_send`-এর মতো অভিন্ন request structure ব্যবহার করে।
* **Leverage-এর প্রভাব:** ফলাফল সিম্বলের leverage এবং অ্যাকাউন্টের সেটিংসের ওপর নির্ভর করে।
* **Real-time গণনা:** গণনার জন্য বর্তমান মার্কেট মূল্য ব্যবহার করে।
* **order_check থেকে আলাদা:** এটি শুধু মার্জিন ফেরত দেয়, `order_check` সম্পূর্ণ অর্ডার যাচাই করে।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) একটি ট্রেডের জন্য মার্জিন গণনা করুন

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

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
        # EURUSD-এর 0.10 লটের জন্য মার্জিন গণনা করুন
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] মার্জিন গণনা:")
        print(f"  সিম্বল: EURUSD")
        print(f"  ভলিউম: 0.10 লট")
        print(f"  প্রয়োজনীয় মার্জিন: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) বিভিন্ন সিম্বলের মার্জিন তুলনা করুন

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.10

    try:
        print(f"{volume} লটের জন্য প্রয়োজনীয় মার্জিন:\n")
        print(f"{'সিম্বল':<10} {'মার্জিন':<15}")
        print("-" * 30)

        for symbol in symbols:
            # মার্জিন প্রকৃত মূল্য এবং সিম্বলের specification-এর ওপর নির্ভর করে:
            # নির্দিষ্ট মূল্যের পরিবর্তে বর্তমান quote ব্যবহার করুন।
            tick = await account.symbol_info_tick(symbol)

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)
            print(f"{symbol:<10} ${result.margin:>12,.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_margin())
```

### 3) পজিশনের সর্বাধিক আকার গণনা করুন

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """Free margin-এর X% ব্যবহার করে পজিশনের সর্বাধিক আকার গণনা করুন"""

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
        # উপলব্ধ মার্জিন পান
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"পজিশনের সর্বাধিক আকার গণনা করা হচ্ছে {symbol}-এর জন্য:")
        print(f"  Free margin: ${summary.account_margin_free:,.2f}")
        print(f"  ব্যবহার করা হচ্ছে {margin_percent}% = ${available_margin:,.2f}\n")

        # মার্জিন সিম্বলের প্রকৃত মূল্যের ওপর নির্ভর করে; বর্তমান quote ব্যবহার করুন।
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # সর্বাধিক ভলিউমের জন্য binary search
        min_vol = 0.01
        max_vol = 100.0
        best_volume = 0.01

        while max_vol - min_vol > 0.01:
            test_volume = (min_vol + max_vol) / 2

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=test_volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            if result.margin <= available_margin:
                best_volume = test_volume
                min_vol = test_volume
            else:
                max_vol = test_volume

        print(f"[RESULT] পজিশনের সর্বাধিক আকার: {best_volume:.2f} লট")

        # চূড়ান্ত গণনা যাচাই করুন
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )

        final_result = await account.order_calc_margin(final_req)

        print(f"  প্রয়োজনীয় মার্জিন: ${final_result.margin:,.2f}")
        print(f"  মার্জিনের ব্যবহার: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) পোর্টফোলিওর মার্জিন গণনা

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def portfolio_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # পরিকল্পিত পোর্টফোলিও
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # অ্যাকাউন্টের বর্তমান state পান
        summary = await account.account_summary()

        print(f"পোর্টফোলিওর মার্জিন বিশ্লেষণ\n")
        print(f"বর্তমান state:")
        print(f"  ব্যালেন্স: ${summary.account_balance:,.2f}")
        print(f"  Free margin: ${summary.account_margin_free:,.2f}\n")

        print(f"পরিকল্পিত ট্রেড:")
        print(f"{'সিম্বল':<10} {'ভলিউম':<10} {'মার্জিন':<15}")
        print("-" * 40)

        total_margin = 0.0

        for symbol, volume in trades:
            tick = await account.symbol_info_tick(symbol)
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)

            print(f"{symbol:<10} {volume:<10.2f} ${result.margin:>12,.2f}")
            total_margin += result.margin

        print("-" * 40)
        print(f"{'মোট':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # উপলব্ধ মার্জিনের মধ্যে পোর্টফোলিওটি রাখা সম্ভব কি না পরীক্ষা করুন
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] পোর্টফোলিওর জন্য পর্যাপ্ত মার্জিন রয়েছে!")
            print(f"  মার্জিনের ব্যবহার: {usage_percent:.1f}%")
            print(f"  অবশিষ্ট Free margin: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] অপর্যাপ্ত মার্জিন!")
            print(f"  প্রয়োজনীয়: ${total_margin:,.2f}")
            print(f"  উপলব্ধ: ${summary.account_margin_free:,.2f}")
            print(f"  ঘাটতি: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) মার্জিনের ব্যবহার অনুযায়ী পজিশনের আকার নির্ধারণ

> **নোট:** প্রয়োজনীয় মার্জিন ট্রেডের সর্বাধিক ক্ষতি **নয়**। এই উদাহরণে Balance-এর শতাংশ হিসেবে **মার্জিনের ব্যবহার** সীমিত করা হয়েছে; প্রকৃত ঝুঁকি (Stop Loss পর্যন্ত সম্ভাব্য ক্ষতি) অনুযায়ী পজিশনের আকার নির্ধারণ করতে আপনার SL মূল্যসহ `order_calc_profit` ব্যবহার করুন।

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """Balance-এর X%-এ মার্জিনের ব্যবহার সীমিত করে পজিশনের আকার নির্ধারণ করুন"""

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
        # অ্যাকাউন্টের Balance পান
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # মার্জিন সিম্বলের প্রকৃত মূল্যের ওপর নির্ভর করে; বর্তমান quote ব্যবহার করুন।
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"মার্জিনের ব্যবহার অনুযায়ী পজিশনের আকার নির্ধারণ {symbol}-এর জন্য:")
        print(f"  অ্যাকাউন্টের ব্যালেন্স: ${summary.account_balance:,.2f}")
        print(f"  মার্জিনের সর্বাধিক ব্যবহার: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # বিভিন্ন ভলিউম পরীক্ষা করুন
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'ভলিউম':<10} {'মার্জিন':<15} {'ব্যালেন্সের %':<15}")
        print("-" * 45)

        for volume in volumes:
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            margin_percent = (result.margin / summary.account_balance) * 100

            status = "[OK]" if margin_percent <= max_margin_percent else "[OVER]"

            print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")

    finally:
        await account.channel.close()

asyncio.run(margin_based_sizing("EURUSD", max_margin_percent=20.0))
```

### 6) মার্জিন গণনার helper ক্লাস

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # গণনার ফলাফল cache-এ সংরক্ষণ করুন

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """Caching সহ মার্জিন পান"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # মার্জিন সিম্বলের প্রকৃত মূল্যের ওপর নির্ভর করে; বর্তমান quote ব্যবহার করুন।
        tick = await self.account.symbol_info_tick(symbol)

        request = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=order_type,
            volume=volume,
            open_price=tick.ask
        )

        result = await self.account.order_calc_margin(request)

        self.cache[cache_key] = result.margin
        return result.margin

    async def get_leverage_ratio(self, symbol: str, volume: float = 1.0,
                                 contract_size: float = 100000):
        """সিম্বলের কার্যকর leverage গণনা করুন।

        contract_size হলো সিম্বলের চুক্তির আকার (100000 শুধু স্ট্যান্ডার্ড
        FX পেয়ারের জন্য); অন্যান্য ইন্সট্রুমেন্টের ক্ষেত্রে সিম্বলের প্রকৃত চুক্তির আকার পাস করুন।
        """
        # বর্তমান মূল্য (symbol_info_tick সরাসরি tick ফেরত দেয়)
        tick = await self.account.symbol_info_tick(symbol)

        # প্রদত্ত ভলিউমের জন্য মার্জিন গণনা করুন
        margin = await self.get_margin(symbol, volume)

        # Contract-এর মূল্য = price * contract_size * volume
        contract_value = tick.ask * contract_size * volume

        leverage = contract_value / margin if margin > 0 else 0

        return leverage

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    calc = MarginCalculator(account)

    try:
        # মার্জিন গণনা করুন
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"EURUSD-এর 0.10 লটের জন্য মার্জিন: ${margin:,.2f}")

        # Leverage গণনা করুন
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"কার্যকর leverage: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 আরও দেখুন

* [OrderCheck](./order_check.md) - সম্পূর্ণ অর্ডার যাচাই (মার্জিনসহ)
* [OrderCalcProfit](./order_calc_profit.md) - সম্ভাব্য লাভ/ক্ষতি গণনা করুন
* [OrderSend](./order_send.md) - অর্ডার execute করুন
* [AccountSummary](../1.%20Account_Information/account_summary.md) - অ্যাকাউন্টের মার্জিন সম্পর্কিত তথ্য পান

# market သို့မဟုတ် စောင့်နေတဲ့ order တင်ခြင်း

> **တောင်းဆိုမှု:** market order သို့မဟုတ် စောင့်နေတဲ့ order ကို အရောင်းအဝယ် server ဆီ တင်တယ်။

**API အချက်အလက်:**

* **Python API:** `MT5Account.order_send(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.TradingHelper`
* **proto သတ်မှတ်ချက်:** `OrderSend` (`mt5-term-api-trading-helper.proto` မှာ သတ်မှတ်ထားတယ်)
* **ဒီ မက်သဒ် ထဲ က enum:** enum 2 ခု၊ ကိန်းသေ 13 ခု (ထည့်သွင်း 2)

### RPC

* **service:** `mt5_term_api.TradingHelper`
* **မက်သဒ်:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 အဓိက အချက်

* **ဘာလဲ.** market order သို့မဟုတ် စောင့်နေတဲ့ order ကို MT5 အရောင်းအဝယ် server ဆီ တင်တယ်။
* **ဘာလို့ လိုသလဲ.** position ဖွင့်ဖို့ နဲ့ စောင့်နေတဲ့ order တင်ဖို့ အဓိက မက်သဒ်။
* **အောင်မြင် ကုဒ်.** ပြန်ကုဒ် 10009 ဆိုရင် အောင်မြင်တယ်။

---

## 🎯 ရည်ရွယ်ချက်

သုံးပါ:

* market position ဖွင့် (BUY သို့မဟုတ် SELL)
* စောင့်နေတဲ့ order တင် (LIMIT, STOP, STOP_LIMIT)
* Stop Loss နဲ့ Take Profit အဆင့် သတ်မှတ်
* order သက်တမ်း ကုန်ချိန် သတ်မှတ်
* order မှတ်ချက် နဲ့ magic နံပါတ် ထည့်

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**[OrderSend - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        market order သို့မဟုတ် pending order ကို အရောင်းအဝယ် server ဆီ async ပို့တယ်။

        Returns:
            OrderSendData: deal/order အတည်ပြုချက် ပါတဲ့ အဖြေ။
        """
```

**တောင်းဆိုမှု စာ:**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // Trading symbol
  TMT5_ENUM_ORDER_TYPE operation = 2;            // Order type (BUY, SELL, BUY_LIMIT, etc.)
  double volume = 3;                             // Order volume in lots
  double price = 4;                              // Order price (for pending orders)
  uint64 slippage = 5;                           // Max slippage in points
  double stop_loss = 6;                          // Stop loss price (optional)
  double take_profit = 7;                        // Take profit price (optional)
  string comment = 8;                            // Order comment
  uint64 expert_id = 9;                          // Expert Advisor ID (magic number)
  double stop_limit_price = 10;                  // Stop limit price (for STOP_LIMIT orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // Expiration type (GTC, DAY, etc.)
  google.protobuf.Timestamp expiration_time = 12;       // Expiration time
}
```

---

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | order တောင်းဆိုမှု (အပေါ်က အကွက် တွေ ကို ကြည့်) |
| `deadline`           | `Optional[datetime]`           | လုပ်ဆောင်ချက် အတွက် deadline (ထည့်စရာ မလို) |
| `cancellation_event` | `Optional[asyncio.Event]`      | တောင်းဆိုမှု ပယ်ဖျက်ဖို့ event (ထည့်စရာ မလို) |

---

## ⬆️ ရလဒ်

`OrderSendData` object ပြန်တယ်။

**OrderSendData အကွက်:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | ပြန်ကုဒ် (10009 = အောင်မြင်) |
| `deal`                        | `uint32`  | deal ticket (market order အတွက်) |
| `order`                       | `uint32`  | order ticket (စောင့်နေတဲ့ order အတွက်) |
| `volume`                      | `double`  | လုပ်ဆောင်ပြီး ပမာဏ |
| `price`                       | `double`  | လုပ်ဆောင် ဈေး |
| `bid`                         | `double`  | လက်ရှိ bid ဈေး |
| `ask`                         | `double`  | လက်ရှိ ask ဈေး |
| `comment`                     | `string`  | broker မှတ်ချက် |
| `request_id`                  | `uint32`  | တောင်းဆိုမှု ID |
| `ret_code_external`           | `uint64`  | ပြင်ပ ပြန်ကုဒ် |
| `returned_string_code`        | `string`  | စာသား ပြန်ကုဒ် |
| `returned_code_description`   | `string`  | ပြန်ကုဒ် ဖော်ပြချက် |

---

## 🧱 ဆက်စပ် enum (proto က)

### `TMT5_ENUM_ORDER_TYPE`

`OrderSendRequest` မှာ order အမျိုးအစား သတ်မှတ်ဖို့ သုံးတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | market ဝယ် order |
| `TMT5_ORDER_TYPE_SELL`            | 1     | market ရောင်း order |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | စောင့်နေတဲ့ buy limit order |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | စောင့်နေတဲ့ sell limit order |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | စောင့်နေတဲ့ buy stop order |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | စောင့်နေတဲ့ sell stop order |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | စောင့်နေတဲ့ buy stop limit order |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | စောင့်နေတဲ့ sell stop limit order |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | ဆန့်ကျင် position နဲ့ ပိတ် |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# enum တန်ဖိုး ယူ
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

`OrderSendRequest` မှာ order သက်တမ်း သတ်မှတ်ဖို့ သုံးတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | ပယ်တဲ့အထိ အကျုံးဝင် |
| `TMT5_ORDER_TIME_DAY`           | 1     | လက်ရှိ အရောင်းအဝယ် နေ့ ကုန်တဲ့အထိ |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | သတ်မှတ် ရက် အထိ |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | သတ်မှတ် နေ့ အထိ |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# enum တန်ဖိုး ယူ
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** `MT5Account` မက်သဒ် အားလုံး မှာ ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **ပြန်ကုဒ်:** အောင်မြင်ကြောင်း စစ်ဖို့ `returned_code == 10009` ကို အမြဲ စစ်ပါ။
* **market နဲ့ စောင့်နေတဲ့:** market order အတွက် operation 0 (BUY) သို့မဟုတ် 1 (SELL) သုံးပါ။ အခြား ကုဒ် က စောင့်နေတဲ့ order အတွက်။
* **slippage:** ဈေး ရွေ့နိုင်အောင် market order အတွက် slippage သင့်တော်အောင် သတ်မှတ်ပါ။
* **ပမာဏ:** ပမာဏ ကို lot နဲ့ သတ်မှတ်တယ် (ဥပမာ 0.01 = micro lot 1)။
* **SL/TP:** order တင်စဉ် သတ်မှတ်နိုင်တယ်၊ နောက်မှ လည်း ပြင်နိုင်တယ်။
* **magic နံပါတ်:** EA က order ခွဲခြားဖို့ `expert_id` သုံးပါ။
* **ရလဒ် (deal/order):** `order_send` က `deal` (deal ID) နဲ့ `order` (စောင့်နေတဲ့ order ticket) ပြန်တယ်။ ရလာတဲ့ **position** ကို ပြင်ဖို့ သို့မဟုတ် ပိတ်ဖို့ `deal` ကို position ticket အနေနဲ့ မသုံးပါနဲ့။ ticket ကို `opened_orders().position_infos` ကနေ ယူပါ။
* **စစ်ဆေးမှု:** order စစ်ဖို့ မတင်ခင် `order_check` သုံးပါ။

---

## 🔗 ဥပမာ

### 1) market BUY order တင်ခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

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
        # market BUY order တောင်းဆိုမှု ဆောက်
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lot (micro lot 1)
            price=0,      # market order ဆိုရင် 0
            slippage=20,  # slippage အများဆုံး point 20
            stop_loss=0,  # SL မပါ
            take_profit=0,  # TP မပါ
            comment="Market BUY",
            expert_id=12345
        )

        # order တင်
        result = await account.order_send(request)

        # ရလဒ် စစ်
        if result.returned_code == 10009:
            print(f"[SUCCESS] order လုပ်ပြီး!")
            print(f"  deal: #{result.deal}")
            print(f"  volume: {result.volume}")
            print(f"  ဈေး: {result.price}")
            print(f"  bid: {result.bid}, ask: {result.ask}")
        else:
            print(f"[FAILED] code: {result.returned_code}")
            print(f"  ဖော်ပြချက်: {result.returned_code_description}")
            print(f"  မှတ်ချက်: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) SL/TP ပါ market order တင်ခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # အရင် လက်ရှိ ဈေး ယူ
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # SL/TP အဆင့် တွက် (pip 50)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # အောက် pip 50
        tp_price = current_ask + (50 * pip_size)  # အပေါ် pip 50

        # SL/TP ပါတဲ့ BUY order ဆောက်
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY with SL/TP",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] SL/TP ပါတဲ့ order လုပ်ပြီး!")
            print(f"  ဝင်ဈေး: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) စောင့်နေတဲ့ BUY LIMIT order တင်ခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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
        # လက်ရှိ ဈေး ယူ
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # လက်ရှိ ဈေး အောက် pip 20 မှာ BUY LIMIT တင်
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # BUY LIMIT order ဆောက်
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # စောင့်နေတဲ့ order မှာ မသုံး
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY LIMIT order တင်ပြီး!")
            print(f"  order: #{result.order}")
            print(f"  ဈေး: {limit_price:.5f}")
            print(f"  လက်ရှိ: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) သက်တမ်း ကုန်ချိန် ပါ BUY STOP order တင်ခြင်း

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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
        # လက်ရှိ ဈေး ယူ
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # လက်ရှိ ဈေး အပေါ် pip 20 မှာ BUY STOP တင်
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # သက်တမ်း ကုန်ချိန် ကို နာရီ 1 ကြာ မှာ ထား
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # BUY STOP order ဆောက်
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP 1h expiry",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY STOP order တင်ပြီး!")
            print(f"  order: #{result.order}")
            print(f"  ဈေး: {stop_price:.5f}")
            print(f"  သက်တမ်းကုန်: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) အမှား ကိုင်တွယ် နဲ့ order အများ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "EUR order"),
        ("GBPUSD", 0.01, "GBP order"),
        ("USDJPY", 0.01, "JPY order"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: Deal #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[FAIL] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[ERROR] {symbol}: {e}")

        print(f"\n[SUMMARY] အောင်တယ်: {successful}, မအောင်ဘူး: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) ပြန်ကြိုးစား နည်း ပါတဲ့ order

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # စက္ကန့်

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="Order with retry",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[ကြိုးစားချက် {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCESS] order လုပ်ပြီး၊ ကြိုးစားချက် {attempt}!")
                print(f"  deal: #{result.deal}")
                print(f"  ဈေး: {result.price}")
                break
            else:
                print(f"[FAILED] code: {result.returned_code}")
                print(f"  ဖော်ပြချက်: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  ပြန်ကြိုးစားမယ် {retry_delay} စက္ကန့်...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  ပြန်ကြိုးစားခွင့် ကုန်ပြီ။ လက်လျှော့တယ်။")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [OrderCheck](./order_check.md) - မတင်ခင် order စစ်
* [OrderModify](./order_modify.md) - ရှိပြီး order ပြင်
* [OrderClose](./order_close.md) - position ပိတ်
* [OrderCalcMargin](./order_calc_margin.md) - လိုတဲ့ margin တွက်
* [OrderCalcProfit](./order_calc_profit.md) - ဖြစ်နိုင်တဲ့ အမြတ်/အရှုံး တွက်

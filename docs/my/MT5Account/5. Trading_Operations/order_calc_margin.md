# လိုတဲ့ margin တွက်ခြင်း

> **တောင်းဆိုမှု:** စီစဉ်ထားတဲ့ အရောင်းအဝယ် အတွက် လိုတဲ့ margin တွက်တယ်။

**API အချက်အလက်:**

* **Python API:** `MT5Account.order_calc_margin(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.TradeFunctions`
* **proto သတ်မှတ်ချက်:** `OrderCalcMargin` (`mt5-term-api-trade-functions.proto` မှာ သတ်မှတ်ထားတယ်)
* **ဒီ မက်သဒ် ထဲ က enum:** enum 1 ခု၊ ကိန်းသေ 9 ခု (ထည့်သွင်း 1)

### RPC

* **service:** `mt5_term_api.TradeFunctions`
* **မက်သဒ်:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 အဓိက အချက်

* **ဘာလဲ.** အရောင်းအဝယ် မလုပ်ဘဲ လိုတဲ့ margin တွက်တယ်။
* **ဘာလို့ လိုသလဲ.** position အရွယ် နဲ့ အန္တရာယ် စီမံ ကို စီစဉ်ဖို့။
* **အကောင့် ငွေကြေး.** margin ကို အကောင့် ငွေကြေး နဲ့ ပြန်တယ် (USD, EUR စသဖြင့်)။

---

## 🎯 ရည်ရွယ်ချက်

သုံးပါ:

* အရောင်းအဝယ် မလုပ်ခင် လိုတဲ့ margin တွက်
* ရတဲ့ margin အတွက် အများဆုံး position အရွယ် သတ်မှတ်
* position အများ စီစဉ်
* အန္တရာယ် စီမံ တွက်ချက်
* အစု margin သုံးသပ်
* symbol အများ ရဲ့ လိုတဲ့ margin နှိုင်း

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**[OrderCalcMargin - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_calc_margin_HOW.md)**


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
        စီစဉ်ထားတဲ့ အရောင်းအဝယ် အတွက် လိုအပ်တဲ့ margin ကို တွက်တယ်။

        Returns:
            OrderCalcMarginData: အကောင့် ငွေကြေး နဲ့ လိုအပ်တဲ့ margin။
        """
```

**တောင်းဆိုမှု စာ:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Symbol name
  ENUM_ORDER_TYPE_TF order_type = 2;  // Order type
  double volume = 3;            // Trade volume in lots
  double open_price = 4;        // Order open price
}
```

---

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | margin တွက် တောင်းဆိုမှု |
| `deadline`           | `Optional[datetime]`           | လုပ်ဆောင်ချက် အတွက် deadline (ထည့်စရာ မလို) |
| `cancellation_event` | `Optional[asyncio.Event]`      | တောင်းဆိုမှု ပယ်ဖျက်ဖို့ event (ထည့်စရာ မလို) |

**OrderCalcMarginRequest အကွက်:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | symbol အမည် (ဥပမာ "EURUSD") |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | order အမျိုးအစား (enum) |
| `volume`     | `double`                | lot နဲ့ အရောင်းအဝယ် ပမာဏ |
| `open_price` | `double`                | order ဖွင့် ဈေး |

---

## ⬆️ ရလဒ်

`OrderCalcMarginData` object ပြန်တယ်။ margin တွက်ချက် ပါတယ်။

**OrderCalcMarginData အကွက်:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | အကောင့် ငွေကြေး နဲ့ လိုတဲ့ margin |

---

## 🧱 ဆက်စပ် enum (proto က)

### `ENUM_ORDER_TYPE_TF`

`OrderCalcMarginRequest` မှာ margin တွက်ဖို့ order အမျိုးအစား သတ်မှတ်ဖို့ သုံးတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | market ဝယ် order |
| `ORDER_TYPE_TF_SELL`          | 1     | market ရောင်း order |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | စောင့်နေတဲ့ buy limit order |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | စောင့်နေတဲ့ sell limit order |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | စောင့်နေတဲ့ buy stop order |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | စောင့်နေတဲ့ sell stop order |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | စောင့်နေတဲ့ buy stop limit order |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | စောင့်နေတဲ့ sell stop limit order |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | ဆန့်ကျင် position နဲ့ ပိတ် |

**သုံးပုံ:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# enum တန်ဖိုး ယူ
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** `MT5Account` မက်သဒ် အားလုံး မှာ ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **မလုပ်ဆောင်:** ဒီ မက်သဒ် က margin ပဲ တွက်တယ်။ order မလုပ်ဆောင်။
* **တောင်းဆိုမှု တူ:** `order_send` နဲ့ တောင်းဆိုမှု ပုံစံ တူတယ်။
* **leverage သက်ရောက်:** ရလဒ် က symbol leverage နဲ့ အကောင့် သတ်မှတ်ချက် အပေါ် မူတည်တယ်။
* **ချက်ချင်း ရောက်လာတဲ တွက်ချက်:** တွက်ဖို့ လက်ရှိ ဈေး ကို သုံးတယ်။
* **order_check နဲ့ မတူ:** ဒါ က margin ပဲ ပြန်တယ်။ `order_check` က order အပြည့် စစ်တယ်။

---

## 🔗 ဥပမာ

### 1) အရောင်းအဝယ် တစ်ခု အတွက် margin တွက်ခြင်း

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
        # 0.10 lot EURUSD အတွက် margin တွက်
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] margin တွက်ချက်မှု:")
        print(f"  symbol: EURUSD")
        print(f"  volume: 0.10 lots")
        print(f"  လိုအပ်တဲ့ margin: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) symbol အများ margin နှိုင်းခြင်း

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
        print(f"lot {volume} အတွက် လိုတဲ့ margin:\n")
        print(f"{'Symbol':<10} {'Margin':<15}")
        print("-" * 30)

        for symbol in symbols:
            # margin က ဈေး အမှန် နဲ့ symbol သတ်မှတ်ချက် ပေါ် မူတည်တယ်။
            # ပုံသေ ဈေး မဟုတ်၊ လက်ရှိ ဈေး သုံး။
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

### 3) အများဆုံး position အရွယ် တွက်ခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """လွတ် margin ရဲ့ X% နဲ့ position အရွယ် အများဆုံး တွက်တယ်။"""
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
        # ရနိုင်တဲ့ margin ယူ
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"{symbol} အတွက် position အများဆုံး တွက်နေတယ်:")
        print(f"  လွတ် margin: ${summary.account_margin_free:,.2f}")
        print(f"  သုံးနေတာ {margin_percent}% = ${available_margin:,.2f}\n")

        # margin က symbol ရဲ့ ဈေး အမှန် ပေါ် မူတည်တယ်။ လက်ရှိ ဈေး သုံး။
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # အများဆုံး volume ကို binary search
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

        print(f"[RESULT] position အရွယ် အများဆုံး: {best_volume:.2f} lots")

        # နောက်ဆုံး တွက်ချက် အတည်ပြု
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  လိုအပ်တဲ့ margin: ${final_result.margin:,.2f}")
        print(f"  margin သုံးမှု: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) အစု margin တွက်ချက်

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

    # စီစဉ်ထားတဲ့ portfolio
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # အကောင့် လက်ရှိ အခြေအနေ ယူ
        summary = await account.account_summary()

        print(f"portfolio margin သုံးသပ်ချက်\n")
        print(f"လက်ရှိ အခြေအနေ:")
        print(f"  balance: ${summary.account_balance:,.2f}")
        print(f"  လွတ် margin: ${summary.account_margin_free:,.2f}\n")

        print(f"စီစဉ်ထားတဲ့ အရောင်းအဝယ်:")
        print(f"{'Symbol':<10} {'Volume':<10} {'Margin':<15}")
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
        print(f"{'စုစုပေါင်း':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # portfolio ဝင်ဆံ့လား စစ်
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] portfolio အံကိုက်တယ်!")
            print(f"  margin သုံးမှု: {usage_percent:.1f}%")
            print(f"  ကျန်တဲ့ လွတ် margin: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] margin မလုံလောက်ဘူး!")
            print(f"  လိုအပ်တာ: ${total_margin:,.2f}")
            print(f"  ရနိုင်တာ: ${summary.account_margin_free:,.2f}")
            print(f"  လိုငွေ: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) margin သုံးနှုန်း နဲ့ position အရွယ်

> **မှတ်ချက်:** လိုတဲ့ margin က အရောင်းအဝယ် ရဲ့ အများဆုံး အရှုံး **မဟုတ်**။ ဒီ ဥပမာ က balance ရဲ့ ရာခိုင်နှုန်း အနေနဲ့ **margin သုံးနှုန်း** ကို ကန့်သတ်တယ်။ တကယ့် အန္တရာယ် (Stop Loss အထိ ဖြစ်နိုင်တဲ့ အရှုံး) နဲ့ အရွယ် သတ်မှတ်ဖို့ SL ဈေး နဲ့ `order_calc_profit` သုံးပါ။

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """margin သုံးမှု ကို balance ရဲ့ X% မှာ ကန့်ပြီး position အရွယ် တွက်တယ်။"""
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
        # အကောင့် balance ယူ
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # margin က symbol ရဲ့ ဈေး အမှန် ပေါ် မူတည်တယ်။ လက်ရှိ ဈေး သုံး။
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"{symbol} အတွက် margin သုံးမှု အလိုက် position အရွယ်:")
        print(f"  အကောင့် balance: ${summary.account_balance:,.2f}")
        print(f"  margin သုံးမှု အများဆုံး: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # volume အမျိုးမျိုး စမ်း
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'Volume':<10} {'Margin':<15} {'balance ရဲ့ %':<15}")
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

### 6) margin တွက် အကူ class

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # တွက်ချက် cache

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """cache နဲ့ margin ယူတယ်။"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # margin က symbol ရဲ့ ဈေး အမှန် ပေါ် မူတည်တယ်။ လက်ရှိ ဈေး သုံး။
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
        """symbol ရဲ့ ထိရောက်တဲ့ leverage ကို တွက်တယ်။

        contract_size က symbol ရဲ့ contract size (ပုံမှန် FX pair အတွက် 100000 ပဲ)။
        တခြား ကိရိယာ ဆိုရင် symbol ရဲ့ တကယ့် contract size ကို ပေးပါ။
        """
        # လက်ရှိ ဈေး (symbol_info_tick က tick ကို တိုက်ရိုက် ပြန်တယ်)
        tick = await self.account.symbol_info_tick(symbol)

        # ပေးထားတဲ့ volume အတွက် margin တွက်
        margin = await self.get_margin(symbol, volume)

        # contract တန်ဖိုး = price * contract_size * volume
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
        # margin တွက်
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"margin 0.10 lots EURUSD: ${margin:,.2f}")

        # leverage တွက်
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"ထိရောက်တဲ့ leverage: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [OrderCheck](./order_check.md) - order အပြည့် စစ် (margin ပါ)
* [OrderCalcProfit](./order_calc_profit.md) - ဖြစ်နိုင်တဲ့ အမြတ်/အရှုံး တွက်
* [OrderSend](./order_send.md) - order လုပ်ဆောင်
* [AccountSummary](../1.%20Account_Information/account_summary.md) - အကောင့် margin အချက် ယူ

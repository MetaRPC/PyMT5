# ဖြစ်နိုင်တဲ့ အမြတ်/အရှုံး တွက်ခြင်း

> **တောင်းဆိုမှု:** စီစဉ်ထားတဲ့ အရောင်းအဝယ် အတွက် ဖြစ်နိုင်တဲ့ အမြတ် သို့မဟုတ် အရှုံး တွက်တယ်။

**API အချက်အလက်:**

* **Python API:** `MT5Account.order_calc_profit(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.TradeFunctions`
* **proto သတ်မှတ်ချက်:** `OrderCalcProfit` (`mt5-term-api-trade-functions.proto` မှာ သတ်မှတ်ထားတယ်)
* **ဒီ မက်သဒ် ထဲ က enum:** enum 1 ခု၊ ကိန်းသေ 9 ခု (ထည့်သွင်း 1)

### RPC

* **service:** `mt5_term_api.TradeFunctions`
* **မက်သဒ်:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 အဓိက အချက်

* **ဘာလဲ.** အရောင်းအဝယ် မလုပ်ဘဲ ဖြစ်နိုင်တဲ့ အမြတ်/အရှုံး တွက်တယ်။
* **ဘာလို့ လိုသလဲ.** အရောင်းအဝယ် စီစဉ်၊ အန္တရာယ်/အကျိုး အချိုး တွက်၊ position အရွယ် သတ်မှတ်။
* **အကောင့် ငွေကြေး.** အမြတ်/အရှုံး ကို အကောင့် ငွေကြေး နဲ့ ပြန်တယ် (USD, EUR စသဖြင့်)။

---

## 🎯 ရည်ရွယ်ချက်

သုံးပါ:

* အရောင်းအဝယ် မဖွင့်ခင် အမြတ်/အရှုံး တွက်
* အန္တရာယ်/အကျိုး အချိုး သတ်မှတ်
* ထွက် နည်း စီစဉ်
* symbol အများ ရဲ့ အမြတ် နှိုင်း
* lot အရွယ် အမျိုးမျိုး အတွက် pip တန်ဖိုး တွက်
* အစု အမြတ်/အရှုံး ခန့်မှန်း

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**[OrderCalcProfit - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_calc_profit_HOW.md)**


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
        စီစဉ်ထားတဲ့ အရောင်းအဝယ် အတွက် ဖြစ်နိုင်တဲ့ အမြတ်/အရှုံး ကို တွက်တယ်။

        Returns:
            OrderCalcProfitData: အကောင့် ငွေကြေး နဲ့ ဖြစ်နိုင်တဲ့ အမြတ်/အရှုံး။
        """
```

**တောင်းဆိုမှု စာ:**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // Order type
  string symbol = 2;                  // Symbol name
  double volume = 3;                  // Trade volume in lots
  double open_price = 4;              // Entry price
  double close_price = 5;             // Exit price
}
```

---

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | အမြတ် တွက် တောင်းဆိုမှု |
| `deadline`           | `Optional[datetime]`           | လုပ်ဆောင်ချက် အတွက် deadline (ထည့်စရာ မလို) |
| `cancellation_event` | `Optional[asyncio.Event]`      | တောင်းဆိုမှု ပယ်ဖျက်ဖို့ event (ထည့်စရာ မလို) |

**OrderCalcProfitRequest အကွက်:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | order အမျိုးအစား (enum) |
| `symbol`      | `string`             | symbol အမည် (ဥပမာ "EURUSD") |
| `volume`      | `double`             | lot နဲ့ အရောင်းအဝယ် ပမာဏ |
| `open_price`  | `double`             | ဝင် ဈေး |
| `close_price` | `double`             | ထွက် ဈေး |

---

## ⬆️ ရလဒ်

`OrderCalcProfitData` object ပြန်တယ်။

**OrderCalcProfitData အကွက်:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | အကောင့် ငွေကြေး နဲ့ အမြတ်/အရှုံး (အနုတ် = အရှုံး) |

---

## 🧱 ဆက်စပ် enum (proto က)

### `ENUM_ORDER_TYPE_TF`

`OrderCalcProfitRequest` မှာ order အမျိုးအစား သတ်မှတ်ဖို့ သုံးတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | market ဝယ် order |
| `ORDER_TYPE_TF_SELL`        | 1     | market ရောင်း order |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | စောင့်နေတဲ့ buy limit order |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | စောင့်နေတဲ့ sell limit order |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | စောင့်နေတဲ့ buy stop order |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | စောင့်နေတဲ့ sell stop order |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | စောင့်နေတဲ့ buy stop limit order |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | စောင့်နေတဲ့ sell stop limit order |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | ဆန့်ကျင် position နဲ့ ပိတ် |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum တန်ဖိုး ယူ
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** `MT5Account` မက်သဒ် အားလုံး မှာ ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **ပြန်ကုဒ်:** အောင်မြင်ကြောင်း `returned_code == 0` စစ်ပါ (စစ်မက်သဒ် က 0 သုံးတယ်၊ 10009 မဟုတ်)။
* **အပေါင်း/အနုတ်:** အပေါင်း အမြတ် = အမြတ်၊ အနုတ် အမြတ် = အရှုံး။
* **အကောင့် ငွေကြေး:** ရလဒ် က အမြဲ အကောင့် ငွေကြေး နဲ့ (USD, EUR စသဖြင့်)။
* **spread မပါ:** ဒါ က သီအိုရီ အမြတ် တွက်တယ်။ တကယ် အမြတ် က spread နဲ့ ကော်မရှင် ကြောင့် ကွဲနိုင်တယ်။
* **စီစဉ်ဖို့ သုံး:** အရောင်းအဝယ် မဝင်ခင် အန္တရာယ်/အကျိုး တွက်ဖို့ ကောင်းတယ်။
* **pip တန်ဖိုး:** lot အရွယ် အတွက် pip 1 ခု ဘယ်လောက် တန်သလဲ တွက်ဖို့ သုံးပါ။

---

## 🔗 ဥပမာ

### 1) BUY အရောင်းအဝယ် အတွက် အမြတ် တွက်ခြင်း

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
        # BUY 0.10 lot EURUSD အတွက် အမြတ် တွက်
        # ဝင်ဈေး: 1.10000၊ ထွက်ဈေး: 1.10100 (အမြတ် pip 10)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[PROFIT CALCULATION]")
        print(f"  ဝင်ဈေး: 1.10000")
        print(f"  ထွက်ဈေး: 1.10100")
        print(f"  volume: 0.10 lots")
        print(f"  အမြတ်: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) SELL အရောင်းအဝယ် အတွက် အရှုံး တွက်ခြင်း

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
        # SELL 0.01 lot EURUSD အတွက် အရှုံး တွက်
        # ဝင်ဈေး: 1.10000၊ ထွက်ဈေး: 1.10050 (အရှုံး pip 5)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # ဈေး က ဆန့်ကျင်ဘက် ရောက်သွား
        )

        result = await account.order_calc_profit(request)

        print(f"[LOSS CALCULATION]")
        print(f"  ဝင်ဈေး: 1.10000")
        print(f"  ထွက်ဈေး: 1.10050")
        print(f"  volume: 0.01 lots")
        print(f"  အရှုံး: ${result.profit:.2f}")  # အနုတ် ဖြစ်မယ်

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) အန္တရာယ်/အကျိုး အချိုး တွက်ခြင်း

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
        stop_loss = 1.09950  # SL pip 5
        take_profit = 1.10100  # TP pip 10

        # ဖြစ်နိုင်တဲ့ အရှုံး တွက် (SL ထိရင်)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # ဖြစ်နိုင်တဲ့ အမြတ် တွက် (TP ထိရင်)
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
            print("[WARNING] တွက်ထားတဲ့ risk က 0၊ R:R အချိုး မတွက်နိုင်ဘူး။")
            return

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  ဝင်ဈေး: {entry}")
        print(f"  SL: {stop_loss} (risk: ${risk:.2f})")
        print(f"  TP: {take_profit} (အမြတ်: ${reward:.2f})")
        print(f"  R:R အချိုး: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) pip တန်ဖိုး တွက်ခြင်း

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
        # 0.10 lot EURUSD အတွက် pip 1 တန်ဖိုး တွက်
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # pip 1 ရွေ့
        )

        result = await account.order_calc_profit(request)

        print(f"[PIP VALUE CALCULATION]")
        print(f"  symbol: EURUSD")
        print(f"  volume: 0.10 lots")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) symbol အများ အမြတ် နှိုင်းခြင်း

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
        print("pip ရွေ့လျားမှု တူတယ် (10 pip)၊ lot အရွယ် တူတယ် (0.10)")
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

### 6) အန္တရာယ် အပေါ် မူတည်တဲ့ position အရွယ်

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
        max_risk = 100.00  # အများဆုံး အန္တရာယ် $100
        entry = 1.10000
        stop_loss = 1.09950  # SL pip 5

        # သင့်တော်တဲ့ အရွယ် ရှာဖို့ lot အမျိုးမျိုး စမ်း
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

            print(f"volume: {volume} lots -> risk: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] အနည်းဆုံး volume တောင် ကျော်နေတယ် ${max_risk} risk အများဆုံး")
        else:
            print(f"\n[RECOMMENDATION] သုံးပါ {recommended_size} lot၊ risk အများဆုံး ${max_risk}")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [OrderCalcMargin](./order_calc_margin.md) - လိုတဲ့ margin တွက်
* [OrderCheck](./order_check.md) - မတင်ခင် order စစ်
* [OrderSend](./order_send.md) - market order တင်၊ သို့မဟုတ် စောင့်နေတဲ့ order တင်
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - လက်ရှိ ဈေး ယူ

# order မှန်ကန်မှု စစ်ခြင်း

> **တောင်းဆိုမှု:** လက်ရှိ ဈေး အခြေအနေ အောက် မှာ အရောင်းအဝယ် တောင်းဆိုမှု လုပ်ဆောင်လို့ ရမရ စစ်တယ်။

**API အချက်အလက်:**

* **Python API:** `MT5Account.order_check(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.TradeFunctions`
* **proto သတ်မှတ်ချက်:** `OrderCheck` (`mt5-term-api-trade-functions.proto` မှာ သတ်မှတ်ထားတယ်)
* **ဒီ မက်သဒ် ထဲ က enum:** enum 4 ခု၊ ကိန်းသေ 23 ခု (ထည့်သွင်း 4)

### RPC

* **service:** `mt5_term_api.TradeFunctions`
* **မက်သဒ်:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 အဓိက အချက်

* **ဘာလဲ.** မလုပ်ခင် အရောင်းအဝယ် တောင်းဆိုမှု ကို စစ်တယ်။
* **ဘာလို့ လိုသလဲ.** အကောင့် မှာ margin လုံမလုံ စစ်ပြီး order ပါရာမီတာ မှန်မမှန် စစ်တယ်။
* **မတင်ခင် သုံး.** ပယ်ခံရတာ ရှောင်ဖို့ မတင်ခင် order အမြဲ စစ်ပါ။

---

## 🎯 ရည်ရွယ်ချက်

သုံးပါ:

* position မဖွင့်ခင် margin လုံမလုံ စစ်
* order ပါရာမီတာ စစ် (ဈေး၊ volume၊ SL/TP)
* broker ကန့်သတ်ချက် စစ်
* လိုတဲ့ margin တွက်
* balance/equity ပြောင်းလဲမှု ခန့်မှန်း
* ပယ်ခံရတဲ့ order ကို ကာကွယ်


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        အရောင်းအဝယ် တောင်းဆိုချက် အောင်မြင်စွာ လုပ်နိုင်မလား စစ်တယ်။

        Returns:
            OrderCheckData: အရောင်းအဝယ် တောင်းဆိုချက် စစ်ဆေးချက် ရလဒ်။
        """
```

**တောင်းဆိုမှု စာ:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // Trade request to validate
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // Trade operation type
  uint64 expert_advisor_magic_number = 2;      // Expert Advisor ID
  uint64 order = 3;                            // Order ticket
  string symbol = 4;                           // Symbol name
  double volume = 5;                           // Volume in lots
  double price = 6;                            // Price
  double stop_limit = 7;                       // Stop limit price
  double stop_loss = 8;                        // Stop loss price
  double take_profit = 9;                      // Take profit price
  uint64 deviation = 10;                       // Maximum deviation from price
  ENUM_ORDER_TYPE_TF order_type = 11;          // Order type
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // Filling mode
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // Order lifetime
  google.protobuf.Timestamp expiration = 14;   // Expiration time
  string comment = 15;                         // Comment
  uint64 position = 16;                        // Position ticket
  uint64 position_by = 17;                     // Opposite position ticket
  google.protobuf.Timestamp expiration_utc = 18;  // Expiration time (UTC)
}
```

---

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | စစ်မယ့် အရောင်းအဝယ် တောင်းဆိုမှု |
| `deadline`           | `Optional[datetime]`           | လုပ်ဆောင်ချက် အတွက် deadline (ထည့်စရာ မလို) |
| `cancellation_event` | `Optional[asyncio.Event]`      | တောင်းဆိုမှု ပယ်ဖျက်ဖို့ event (ထည့်စရာ မလို) |

---

## ⬆️ ရလဒ်

`OrderCheckData` object ပြန်တယ်။ စစ်ရလဒ် ပါတယ်။

**OrderCheckData အကွက်:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | စစ်ရလဒ် ပုံစံ |

**MrpcMqlTradeCheckResult အကွက်:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | ပြန်ကုဒ် (0 = အောင်မြင်) |
| `balance_after_deal` | `double`  | order လုပ်ဆောင်ပြီး balance |
| `equity_after_deal`  | `double`  | order လုပ်ဆောင်ပြီး equity |
| `profit`             | `double`  | ခန့်မှန်း အမြတ်/အရှုံး |
| `margin`             | `double`  | လိုတဲ့ margin |
| `free_margin`        | `double`  | order ပြီးရင် လွတ်နေတဲ့ margin |
| `margin_level`       | `double`  | margin အဆင့် ရာခိုင်နှုန်း |
| `comment`            | `string`  | မှတ်ချက် သို့မဟုတ် အမှား ဖော်ပြချက် |

---

## 🧱 ဆက်စပ် enum (proto က)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

`MrpcMqlTradeRequest` မှာ အရောင်းအဝယ် လုပ်ဆောင်ချက် အမျိုးအစား သတ်မှတ်ဖို့ သုံးတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | market order တင် |
| `TRADE_ACTION_PENDING`  | 1     | စောင့်နေတဲ့ order တင် |
| `TRADE_ACTION_SLTP`     | 2     | SL/TP ပြင် |
| `TRADE_ACTION_MODIFY`   | 3     | order ပြင် |
| `TRADE_ACTION_REMOVE`   | 4     | order ဖယ် |
| `TRADE_ACTION_CLOSE_BY` | 5     | ဆန့်ကျင် position နဲ့ ပိတ် |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum တန်ဖိုး ယူ
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

`MrpcMqlTradeRequest` မှာ order အမျိုးအစား သတ်မှတ်ဖို့ သုံးတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | market ဝယ် order |
| `ORDER_TYPE_TF_SELL`           | 1     | market ရောင်း order |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | စောင့်နေတဲ့ buy limit order |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | စောင့်နေတဲ့ sell limit order |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | စောင့်နေတဲ့ buy stop order |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | စောင့်နေတဲ့ sell stop order |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | စောင့်နေတဲ့ buy stop limit order |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | စောင့်နေတဲ့ sell stop limit order |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | ဆန့်ကျင် position နဲ့ ပိတ် |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum တန်ဖိုး ယူ
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

`MrpcMqlTradeRequest` မှာ order filling ပုံစံ သတ်မှတ်ဖို့ သုံးတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | အပြည့် ပြည့်မှ လုပ်၊ မပြည့်ရင် ပယ် |
| `ORDER_FILLING_IOC`     | 1     | ချက်ချင်း ပြည့်သလောက် လုပ်၊ ကျန်တာ ပယ် |
| `ORDER_FILLING_RETURN`  | 2     | ရတဲ့ ပမာဏ လုပ်ပြီး ကျန်တာ ကို စနစ် ထဲ ချန် |
| `ORDER_FILLING_BOC`     | 3     | order book ထဲ မဝင်ရင် ပယ် |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum တန်ဖိုး ယူ
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

`MrpcMqlTradeRequest` မှာ order သက်တမ်း သတ်မှတ်ဖို့ သုံးတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | ပယ်တဲ့အထိ အကျုံးဝင် |
| `ORDER_TIME_DAY`           | 1     | လက်ရှိ အရောင်းအဝယ် နေ့ ကုန်တဲ့အထိ |
| `ORDER_TIME_SPECIFIED`     | 2     | သတ်မှတ် ရက် နဲ့ အချိန် အထိ |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | သတ်မှတ် နေ့ အထိ |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum တန်ဖိုး ယူ
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**[OrderCheck - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** `MT5Account` မက်သဒ် အားလုံး မှာ ခဏတာ gRPC အမှား ကို `execute_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **မလုပ်ဆောင်:** ဒီ မက်သဒ် က order မလုပ်ဆောင်။ စစ်တာ ပဲ။
* **အထပ်လိုက် ပုံစံ:** တောင်းဆိုမှု က `MrpcMqlTradeRequest` ပါတဲ့ `OrderCheckRequest` သုံးတယ်။
* **margin စစ်:** လိုတဲ့ margin နဲ့ order ပြီးရင် လွတ်နေတဲ့ margin ပြန်တယ်။
* **ပြန်ကုဒ်:** `returned_code` အကွက် စစ်ပါ (0 = အောင်မြင်)။
* **ကောင်းတဲ့ အလေ့အကျင့်:** အထူးသဖြင့် ပမာဏ ကြီးရင် မတင်ခင် အမြဲ စစ်ပါ။
* **လုပ်ဆောင်မယ် လို့ အာမ မခံ:** စစ် အောင်တာ က ပြည့်မယ် လို့ အာမ မခံ။ `order_send` မတိုင်ခင် ဈေး၊ spread၊ margin ပြောင်းနိုင်တယ်။

---

## 🔗 ဥပမာ

### 1) အခြေခံ order စစ်ဆေး

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # order စစ်ဖို့ တောင်းဆိုမှု ဆောက်
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "Check order"

        # order မှန်ကန်မှု စစ်
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = မှန်တယ်
            print(f"[VALID] order လုပ်လို့ရတယ်!")
            print(f"  လိုအပ်တဲ့ margin: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  deal ပြီးရင် လွတ် margin: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  deal ပြီးရင် balance: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] order မလုပ်နိုင်ဘူး!")
            print(f"  code: {result.mql_trade_check_result.returned_code}")
            print(f"  မှတ်ချက်: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) စစ်ပြီး တင်တဲ့ ပုံစံ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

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
        # order စစ်ဖို့ တောင်းဆိုမှု ဆောက်
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Checked order"

        # အရင် order စစ်
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[CHECK PASSED] order မှန်တယ်")
            print(f"  Margin: ${check_result.mql_trade_check_result.margin:.2f}")

            # အခု market order အဖြစ် တင်။
            # OrderSendRequest က ပြားတယ် (mql_trade_request မပါ)၊ trading_helper ထဲ မှာ ရှိတယ်။
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Checked order",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] order လုပ်ပြီး!")
                print(f"  deal: #{send_result.deal}")
                print(f"  ဈေး: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[CHECK FAILED] order မပို့နိုင်ဘူး")
            print(f"  အကြောင်းရင်း: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) volume အများ စစ်ခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("EURUSD BUY အတွက် volume စစ်နေတယ်:")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} lots - "
                      f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"လွတ်: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} lots - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) အများဆုံး volume ရှာခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # အများဆုံး volume ကို binary search
        current = 0.01

        while current <= 10.0:  # အများဆုံး 10 lot အထိ စစ်
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[RESULT] volume အများဆုံး: {max_volume:.2f} lots")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) margin သုံးနှုန်း တွက်စက်

> **မှတ်ချက်:** လိုတဲ့ margin က အရောင်းအဝယ် ရဲ့ အများဆုံး အရှုံး မဟုတ်။ ဒါ က **margin သုံးနှုန်း** တိုင်းတာတယ်။ တကယ့် အန္တရာယ် (SL အထိ အရှုံး) အတွက် `order_calc_profit` သုံးပါ။

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # လက်ရှိ balance ယူ
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # order စစ်
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[MARGIN USAGE]")
            print(f"  volume: {volume:.2f} lots")
            print(f"  လက်ရှိ balance: ${current_balance:,.2f}")
            print(f"  လိုအပ်တဲ့ margin: ${margin_required:,.2f}")
            print(f"  margin သုံးမှု: balance ရဲ့ {margin_use_percent:.2f}%")
            print(f"  deal ပြီးရင် လွတ် margin: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) အလိုအလျောက် အရောင်းအဝယ် မလုပ်ခင် order စစ်ခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """မလုပ်ခင် order ကို စစ်တယ်။"""

        # order စစ်
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # free margin အနိမ့်ဆုံး စစ် (ဥပမာ 30%)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'free margin 30% အောက်'
            }

        # order တင်။ OrderSendRequest က ပြားတယ် (mql_trade_request မပါ)၊
        # trading_helper ထဲ မှာ ရှိတယ်။ စစ်ပြီးသား အကွက် တွေ ကို ပြောင်းထည့်
        # (TF နဲ့ TMT5 order အမျိုးအစား က ကိန်း အတူတူ၊ ဒါကြောင့် order_type -> operation အန္တရာယ် ကင်းတယ်)။
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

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

    validator = OrderValidator(account)

    try:
        # အရောင်းအဝယ် တောင်းဆိုမှု ဆောက်
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[SUCCESS] deal: #{result['deal']}, ဈေး: {result['price']}")
        else:
            print(f"[FAILED] အဆင့်: {result['stage']}, အမှား: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [OrderSend](./order_send.md) - စစ်ပြီးရင် order တင်
* [OrderCalcMargin](./order_calc_margin.md) - margin ပဲ တွက်
* [OrderCalcProfit](./order_calc_profit.md) - ဖြစ်နိုင်တဲ့ အမြတ်/အရှုံး တွက်
* [AccountSummary](../1.%20Account_Information/account_summary.md) - အကောင့် balance/margin ယူ

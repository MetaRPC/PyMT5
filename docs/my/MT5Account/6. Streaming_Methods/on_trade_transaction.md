# အရောင်းအဝယ် transaction ဖြစ်ရပ် stream

> **တောင်းဆိုမှု:** ချက်ချင်း ရောက်လာတဲ့ အရောင်းအဝယ် transaction ဖြစ်ရပ် ကို စာရင်းသွင်း (အသေးစိတ် စစ်ဆေး မှတ်တမ်း)။

**API အချက်အလက်:**

* **Python API:** `MT5Account.on_trade_transaction(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.SubscriptionService`
* **proto သတ်မှတ်ချက်:** `OnTradeTransaction` (`mt5-term-api-subscriptions.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.SubscriptionService`
* **မက်သဒ်:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        အရောင်းအဝယ် transaction event ကို အချိန်နဲ့တပြေးညီ subscribe လုပ်တယ်။

        Yields:
            OnTradeTransactionData: အရောင်းအဝယ် transaction အချက်အလက်။
        """
```

**တောင်းဆိုမှု စာ:**

```protobuf
message OnTradeTransactionRequest {
  // No parameters - subscribes to all trade transactions
}
```

## 💬 အဓိက အချက်

* **ဘာလဲ.** အသေးစိတ် အရောင်းအဝယ် transaction ဖြစ်ရပ် ကို ချက်ချင်း ရောက်လာတဲ့ stream (အကျုံးဝင် အဆုံး)။
* **ဘာလို့ လိုသလဲ.** စစ်ဆေး မှတ်တမ်း အပြည့်၊ transaction မှတ်တမ်း အသေးစိတ်၊ အရောင်းအဝယ် အတည်ပြု။
* **ဖြစ်ရပ် အလိုက်.** transaction ဖြစ်ရပ် တိုင်း မှာ အပ်ဒိတ် ချက်ချင်း ထွက်တယ်။

---

## 🎯 ရည်ရွယ်ချက်

သုံးပါ:

* အရောင်းအဝယ် စစ်ဆေး မှတ်တမ်း အပြည့် ရေး
* transaction အဆင့်ဆင့် အသေးစိတ် ခြေရာခံ
* order အခြေအနေ ပြောင်းလဲမှု ကို အသေးစိတ် စောင့်ကြည့်
* အရောင်းအဝယ် အကောင်အထည် ဖော်မှု အတည်ပြု
* အရောင်းအဝယ် လုပ်ဆောင်ချက် ကို စစ်ဆေး
* transaction အပေါ် မူတည်တဲ့ ကုဒ် ရေး
* အသေးစိတ် အရောင်းအဝယ် ဂျာနယ် ရေး

---

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | stream ပယ်ဖျက်ဖို့ event (ထည့်စရာ မလို) |

---

## ⬆️ ရလဒ် - async generator

`OnTradeTransactionData` object တွေ ထုတ်ပေးတဲ့ async generator ပြန်တယ်။

**OnTradeTransactionData အကွက်:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | transaction အမျိုးအစား |
| `trade_transaction`           | `MqlTradeTransaction`     | transaction အချက် အသေးစိတ် |
| `trade_request`               | `MqlTradeRequest`         | မူရင်း အရောင်းအဝယ် တောင်းဆိုမှု |
| `trade_result`                | `MqlTradeResult`          | အရောင်းအဝယ် အကောင်အထည် ဖော် ရလဒ် |
| `account_info`                | `OnEventAccountInfo`      | လက်ရှိ အကောင့် အခြေအနေ |
| `terminal_instance_guid_id`   | `str`                     | terminal instance မှတ်ပုံ |

**order အမျိုးအစား enum (`SUB_ENUM_ORDER_TYPE`):**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | market ဝယ် order |
| `SUB_ORDER_TYPE_SELL`             | 1     | market ရောင်း order |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | စောင့်နေတဲ့ buy limit order |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | စောင့်နေတဲ့ sell limit order |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | စောင့်နေတဲ့ buy stop order |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | စောင့်နေတဲ့ sell stop order |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | စောင့်နေတဲ့ buy stop limit order |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | စောင့်နေတဲ့ sell stop limit order |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | ဆန့်ကျင် position နဲ့ ပိတ် |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**order အခြေအနေ enum (`SUB_ENUM_ORDER_STATE`):**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | order စစ်ပြီး၊ broker က မလက်ခံသေး |
| `SUB_ORDER_STATE_PLACED`          | 1     | order လက်ခံပြီး |
| `SUB_ORDER_STATE_CANCELED`        | 2     | client က order ပယ်ထား |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | order တစ်စိတ်တစ်ပိုင်း အကောင်အထည် ဖော်ပြီး |
| `SUB_ORDER_STATE_FILLED`          | 4     | order အပြည့် အကောင်အထည် ဖော်ပြီး |
| `SUB_ORDER_STATE_REJECTED`        | 5     | order ငြင်းပယ်ခံရ |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | order သက်တမ်း ကုန် |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | order ကို အရောင်းအဝယ် စနစ် ထဲ မှတ်ပုံတင် နေတယ် |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | order ကို ပြင်နေတယ် |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | order ကို ဖျက်နေတယ် |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**deal အမျိုးအစား enum (`SUB_ENUM_DEAL_TYPE`):**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | ဝယ် |
| `SUB_DEAL_TYPE_SELL`                      | 1     | ရောင်း |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | balance |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | credit |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | ထပ်တိုး ကောက်ခံ |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | ပြင်ဆင်ချက် |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | bonus |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | ထပ်တိုး ကော်မရှင် |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | နေ့စဉ် ကော်မရှင် |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | လစဉ် ကော်မရှင် |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | နေ့စဉ် agent ကော်မရှင် |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | လစဉ် agent ကော်မရှင် |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | အတိုးနှုန်း |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | ပယ်ထားတဲ့ ဝယ် deal |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | ပယ်ထားတဲ့ ရောင်း deal |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**deal ဝင်/ထွက် enum (`SUB_ENUM_DEAL_ENTRY`):**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | position ထဲ ဝင် |
| `SUB_DEAL_ENTRY_OUT`       | 1     | position က ထွက် |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | position ပြောင်းပြန် |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | ဆန့်ကျင် position နဲ့ ပိတ် |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**deal အကြောင်းရင်း enum (`SUB_ENUM_DEAL_REASON`):**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | လက်နဲ့ တင်ထားတဲ့ deal |
| `SUB_DEAL_REASON_MOBILE`              | 1     | mobile ကနေ တင်ထားတဲ့ deal |
| `SUB_DEAL_REASON_WEB`                 | 2     | web ကနေ တင်ထားတဲ့ deal |
| `SUB_DEAL_REASON_EXPERT`              | 3     | expert က တင်ထားတဲ့ deal |
| `SUB_DEAL_REASON_SL`                  | 4     | SL ကြောင့် တင်ထားတဲ့ deal |
| `SUB_DEAL_REASON_TP`                  | 5     | TP ကြောင့် တင်ထားတဲ့ deal |
| `SUB_DEAL_REASON_SO`                  | 6     | Stop Out ကြောင့် တင်ထားတဲ့ deal |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | rollover ကြောင့် deal |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | variation margin ကြောင့် deal |
| `SUB_DEAL_REASON_SPLIT`               | 9     | split ကြောင့် deal |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | ကော်ပိုရိတ် လုပ်ဆောင်ချက် ကြောင့် deal |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

**order သက်တမ်း အမျိုးအစား enum (`SUB_ENUM_ORDER_TYPE_TIME`):**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | ပယ်တဲ့အထိ အကျုံးဝင် |
| `SUB_ORDER_TIME_DAY`           | 1     | လက်ရှိ အရောင်းအဝယ် နေ့ ကုန်တဲ့အထိ |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | သတ်မှတ် ရက် နဲ့ အချိန် အထိ |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | သတ်မှတ် နေ့ အထိ |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**order ပြည့်ပုံ enum (`SUB_ENUM_ORDER_TYPE_FILLING`):**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | အပြည့် ပြည့်မှ လုပ်၊ မပြည့်ရင် ပယ် |
| `SUB_ORDER_FILLING_IOC`      | 1     | ချက်ချင်း ပြည့်သလောက် လုပ်၊ ကျန်တာ ပယ် |
| `SUB_ORDER_FILLING_BOC`      | 2     | order book ထဲ မဝင်ရင် ပယ် |
| `SUB_ORDER_FILLING_RETURN`   | 3     | ရတဲ့ ပမာဏ လုပ်ပြီး ကျန်တာ ကို စနစ် ထဲ ချန် |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**order အကြောင်းရင်း enum (`SUB_ENUM_ORDER_REASON`):**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | desktop terminal ကနေ order တင် |
| `SUB_ORDER_REASON_MOBILE`    | 2     | mobile အက်ပ် ကနေ order တင် |
| `SUB_ORDER_REASON_WEB`       | 3     | web terminal ကနေ order တင် |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Expert Advisor က order တင် |
| `SUB_ORDER_REASON_SL`        | 5     | SL ကနေ order စတင် |
| `SUB_ORDER_REASON_TP`        | 6     | TP ကနေ order စတင် |
| `SUB_ORDER_REASON_SO`        | 7     | Stop Out ကနေ order စတင် |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**position အမျိုးအစား enum (`SUB_ENUM_POSITION_TYPE`):**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | BUY position |
| `SUB_POSITION_TYPE_SELL`   | 1     | SELL position |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**position အကြောင်းရင်း enum (`SUB_ENUM_POSITION_REASON`):**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | desktop terminal ကနေ ဖွင့်ထားတဲ့ position |
| `SUB_POSITION_REASON_MOBILE`   | 2     | mobile အက်ပ် ကနေ ဖွင့်ထားတဲ့ position |
| `SUB_POSITION_REASON_WEB`      | 3     | web terminal ကနေ ဖွင့်ထားတဲ့ position |
| `SUB_POSITION_REASON_EXPERT`   | 4     | Expert Advisor က ဖွင့်ထားတဲ့ position |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**MqlTradeTransaction အကွက် (တစ်စိတ်):**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | deal ticket နံပါတ် |
| `order_ticket`             | `uint64` | order ticket နံပါတ် |
| `symbol`                   | `string` | အရောင်းအဝယ် symbol |
| `type`                     | `enum`   | transaction အမျိုးအစား |
| `order_type`               | `enum`   | order အမျိုးအစား (market, limit, stop စသဖြင့်) |
| `order_state`              | `enum`   | order အခြေအနေ (စတင်၊ လက်ခံ စသဖြင့်) |
| `deal_type`                | `enum`   | deal အမျိုးအစား (ဝယ်၊ ရောင်း) |
| `order_time_type`          | `enum`   | order သက်တမ်း အမျိုးအစား (GTC, DAY စသဖြင့်) |
| `price`                    | `double` | ဈေး |
| `price_stop_loss`          | `double` | SL ဈေး |
| `price_take_profit`        | `double` | TP ဈေး |
| `volume`                   | `double` | volume |
| `position_ticket`          | `uint64` | position ticket |

**MqlTradeRequest အကွက်:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | အရောင်းအဝယ် လုပ်ဆောင်ချက် အမျိုးအစား |
| `magic`       | `uint64` | Expert Advisor ID |
| `order`       | `uint64` | order ticket |
| `symbol`      | `string` | အရောင်းအဝယ် symbol |
| `volume`      | `double` | တောင်းဆိုထားတဲ့ volume |
| `price`       | `double` | ဈေး |

**MqlTradeResult အကွက်:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | အတွင်း ပြန်ကုဒ် |
| `trade_return_code`            | `uint32` | လုပ်ဆောင်ချက် ပြန်ကုဒ် |
| `deal_ticket`                  | `uint64` | deal ticket |
| `order_ticket`                 | `uint64` | order ticket |
| `deal_volume`                  | `double` | deal volume |
| `deal_price`                   | `double` | deal ဈေး |
| `current_bid`                  | `double` | လက်ရှိ bid ဈေး |
| `current_ask`                  | `double` | လက်ရှိ ask ဈေး |
| `broker_comment_to_operation`  | `string` | broker မှတ်ချက် |
| `terminal_dispatch_request_id` | `uint32` | terminal တောင်းဆိုမှု ID |
| `return_code_external`         | `int32`  | အပြင် (broker) ပြန်ကုဒ် |

---


## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**[OnTradeTransaction - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/6.%20Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** `MT5Account` stream မက်သဒ် အားလုံး မှာ ခဏတာ gRPC အမှား ကို `execute_stream_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **async generator:** မက်သဒ် က async generator ပြန်တယ် — ဒေတာ ဖတ်ဖို့ `async for` သုံးပါ။
* **အသေးစိတ် အဆုံး:** ဒါ က အကျုံးဝင် အဆုံး transaction stream — တောင်းဆိုမှု/ရလဒ် အချက် အပြည့် ပါတယ်။
* **ပါရာမီတာ မလို:** အရောင်းအဝယ် transaction အားလုံး ကို အလိုအလျောက် စာရင်းသွင်းတယ်။
* **ဖြစ်ရပ် အလိုက်:** transaction ဖြစ်တာနဲ့ အပ်ဒိတ် ချက်ချင်း ရောက်တယ် (အချိန်ပိုင်း မဟုတ်)။
* **သက်တမ်း အပြည့်:** order တင်တာ၊ ပြင်တာ၊ အကောင်အထည် ဖော်တာ၊ ပယ်တာ ကို ခြေရာခံတယ်။
* **မအောင်တာ လည်း ပါတယ်:** အောင်တဲ့ transaction နဲ့ မအောင်တဲ့ transaction နှစ်မျိုး လုံး ရတယ်။
* **အရင်းအမြစ် ပို သုံး:** အသေးစိတ် အဆုံး stream — ဒီ အဆင့် မလိုရင် `on_trade` သုံးပါ။

---

## 🔗 ဥပမာ

### 1) အခြေခံ transaction စောင့်ကြည့်ခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            print(f"\n[TRANSACTION EVENT]")
            print(f"   အမျိုးအစား: {tx.type}")
            print(f"   symbol: {tx.symbol}")
            print(f"   order: #{tx.order_ticket}")
            print(f"   deal: #{tx.deal_ticket}")
            print(f"   position: #{tx.position_ticket}")
            print(f"   ဈေး: {tx.price}")
            print(f"   volume: {tx.volume}")
            print(f"   order အခြေအနေ: {tx.order_state}")

            # တောင်းဆိုမှု ရှိရင် ပြ
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   တောင်းဆိုချက်:")
                print(f"     symbol: {req.symbol}")
                print(f"     volume: {req.volume}")
                print(f"     ဈေး: {req.price}")

            # ရလဒ် ရှိရင် ပြ
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   ရလဒ်:")
                print(f"     return code: {res.trade_return_code}")
                print(f"     မှတ်ချက်: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\ntransaction monitor ရပ်နေတယ်...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) transaction စစ်ဆေး မှတ်တမ်း အပြည့်

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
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
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("Timestamp,Type,Symbol,Order,Deal,Position,Price,Volume,State\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # စစ်ဆေး မှတ်တမ်း ထဲ ရေး
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] transaction မှတ်ပြီး: "
                      f"Order #{tx.order_ticket}, Deal #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nစာရင်းစစ် မှတ်တမ်း ရပ်နေတယ်...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) order သက်တမ်း ခြေရာခံခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> state စာရင်း

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # order အခြေအနေ ပြောင်းလဲမှု ခြေရာခံ
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Order #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. အခြေအနေ: {state['state']}, "
                          f"အမျိုးအစား: {state['type']}, "
                          f"ဈေး: {state['price']}")

    except KeyboardInterrupt:
        print("\nlifecycle tracker ရပ်နေတယ်...")
        print(f"\nမှတ်ထားတဲ့ {len(order_states)} order")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) မအောင်တဲ့ transaction စောင့်ကြည့်ခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # မအောင်မြင်တဲ့ transaction စစ်
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # DONE မဟုတ်
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[မအောင်တဲ့ transaction #{failed_count}]")
                print(f"   return code: {res.trade_return_code}")
                print(f"   မှတ်ချက်: {res.broker_comment_to_operation}")
                print(f"   symbol: {tx.symbol}")
                print(f"   order: #{tx.order_ticket}")
                print(f"   တောင်းထားတဲ့ volume: {tx.volume}")
                print(f"   ဈေး: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   မူလ တောင်းဆိုချက်:")
                    print(f"     လုပ်ဆောင်ချက်: {req.action}")
                    print(f"     symbol: {req.symbol}")
                    print(f"     volume: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nmonitor ရပ်နေတယ်. စုစုပေါင်း မအောင်ဘူး: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) transaction စာရင်းအင်း စုခြင်း

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # အောင်မြင်၊ မအောင်မြင်နိုင် စစ်
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # စာရင်းအင်း ထုတ်
        print("\n" + "=" * 70)
        print("transaction စာရင်း အစီရင်ခံစာ")
        print("=" * 70)
        print(f"transaction စုစုပေါင်း:  {stats['total_transactions']:>6,}")
        print(f"အောင်တယ်:          {stats['successful']:>6,}")
        print(f"မအောင်ဘူး:              {stats['failed']:>6,}")

        print("\nအမျိုးအစား အလိုက်:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  အမျိုးအစား {tx_type}: {count:>6,}")

        print("\nအခြေအနေ အလိုက်:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  အခြေအနေ {state}: {count:>6,}")

        print("\nsymbol အလိုက်:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# ၅ မိနစ် စာရင်းအင်း စု
asyncio.run(collect_transaction_stats(300))
```

### 6) ချက်ချင်း ရောက်လာတဲ့ အရောင်းအဝယ် ဂျာနယ်

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # ဂျာနယ် မှတ်တမ်း ဆောက်
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # ရလဒ် အချက် ရှိရင် ထည့်
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # အကောင့် balance ထည့်
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # မှတ်တမ်း ပြ
            print(f"\n{'=' * 70}")
            print(f"journal မှတ်တမ်း #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"အချိန်:       {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"symbol:     {entry['symbol']}")
            print(f"အမျိုးအစား:       {entry['type']}")
            print(f"order:      #{entry['order_ticket']}")
            print(f"deal:       #{entry['deal_ticket']}")
            print(f"position:   #{entry['position_ticket']}")
            print(f"ဈေး:      {entry['price']}")
            print(f"volume:     {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"အခြေအနေ:      {entry['order_state']}")

            if 'balance' in entry:
                print(f"balance:    ${entry['balance']:.2f}")
                print(f"equity:     ${entry['equity']:.2f}")

            # ဂျာနယ် ကို ခဏခဏ သိမ်း
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] {len(journal_entries)} မှတ်တမ်း journal ထဲ")

    except KeyboardInterrupt:
        print(f"\n\nရပ်နေတယ် journal. စုစုပေါင်း မှတ်တမ်း: {len(journal_entries)}")

        # ဂျာနယ် ထုတ်
        with open('trade_journal.txt', 'w') as f:
            f.write("အရောင်းအဝယ် မှတ်တမ်း\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"မှတ်တမ်း #{i}\n")
                f.write(f"  အချိန်: {entry['timestamp']}\n")
                f.write(f"  symbol: {entry['symbol']}\n")
                f.write(f"  order: #{entry['order_ticket']}\n")
                f.write(f"  ဈေး: {entry['price']}\n")
                f.write("\n")

        print(f"journal ကို trade_journal.txt ထဲ ထုတ်လိုက်တယ်")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [OnTrade](./on_trade.md) - ပို ရိုးတဲ့ အရောင်းအဝယ် ဖြစ်ရပ် stream (အသေးစိတ် နည်း)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - အရောင်းအဝယ် order ပို့
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - မပို့ခင် order စစ်
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - မှတ်တမ်း order ယူ

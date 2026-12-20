# အရောင်းအဝယ် ဖြစ်ရပ် stream

> **တောင်းဆိုမှု:** order၊ deal၊ position နဲ့ ဆိုင်တဲ့ ဖြစ်ရပ် အားလုံး ကို စာရင်းသွင်း။

**API အချက်အလက်:**

* **Python API:** `MT5Account.on_trade(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.SubscriptionService`
* **proto သတ်မှတ်ချက်:** `OnTrade` (`mt5-term-api-subscriptions.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.SubscriptionService`
* **မက်သဒ်:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        order, deal, position အရောင်းအဝယ် event အားလုံး ကို subscribe လုပ်တယ်။

        Yields:
            OnTradeData: အရောင်းအဝယ် event အချက်အလက်။
        """
```

**တောင်းဆိုမှု စာ:**

```protobuf
message OnTradeRequest {
  // No parameters - subscribes to all trade events
}
```

## 💬 အဓိက အချက်

* **ဘာလဲ.** အကောင့် ပေါ် က အရောင်းအဝယ် လုပ်ဆောင်ချက် အားလုံး ကို ချက်ချင်း ရောက်လာတဲ့ stream။
* **ဘာလို့ လိုသလဲ.** အရောင်းအဝယ် စောင့်ကြည့်၊ position ပြောင်းလဲမှု သိ၊ order အကောင်အထည် ဖော်မှု ခြေရာခံ။
* **ဖြစ်ရပ် အလိုက်.** အရောင်းအဝယ် ဖြစ်ရပ် ဖြစ်တာနဲ့ အပ်ဒိတ် ချက်ချင်း ထွက်တယ်။

---

## 🎯 ရည်ရွယ်ချက်

သုံးပါ:

* အရောင်းအဝယ် လုပ်ဆောင်ချက် အားလုံး ကို ချက်ချင်း ရောက်လာအောင် စောင့်ကြည့်
* position ဖွင့်တာ၊ ပိတ်တာ သိ
* စောင့်နေတဲ့ order အဆင့်ဆင့် ခြေရာခံ
* အရောင်းအဝယ် ဖြစ်ရပ် မှတ်တမ်း စနစ် ရေး
* အရောင်းအဝယ် အကြောင်းကြား ရေး
* ကိုယ့်ဘက် အခြေအနေ ကို MT5 နဲ့ ကိုက်အောင် ထား


---

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | stream ပယ်ဖျက်ဖို့ event (ထည့်စရာ မလို) |

---

## ⬆️ ရလဒ် - async generator

`OnTradeData` object တွေ ထုတ်ပေးတဲ့ async generator ပြန်တယ်။

**OnTradeData အကွက်:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | ဖြစ်ရပ် အမျိုးအစား |
| `event_data`                  | `OnTradeEventData`        | ဖြစ်ရပ် အချက် အသေးစိတ် |
| `account_info`                | `OnEventAccountInfo`      | လက်ရှိ အကောင့် အခြေအနေ |
| `terminal_instance_guid_id`   | `str`                     | terminal instance မှတ်ပုံ |

**OnTradeEventData အကွက် (အားလုံး က ထပ်ခါ စာရင်း):**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | အသစ် တင်ထားတဲ့ စောင့်နေတဲ့ order |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | ဖယ်ထားတဲ့ စောင့်နေတဲ့ order |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| အခြေအနေ ပြောင်းသွားတဲ့ order |
| `new_positions`               | `repeated OnTradePositionInfo`    | အသစ် ဖွင့်ထားတဲ့ position |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | ပိတ်ပြီးသား position |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | ပြင်ထားတဲ့ position |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| မှတ်တမ်း order အသစ် |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| ဖယ်ထားတဲ့ မှတ်တမ်း order |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| အပ်ဒိတ် ဖြစ်သွားတဲ့ မှတ်တမ်း order |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | မှတ်တမ်း ထဲ က deal အသစ် |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | မှတ်တမ်း က ဖယ်ထားတဲ့ deal |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| မှတ်တမ်း ထဲ အပ်ဒိတ် ဖြစ်သွားတဲ့ deal |

**ဖွဲ့စည်းပုံ နဲ့ enum သုံးပုံ:**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - Event group type
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── Uses: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── Uses: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── Uses: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── Uses: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**ဖြစ်ရပ် အုပ်စု အမျိုးအစား enum (`MT5_SUB_ENUM_EVENT_GROUP_TYPE`):**

`OnTradeData.type` အကွက် မှာ သုံးတယ်:

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | order အမြတ် ဖြစ်ရပ် |
| `OrderUpdate`  | 1     | order အပ်ဒိတ် ဖြစ်ရပ် |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**အတွင်း ဖွဲ့စည်းပုံ မှာ သုံးတဲ့ enum:**

`OnTradeEventData` ထဲ က အတွင်း စာ အမျိုးအစား တွေ က ဒီ enum တွေ ကို သုံးတယ်:

| အတွင်း ဖွဲ့စည်းပုံ | သုံးတဲ့ အကွက် | သုံးတဲ့ enum |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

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
| `SUB_POSITION_REASON_MOBILE`   | 1     | mobile အက်ပ် ကနေ ဖွင့်ထားတဲ့ position |
| `SUB_POSITION_REASON_WEB`      | 2     | web terminal ကနေ ဖွင့်ထားတဲ့ position |
| `SUB_POSITION_REASON_EXPERT`   | 3     | Expert Advisor က ဖွင့်ထားတဲ့ position |
| `SUB_POSITION_REASON_SL`       | 4     | SL နဲ့ ပိတ်ထားတဲ့ position |
| `SUB_POSITION_REASON_TP`       | 5     | TP နဲ့ ပိတ်ထားတဲ့ position |
| `SUB_POSITION_REASON_SO`       | 6     | Stop Out နဲ့ ပိတ်ထားတဲ့ position |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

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
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**deal အမျိုးအစား enum (`SUB_ENUM_DEAL_TYPE`):**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | ဝယ် deal |
| `SUB_DEAL_TYPE_SELL`                  | 1     | ရောင်း deal |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | balance လုပ်ဆောင်ချက် |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | credit လုပ်ဆောင်ချက် |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | ထပ်တိုး ကောက်ခံ |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | ပြင်ဆင်ချက် |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | bonus |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | ကော်မရှင် |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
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

**deal ဝင်/ထွက် အမျိုးအစား enum (`SUB_ENUM_DEAL_ENTRY`):**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | ဈေးကွက် ထဲ ဝင် |
| `SUB_DEAL_ENTRY_OUT`       | 1     | ဈေးကွက် က ထွက် |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | ပြောင်းပြန် |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | ဆန့်ကျင် position နဲ့ ပိတ် |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**deal အကြောင်းရင်း enum (`SUB_ENUM_DEAL_REASON`):**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | လက်နဲ့ တင်ထားတဲ့ deal |
| `SUB_DEAL_REASON_MOBILE`             | 1     | mobile ကနေ တင်ထားတဲ့ deal |
| `SUB_DEAL_REASON_WEB`                | 2     | web ကနေ တင်ထားတဲ့ deal |
| `SUB_DEAL_REASON_EXPERT`             | 3     | expert က တင်ထားတဲ့ deal |
| `SUB_DEAL_REASON_SL`                 | 4     | SL ကြောင့် တင်ထားတဲ့ deal |
| `SUB_DEAL_REASON_TP`                 | 5     | TP ကြောင့် တင်ထားတဲ့ deal |
| `SUB_DEAL_REASON_SO`                 | 6     | Stop Out ကြောင့် တင်ထားတဲ့ deal |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | rollover ကြောင့် deal |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | variation margin ကြောင့် deal |
| `SUB_DEAL_REASON_SPLIT`              | 9     | split ကြောင့် deal |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | ကော်ပိုရိတ် လုပ်ဆောင်ချက် ကြောင့် deal |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**[OnTrade - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/6.%20Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** `MT5Account` stream မက်သဒ် အားလုံး မှာ ခဏတာ gRPC အမှား ကို `execute_stream_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **async generator:** မက်သဒ် က async generator ပြန်တယ် — ဒေတာ ဖတ်ဖို့ `async for` သုံးပါ။
* **ပါရာမီတာ မလို:** ဒီ stream က အရောင်းအဝယ် ဖြစ်ရပ် အားလုံး ကို အလိုအလျောက် စာရင်းသွင်းတယ်။
* **အကျုံးဝင် ကျယ်:** order၊ position၊ deal (ဖွင့်ထားတာ နဲ့ မှတ်တမ်း) ကို ခြေရာခံတယ်။
* **ဖြစ်ရပ် အလိုက်:** ဖြစ်ရပ် ဖြစ်တာနဲ့ အပ်ဒိတ် ချက်ချင်း ရောက်တယ် (အချိန်ပိုင်း မဟုတ်)။
* **စာရင်း အများ:** အပ်ဒိတ် တစ်ခု မှာ ဖြစ်ရပ် အမျိုးအစား အများ တပြိုင်နက် ပါနိုင်တယ်။
* **အရင်းအမြစ်:** လုပ်ပြီးရင် အရင်းအမြစ် လွှတ်ဖို့ stream ကို အမြဲ ပယ်ဖျက်ပါ။

---

## 🔗 ဥပမာ

### 1) အရောင်းအဝယ် ဖြစ်ရပ် အားလုံး စောင့်ကြည့်ခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_trades():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # position အသစ်
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[NEW POSITION] #{pos.index}")

            # ပိတ်ပြီးသား position
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[CLOSED POSITION] #{pos.index}")

            # ပြင်ထားတဲ့ position
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[UPDATED POSITION] #{pos.index}")

            # စောင့်နေတဲ့ order အသစ်
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[NEW ORDER] #{order.index}")

            # ဖယ်ထားတဲ့ စောင့်နေတဲ့ order
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[REMOVED ORDER] #{order.index}")

            # အကောင့် အချက်
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ACCOUNT] balance: ${acc.balance:.2f}, "
                      f"equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("အရောင်းအဝယ် monitor ရပ်နေတယ်...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) အရောင်းအဝယ် ဖြစ်ရပ် မှတ်တမ်း

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            # position အသစ် မှတ်
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | index: {pos.index}")

            # ပိတ်ပြီးသား position မှတ်
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | index: {pos.index}")

            # ပြင်ထားတဲ့ position မှတ်
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | index: {pos.index}")

            # စောင့်နေတဲ့ order အသစ် မှတ်
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | index: {order.index}")

            # order အခြေအနေ ပြောင်းလဲမှု မှတ်
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | index: {order.index}")

            # deal အသစ် မှတ်
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- မှတ်ထားတဲ့ event စုစုပေါင်း: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nlogger ရပ်နေတယ်. event စုစုပေါင်း: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) position ဖွင့်/ပိတ် ခြေရာခံခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_position_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    active_positions = set()
    total_opened = 0
    total_closed = 0

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # position အသစ် ခြေရာခံ
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] Position #{pos.index}")
                print(f"   ဖွင့်ထားတဲ့: {len(active_positions)}, "
                      f"ဖွင့်ထားတာ စုစုပေါင်း: {total_opened}")

            # ပိတ်ပြီးသား position ခြေရာခံ
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CLOSED] Position #{pos.index}")
                print(f"   ဖွင့်ထားတဲ့: {len(active_positions)}, "
                      f"ပိတ်ထားတာ စုစုပေါင်း: {total_closed}")

            # လက်ရှိ အခြေအနေ ပြ
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] လက်ရှိ အခြေအနေ:")
                print(f"   ဖွင့်ထားတဲ့ position: {len(active_positions)}")
                print(f"   ဖွင့်ထားတာ စုစုပေါင်း: {total_opened}")
                print(f"   ပိတ်ထားတာ စုစုပေါင်း: {total_closed}")
                print(f"   အနိုင် နှုန်း: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\ntracker ရပ်နေတယ်...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) ချက်ချင်း ရောက်လာတဲ့ အရောင်းအဝယ် အကြောင်းကြား

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def trade_notifications():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # position အသစ် ကို အကြောင်းကြား
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] {count} position အသစ် ဖွင့်လိုက်တယ်")

                if trade_data.account_info:
                    print(f"   လက်ရှိ balance: ${trade_data.account_info.balance:.2f}")
                    print(f"   လက်ရှိ equity: ${trade_data.account_info.equity:.2f}")

            # ပိတ်ပြီးသား position ကို အကြောင်းကြား
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] {count} position ပိတ်လိုက်တယ်")

                if trade_data.account_info:
                    print(f"   လက်ရှိ balance: ${trade_data.account_info.balance:.2f}")
                    print(f"   အမြတ် စုစုပေါင်း: ${trade_data.account_info.profit:.2f}")

            # စောင့်နေတဲ့ order ကို အကြောင်းကြား
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] {count} pending order ဖန်တီးလိုက်တယ်")

            # order အကောင်အထည် ဖော်တာ အကြောင်းကြား
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] {count} pending order လုပ်ပြီး/ပယ်ဖျက်ပြီး")

    except KeyboardInterrupt:
        print("\nအကြောင်းကြားချက် ရပ်နေတယ်...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) အရောင်းအဝယ် စာရင်းအင်း စုခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def collect_trade_statistics(duration_seconds=300):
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
        'positions_opened': 0,
        'positions_closed': 0,
        'positions_modified': 0,
        'orders_created': 0,
        'orders_removed': 0,
        'deals_executed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            event = trade_data.event_data

            stats['positions_opened'] += len(event.new_positions)
            stats['positions_closed'] += len(event.disappeared_positions)
            stats['positions_modified'] += len(event.updated_positions)
            stats['orders_created'] += len(event.new_orders)
            stats['orders_removed'] += len(event.disappeared_orders)
            stats['deals_executed'] += len(event.new_history_deals)

        await stop_task

        # နောက်ဆုံး စာရင်းအင်း ထုတ်
        print("\n" + "=" * 60)
        print("အရောင်းအဝယ် စာရင်း အစီရင်ခံစာ")
        print("=" * 60)
        print(f"ဖွင့်ထားတဲ့ position:     {stats['positions_opened']:>6,}")
        print(f"ပိတ်ပြီးသား position:     {stats['positions_closed']:>6,}")
        print(f"ပြင်ထားတဲ့ position:   {stats['positions_modified']:>6,}")
        print(f"ဖန်တီးထားတဲ့ order:       {stats['orders_created']:>6,}")
        print(f"ဖယ်ထားတဲ့ order:       {stats['orders_removed']:>6,}")
        print(f"လုပ်ပြီးတဲ့ deal:       {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# ၅ မိနစ် စာရင်းအင်း စု
asyncio.run(collect_trade_statistics(300))
```

### 6) ချက်ချင်း ရောက်လာတဲ့ အရောင်းအဝယ် ကိုက်ညီစေခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> position ဒေတာ
        self.orders = {}     # index -> order ဒေတာ

    async def sync_trades(self, account):
        """local အခြေအနေ ကို MT5 အကောင့် နဲ့ sync လုပ်တယ်။"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # position တွေ ကိုက်ညီစေ
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] ထည့်ပြီး position #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] ဖယ်ပြီး position #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # position ဒေတာ အပ်ဒိတ်
                    print(f"[SYNC] ပြင်ပြီး position #{pos.index}")

            # order တွေ ကိုက်ညီစေ
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] ထည့်ပြီး order #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] ဖယ်ပြီး order #{order.index}")

            # လက်ရှိ အခြေအနေ ပြ
            print(f"\n[STATE] ဒေသ အခြေအနေ: {len(self.positions)} position၊ "
                  f"{len(self.orders)} order\n")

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

    synchronizer = TradeSynchronizer()

    try:
        await synchronizer.sync_trades(account)
    except KeyboardInterrupt:
        print("\nsynchronizer ရပ်နေတယ်...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [OnTradeTransaction](./on_trade_transaction.md) - ပို အသေးစိတ်တဲ့ transaction ဖြစ်ရပ်
* [OnPositionProfit](./on_position_profit.md) - position အမြတ် အပ်ဒိတ် stream
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - လက်ရှိ position အခြေအနေ ယူ
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - မှတ်တမ်း order ယူ

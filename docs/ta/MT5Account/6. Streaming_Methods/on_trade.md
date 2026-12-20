# trade event-களை stream செய்தல்

> ஆர்டர்கள், நிறைவேறிய பரிவர்த்தனைகள், வர்த்தக நிலைகள் தொடர்பான எல்லா நிகழ்வுகளுக்கும் சந்தா அமைக்கலாம்.

**API தகவல்:**

* **Python API:** `MT5Account.on_trade(...)` (`package/MetaRpcMT5/mt5_account.py`-இல் வரையறுக்கப்பட்டுள்ளது)
* **gRPC சேவை:** `mt5_term_api.SubscriptionService`
* **Protobuf வரையறை:** `OnTrade` (`mt5-term-api-subscriptions.proto`-இல் வரையறுக்கப்பட்டுள்ளது)

### RPC

* **Service:** `mt5_term_api.SubscriptionService`
* **Method:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **Low-level client (தானாக உருவாக்கப்பட்டது):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Orders, deals, positions உள்ளிட்ட அனைத்து trade events-க்கும் subscribe செய்கிறது.

        வழங்கும் மதிப்பு:
            OnTradeData: Trade event data.
        """
```

**Request செய்தி:**

```protobuf
message OnTradeRequest {
  // No parameters - subscribes to all trade events
}
```

## 💬 முக்கியமானவை மட்டும்

* **இது என்ன?** கணக்கின் அனைத்து வர்த்தக நிகழ்வுகளையும் உடனுக்குடன் வழங்குகிறது.
* **எதற்கு?** trade-களைக் கண்காணிக்கவும், position மாற்றங்களைக் கண்டறியவும், order நிறைவேற்றத்தைப் பின்தொடரவும்.
* **Event அடிப்படையிலானது:** வர்த்தக event நிகழ்ந்தவுடன் update உடனடியாக வரும்.

---

## 🎯 பயன்பாடு

இந்த method மூலம்:

* அனைத்து வர்த்தகச் செயல்பாடுகளையும் நிகழ்நேரத்தில் கண்காணித்தல்
* position திறக்கப்படும்போதும் மூடப்படும்போதும் கண்டறிதல்
* pending order lifecycle-ஐப் பின்தொடர்தல்
* trade event பதிவு அமைப்புகளை உருவாக்குதல்
* trade அறிவிப்புகளைச் செயல்படுத்துதல்
* local state-ஐ MT5 உடன் ஒத்திசைத்தல்


---

## 🔽 உள்ளீடு

| அளவுரு            | வகை                           | விளக்கம்                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | தரவோடையை நிறுத்தும் நிகழ்வு (விருப்பம்)          |

---

## ⬆️ வெளியீடு - Async Generator

`OnTradeData` object-களை வழங்கும் async generator-ஐத் திருப்புகிறது.

**OnTradeData புலங்கள்:**

| புலம்                         | வகை                      | விளக்கம்                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | event வகை                           |
| `event_data`                  | `OnTradeEventData`        | விரிவான event தகவல்           |
| `account_info`                | `OnEventAccountInfo`      | கணக்கின் தற்போதைய நிலை                |
| `terminal_instance_guid_id`   | `str`                     | terminal instance அடையாளம்         |

**OnTradeEventData புலங்கள் (அனைத்தும் repeated/list வகைகள்):**

| புலம்                         | வகை                              | விளக்கம்                          |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | உருவாக்கப்பட்ட புதிய pending order-கள்           |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | நீக்கப்பட்ட pending order-கள்               |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| state மாறிய order-கள்            |
| `new_positions`               | `repeated OnTradePositionInfo`    | புதிதாகத் திறக்கப்பட்ட position-கள்                 |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | மூடப்பட்ட position-கள்                     |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | மாற்றப்பட்ட position-கள்                   |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| புதிய வரலாற்று order-கள்                |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| நீக்கப்பட்ட வரலாற்று order-கள்            |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| புதுப்பிக்கப்பட்ட வரலாற்று order-கள்          |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | வரலாற்றில் சேர்ந்த புதிய deal-கள்                 |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | வரலாற்றிலிருந்து நீக்கப்பட்ட deal-கள்           |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| வரலாற்றில் புதுப்பிக்கப்பட்ட deal-கள்            |

**அமைப்பு மற்றும் ENUM பயன்பாடு:**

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

**நிகழ்வுக் குழு வகை (`MT5_SUB_ENUM_EVENT_GROUP_TYPE`):**

`OnTradeData.type` புலத்தில் பயன்படுத்தப்படுகிறது:

| பெயர்           | மதிப்பு | விளக்கம்                          |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | ஆர்டர் லாபம் தொடர்பான நிகழ்வு                   |
| `OrderUpdate`  | 1     | order புதுப்பிப்பு event                   |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**nested அமைப்புகளில் பயன்படுத்தப்படும் enum-கள்:**

`OnTradeEventData`-க்குள் உள்ள nested message வகைகளில் பின்வரும் enum-கள் பயன்படுத்தப்படுகின்றன.

| Nested அமைப்பு              | பயன்படுத்தப்படும் புலங்கள்                                    | பயன்படுத்தப்படும் enum-கள்                                                                                                      |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

**வர்த்தக நிலை வகை (`SUB_ENUM_POSITION_TYPE`):**

| பெயர்                       | மதிப்பு | விளக்கம்                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | வாங்கிய வர்த்தக நிலை                         |
| `SUB_POSITION_TYPE_SELL`   | 1     | விற்ற வர்த்தக நிலை                        |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Position காரண enum (SUB_ENUM_POSITION_REASON):**

| பெயர்                           | மதிப்பு | விளக்கம்                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | desktop terminal-இலிருந்து திறக்கப்பட்ட position|
| `SUB_POSITION_REASON_MOBILE`   | 1     | mobile app-இலிருந்து திறக்கப்பட்ட position      |
| `SUB_POSITION_REASON_WEB`      | 2     | web terminal-இலிருந்து திறக்கப்பட்ட position    |
| `SUB_POSITION_REASON_EXPERT`   | 3     | Expert Advisor திறந்த position    |
| `SUB_POSITION_REASON_SL`       | 4     | Stop Loss மூலம் மூடப்பட்ட position         |
| `SUB_POSITION_REASON_TP`       | 5     | Take Profit மூலம் மூடப்பட்ட position       |
| `SUB_POSITION_REASON_SO`       | 6     | Stop Out மூலம் மூடப்பட்ட position          |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

**Order வகை enum (SUB_ENUM_ORDER_TYPE):**

| பெயர்                              | மதிப்பு | விளக்கம்                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | சந்தை BUY order                     |
| `SUB_ORDER_TYPE_SELL`             | 1     | சந்தை SELL order                    |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | நிலுவையில் உள்ள BUY LIMIT order              |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | நிலுவையில் உள்ள SELL LIMIT order             |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | நிலுவையில் உள்ள BUY STOP order               |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | நிலுவையில் உள்ள SELL STOP order              |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | நிலுவையில் உள்ள BUY STOP LIMIT order         |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | நிலுவையில் உள்ள SELL STOP LIMIT order        |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | எதிர் position-ஐக் கொண்டு மூடுதல்           |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**ஆர்டரின் நிலை (`SUB_ENUM_ORDER_STATE`):**

| பெயர்                              | மதிப்பு | விளக்கம்                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | order சரிபார்க்கப்பட்டது; இன்னும் ஏற்கப்படவில்லை  |
| `SUB_ORDER_STATE_PLACED`          | 1     | order ஏற்கப்பட்டது                       |
| `SUB_ORDER_STATE_CANCELED`        | 2     | client மூலம் order ரத்து செய்யப்பட்டது             |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | order பகுதியளவில் செயல்படுத்தப்பட்டது             |
| `SUB_ORDER_STATE_FILLED`          | 4     | order முழுமையாகச் செயல்படுத்தப்பட்டது                 |
| `SUB_ORDER_STATE_REJECTED`        | 5     | order நிராகரிக்கப்பட்டது                       |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | order காலாவதியானது                        |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | order பதிவு செய்யப்படுகிறது               |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | order மாற்றப்படுகிறது                 |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | order நீக்கப்படுகிறது                  |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**Deal வகை enum (SUB_ENUM_DEAL_TYPE):**

| பெயர்                                  | மதிப்பு | விளக்கம்                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | வாங்கிய பரிவர்த்தனை                             |
| `SUB_DEAL_TYPE_SELL`                  | 1     | விற்ற பரிவர்த்தனை                            |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | balance செயல்பாடு                    |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | credit செயல்பாடு                     |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | கூடுதல் கட்டணம்                    |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | திருத்தம்                           |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | ஊக்கத் தொகை                                |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | தரகுக் கட்டணம்                           |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**ஆர்டரின் கால வகை (`SUB_ENUM_ORDER_TYPE_TIME`):**

| பெயர்                           | மதிப்பு | விளக்கம்                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | ரத்து செய்யும் வரை செல்லுபடியாகும்                     |
| `SUB_ORDER_TIME_DAY`           | 1     | நடப்பு trading நாளின் முடிவு வரை செல்லுபடியாகும்        |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | குறிப்பிட்ட தேதி வரை செல்லுபடியாகும்             |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | குறிப்பிட்ட நாள் வரை செல்லுபடியாகும்              |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Order நிறைவேற்றும் வகை enum (SUB_ENUM_ORDER_TYPE_FILLING):**

| பெயர்                         | மதிப்பு | விளக்கம்                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | முழுமையாக நிறைவேற்றவும்; முடியாவிட்டால் ரத்து செய்யவும்                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | உடனே நிறைவேற்றவும்; முடியாவிட்டால் ரத்து செய்யவும்                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | order book-இல் சேர்க்கவும்; உடனே நிறைவேறினால் ரத்து செய்யவும்                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | மீதமுள்ள volume-ஐ திருப்பி அனுப்புதல்                               |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Order காரண enum (SUB_ENUM_ORDER_REASON):**

| பெயர்                         | மதிப்பு | விளக்கம்                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | desktop terminal-இலிருந்து வைக்கப்பட்ட order   |
| `SUB_ORDER_REASON_MOBILE`    | 2     | mobile app-இலிருந்து வைக்கப்பட்ட order         |
| `SUB_ORDER_REASON_WEB`       | 3     | web terminal-இலிருந்து வைக்கப்பட்ட order       |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Expert Advisor வைத்த order       |
| `SUB_ORDER_REASON_SL`        | 5     | Stop Loss மூலம் trigger செய்யப்பட்ட order         |
| `SUB_ORDER_REASON_TP`        | 6     | Take Profit மூலம் trigger செய்யப்பட்ட order       |
| `SUB_ORDER_REASON_SO`        | 7     | Stop Out மூலம் trigger செய்யப்பட்ட order          |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Deal நுழைவு வகை enum (SUB_ENUM_DEAL_ENTRY):**

| பெயர்                       | மதிப்பு | விளக்கம்                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | market-இல் நுழைவு                    |
| `SUB_DEAL_ENTRY_OUT`       | 1     | market-இலிருந்து வெளியேறுதல்                     |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | எதிர்திசையில் மாற்றுதல்                              |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | எதிர் position-ஐக் கொண்டு மூடுதல்           |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Deal காரண enum (SUB_ENUM_DEAL_REASON):**

| பெயர்                                 | மதிப்பு | விளக்கம்                          |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | desktop terminal-இலிருந்து வந்த deal           |
| `SUB_DEAL_REASON_MOBILE`             | 1     | mobile app-இலிருந்து வந்த deal                 |
| `SUB_DEAL_REASON_WEB`                | 2     | web terminal-இலிருந்து வந்த deal               |
| `SUB_DEAL_REASON_EXPERT`             | 3     | Expert Advisor மூலம் உருவான deal               |
| `SUB_DEAL_REASON_SL`                 | 4     | Stop Loss மூலம் உருவான deal                    |
| `SUB_DEAL_REASON_TP`                 | 5     | Take Profit மூலம் உருவான deal                  |
| `SUB_DEAL_REASON_SO`                 | 6     | Stop Out மூலம் உருவான deal                     |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | rollover மூலம் உருவான deal                     |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | variation margin காரணமாக உருவான deal             |
| `SUB_DEAL_REASON_SPLIT`              | 9     | split காரணமாக உருவான deal                        |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | corporate action காரணமாக உருவான deal             |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 வழிகாட்டி

ஒவ்வொரு வரியையும் விளக்கும் எடுத்துக்காட்டுகளுக்கு இந்த வழிகாட்டியைப் பார்க்கவும்:
**[OnTrade - செயல்படும் விதம்](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானாக மீண்டும் இணைதல்:** தற்காலிக gRPC பிழையால் தரவோடை துண்டிக்கப்பட்டால், `MT5Account` ஸ்ட்ரீமிங் செயல்முறைகள் `execute_stream_with_reconnect` மூலம் மீண்டும் இணைக்க முயலும்.
* **Async generator:** இந்த method async generator-ஐ வழங்கும்; data-ஐப் பெற `async for` பயன்படுத்தவும்.
* **அளவுருக்கள் தேவையில்லை:** இந்த stream அனைத்து trade event-களுக்கும் தானாக subscribe செய்கிறது.
* **விரிவானது:** order-கள், position-கள் மற்றும் deal-களை (செயலில் உள்ளவை, வரலாற்று பதிவுகள்) பின்தொடர்கிறது.
* **Event அடிப்படையிலானது:** event நிகழ்ந்தவுடன் update வரும்; குறிப்பிட்ட இடைவெளியில் அல்ல.
* **பல பட்டியல்கள்:** ஒவ்வொரு update-லும் ஒரே நேரத்தில் பல வகை event-கள் இருக்கலாம்.
* **Resource management:** resource-களை விடுவிக்க முடித்ததும் stream-களை cancel செய்யவும்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) எல்லா trade event-களையும் கண்காணித்தல்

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

            # புதிய position-கள்
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[NEW POSITION] #{pos.index}")

            # மூடப்பட்ட position-கள்
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[மூடப்பட்டது POSITION] #{pos.index}")

            # புதுப்பிக்கப்பட்ட position-கள்
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[UPDATED POSITION] #{pos.index}")

            # புதிய pending order-கள்
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[NEW ORDER] #{order.index}")

            # நீக்கப்பட்ட pending order-கள்
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[REMOVED ORDER] #{order.index}")

            # கணக்குத் தகவல்
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ACCOUNT] கணக்கு balance: ${acc.balance:.2f}, "
                      f"Equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("trade கண்காணிப்பு நிறுத்தப்படுகிறது...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) trade event-களைப் பதிவு செய்தல்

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

            # புதிய position-களைப் பதிவு செய்தல்
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | Index: {pos.index}")

            # மூடப்பட்ட position-களைப் பதிவு செய்தல்
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | Index: {pos.index}")

            # புதுப்பிக்கப்பட்ட position-களைப் பதிவு செய்தல்
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | Index: {pos.index}")

            # புதிய pending order-களைப் பதிவு செய்தல்
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | Index: {order.index}")

            # order state மாற்றங்களைப் பதிவு செய்தல்
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Index: {order.index}")

            # புதிய deal-களைப் பதிவு செய்தல்
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- மொத்தம் பதிவு செய்யப்பட்ட event-கள்: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nபதிவாளர் நிறுத்தப்படுகிறது. மொத்த event-கள்: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) திறக்கப்பட்ட/மூடப்பட்ட position-களைக் கண்காணித்தல்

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

            # புதிய position-களைப் பின்தொடர்தல்
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] Position #{pos.index}")
                print(f"   செயலில் உள்ளவை: {len(active_positions)}, "
                      f"மொத்தம் திறக்கப்பட்டது: {total_opened}")

            # மூடப்பட்ட position-களைப் பின்தொடர்தல்
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[மூடப்பட்டது] Position #{pos.index}")
                print(f"   செயலில் உள்ளவை: {len(active_positions)}, "
                      f"மொத்தம் மூடப்பட்டது: {total_closed}")

            # தற்போதைய நிலையைப் பார்க்குதல்
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] தற்போதைய நிலை:")
                print(f"   செயலில் உள்ள position-கள்: {len(active_positions)}")
                print(f"   மொத்தம் திறக்கப்பட்டது: {total_opened}")
                print(f"   மொத்தம் மூடப்பட்டது: {total_closed}")
                print(f"   வெற்றி விகிதம்: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nகண்காணிப்பு நிறுத்தப்படுகிறது...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) நிகழ்நேர trade அறிவிப்புகள்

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

            # புதிய position-கள் குறித்து அறிவித்தல்
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[அறிவிப்பு] {count} புதிய position-கள் திறக்கப்பட்டன")

                if trade_data.account_info:
                    print(f"   தற்போதைய balance: ${trade_data.account_info.balance:.2f}")
                    print(f"   தற்போதைய equity: ${trade_data.account_info.equity:.2f}")

            # position மூடப்பட்டால் அறிவித்தல்
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[அறிவிப்பு] {count} position-கள் மூடப்பட்டன")

                if trade_data.account_info:
                    print(f"   தற்போதைய balance: ${trade_data.account_info.balance:.2f}")
                    print(f"   மொத்த profit: ${trade_data.account_info.profit:.2f}")

            # pending order-கள் குறித்து அறிவித்தல்
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[அறிவிப்பு] {count} pending order-கள் உருவாக்கப்பட்டன")

            # order செயல்படுத்தப்பட்டால் அறிவித்தல்
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[அறிவிப்பு] {count} pending order-கள் செயல்படுத்தப்பட்டன/ரத்து செய்யப்பட்டன")

    except KeyboardInterrupt:
        print("\nஅறிவிப்புகள் நிறுத்தப்படுகின்றன...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) trade புள்ளிவிவரச் சேகரிப்பு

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

        # இறுதிப் புள்ளிவிவரங்களை அச்சிடுதல்
        print("\n" + "=" * 60)
        print("வர்த்தகப் புள்ளிவிவர அறிக்கை")
        print("=" * 60)
        print(f"திறக்கப்பட்ட positions:     {stats['positions_opened']:>6,}")
        print(f"மூடப்பட்ட position-கள்:     {stats['positions_closed']:>6,}")
        print(f"மாற்றப்பட்ட position-கள்:   {stats['positions_modified']:>6,}")
        print(f"உருவாக்கப்பட்ட orders:       {stats['orders_created']:>6,}")
        print(f"நீக்கப்பட்ட orders:       {stats['orders_removed']:>6,}")
        print(f"நிறைவேற்றப்பட்ட deals:       {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# 5 நிமிடங்களுக்கு புள்ளிவிவரங்களைச் சேகரித்தல்
asyncio.run(collect_trade_statistics(300))
```

### 6) நிகழ்நேர trade ஒத்திசைவு

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index → position data
        self.orders = {}     # index → order data

    async def sync_trades(self, account):
        """Local state-ஐ MT5 account உடன் synchronize செய்யவும்"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # position-களை ஒத்திசைத்தல்
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] Added position #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] Removed position #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # position data-ஐப் புதுப்பித்தல்
                    print(f"[SYNC] Updated position #{pos.index}")

            # order-களை ஒத்திசைத்தல்
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] Added order #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] Removed order #{order.index}")

            # தற்போதைய நிலையைப் பார்க்குதல்
            print(f"\n[STATE] Local state: {len(self.positions)} positions, "
                  f"{len(self.orders)} orders\n")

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
        print("\nSynchronization நிறுத்தப்படுகிறது...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 தொடர்புடைய பக்கங்கள்

* [OnTradeTransaction](./on_trade_transaction.md) - மேலும் விரிவான transaction event-கள்
* [OnPositionProfit](./on_position_profit.md) - position profit புதுப்பிப்புகளை stream செய்தல்
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - தற்போதைய position snapshot-ஐப் பெறுதல்
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - வரலாற்று order-களைப் பெறுதல்

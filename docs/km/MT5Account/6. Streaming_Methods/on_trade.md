# Stream ព្រឹត្តិការណ៍ជួញដូរ

> **ស្នើ៖** ជាវព្រឹត្តិការណ៍ដែលទាក់ទងនឹងការជួញដូរទាំងអស់៖ order, deal, ទីតាំង។

**ព័ត៌មាន API៖**

* **Python API៖** `MT5Account.on_trade(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.SubscriptionService`
* **និយមន័យ proto៖** `OnTrade` (កំណត់ក្នុង `mt5-term-api-subscriptions.proto`)

### RPC

* **សេវា៖** `mt5_term_api.SubscriptionService`
* **វិធី៖** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **client កម្រិតទាប (បង្កើតរួច)៖** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to all trade-related events: orders, deals, positions.

        Yields:
            OnTradeData: Trade event data.
        """
```

**សារស្នើ៖**

```protobuf
message OnTradeRequest {
  // No parameters - subscribes to all trade events
}
```

## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី។** Stream ភ្លាមៗនៃសកម្មភាពជួញដូរទាំងអស់លើគណនី។
* **ហេតុអ្វីត្រូវការ។** តាមដានការជួញដូរ ចាប់ការប្រែប្រួលទីតាំង និងតាមដានការប្រតិបត្តិ order។
* **តាមព្រឹត្តិការណ៍។** បច្ចុប្បន្នភាពកើតឡើងភ្លាម ពេលមានព្រឹត្តិការណ៍ជួញដូរ។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បី៖

* តាមដានសកម្មភាពជួញដូរទាំងអស់ភ្លាមៗ
* ចាប់ពេលទីតាំងបើក ឬបិទ
* តាមដានវដ្ត order រង់ចាំ
* សរសេរប្រព័ន្ធកត់ត្រាព្រឹត្តិការណ៍ជួញដូរ
* ធ្វើការជូនដំណឹងជួញដូរ
* ធ្វើស្ថានភាពក្នុងម៉ាស៊ីនឱ្យត្រូវគ្នាជាមួយ MT5

---

## 🔽 បញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | ព្រឹត្តិការណ៍សម្រាប់បោះបង់ stream (ស្រេចចិត្ត) |

---

## ⬆️ លទ្ធផល - async generator

ត្រឡប់ async generator ដែលផ្តល់ object `OnTradeData`។

**វាល `OnTradeData`៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | ប្រភេទព្រឹត្តិការណ៍ |
| `event_data`                  | `OnTradeEventData`        | ព័ត៌មានព្រឹត្តិការណ៍លម្អិត |
| `account_info`                | `OnEventAccountInfo`      | ស្ថានភាពគណនីបច្ចុប្បន្ន |
| `terminal_instance_guid_id`   | `str`                     | អត្តសញ្ញាណ instance terminal |

**វាល `OnTradeEventData` (ទាំងអស់ជា repeated/បញ្ជី)៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | order រង់ចាំថ្មីដែលបានបង្កើត |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | order រង់ចាំដែលបានដកចេញ |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| order ដែលស្ថានភាពប្រែ |
| `new_positions`               | `repeated OnTradePositionInfo`    | ទីតាំងថ្មីដែលបានបើក |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | ទីតាំងដែលបានបិទ |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | ទីតាំងដែលបានកែ |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| order ប្រវត្តិថ្មី |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| order ប្រវត្តិដែលបានដកចេញ |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| order ប្រវត្តិដែលបានធ្វើបច្ចុប្បន្នភាព |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | deal ថ្មីក្នុងប្រវត្តិ |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | deal ដែលបានដកចេញពីប្រវត្តិ |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| deal ដែលបានធ្វើបច្ចុប្បន្នភាពក្នុងប្រវត្តិ |

**រចនាសម្ព័ន្ធ និងការប្រើ ENUM៖**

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

**enum ប្រភេទក្រុមព្រឹត្តិការណ៍ (MT5_SUB_ENUM_EVENT_GROUP_TYPE)៖**

ប្រើក្នុងវាល `OnTradeData.type`៖

| ឈ្មោះ | តម្លៃ | ការពិពណ៌នា |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | ព្រឹត្តិការណ៍ចំណេញ order |
| `OrderUpdate`  | 1     | ព្រឹត្តិការណ៍ធ្វើបច្ចុប្បន្នភាព order |

**ការប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**enum ដែលប្រើក្នុងរចនាសម្ព័ន្ធក្នុង៖**

enum ខាងក្រោមត្រូវបានប្រើដោយប្រភេទសារក្នុង `OnTradeEventData`៖

| រចនាសម្ព័ន្ធក្នុង | វាលដែលប្រើ | enum ដែលប្រើ |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

**enum ប្រភេទទីតាំង (SUB_ENUM_POSITION_TYPE)៖**

| ឈ្មោះ | តម្លៃ | ការពិពណ៌នា |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | ទីតាំង buy |
| `SUB_POSITION_TYPE_SELL`   | 1     | ទីតាំង sell |

**ការប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**enum មូលហេតុទីតាំង (SUB_ENUM_POSITION_REASON)៖**

| ឈ្មោះ | តម្លៃ | ការពិពណ៌នា |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | បើកទីតាំងពី terminal desktop |
| `SUB_POSITION_REASON_MOBILE`   | 1     | បើកទីតាំងពីកម្មវិធីទូរស័ព្ទ |
| `SUB_POSITION_REASON_WEB`      | 2     | បើកទីតាំងពី terminal web |
| `SUB_POSITION_REASON_EXPERT`   | 3     | Expert Advisor បើកទីតាំង |
| `SUB_POSITION_REASON_SL`       | 4     | បិទទីតាំងដោយ SL |
| `SUB_POSITION_REASON_TP`       | 5     | បិទទីតាំងដោយ TP |
| `SUB_POSITION_REASON_SO`       | 6     | បិទទីតាំងដោយ Stop Out |

**ការប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

**enum ប្រភេទ order (SUB_ENUM_ORDER_TYPE)៖**

| ឈ្មោះ | តម្លៃ | ការពិពណ៌នា |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | order buy ទីផ្សារ |
| `SUB_ORDER_TYPE_SELL`             | 1     | order sell ទីផ្សារ |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | order buy limit រង់ចាំ |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | order sell limit រង់ចាំ |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | order buy stop រង់ចាំ |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | order sell stop រង់ចាំ |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | order buy stop limit រង់ចាំ |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | order sell stop limit រង់ចាំ |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | បិទដោយទីតាំងផ្ទុយ |

**ការប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**enum ស្ថានភាព order (SUB_ENUM_ORDER_STATE)៖**

| ឈ្មោះ | តម្លៃ | ការពិពណ៌នា |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | order ត្រូវបានពិនិត្យ ប៉ុន្តែមិនទាន់ទទួល |
| `SUB_ORDER_STATE_PLACED`          | 1     | order ត្រូវបានទទួល |
| `SUB_ORDER_STATE_CANCELED`        | 2     | client លុបចោល order |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | order ប្រតិបត្តិបានមួយផ្នែក |
| `SUB_ORDER_STATE_FILLED`          | 4     | order ប្រតិបត្តិគ្រប់ |
| `SUB_ORDER_STATE_REJECTED`        | 5     | order ត្រូវបានបដិសេធ |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | order ផុតកំណត់ |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | order កំពុងចុះឈ្មោះ |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | order កំពុងកែ |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | order កំពុងលុប |

**ការប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**enum ប្រភេទ deal (SUB_ENUM_DEAL_TYPE)៖**

| ឈ្មោះ | តម្លៃ | ការពិពណ៌នា |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | deal buy |
| `SUB_DEAL_TYPE_SELL`                  | 1     | deal sell |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | ប្រតិបត្តិការ balance |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | ប្រតិបត្តិការ credit |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | កាត់បន្ថែម |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | កែតម្រូវ |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | bonus |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | commission |

**ការប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**enum ប្រភេទពេល order (SUB_ENUM_ORDER_TYPE_TIME)៖**

| ឈ្មោះ | តម្លៃ | ការពិពណ៌នា |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | មានសុពលភាពរហូតដល់លុប |
| `SUB_ORDER_TIME_DAY`           | 1     | មានសុពលភាពដល់ថ្ងៃជួញដូរបច្ចុប្បន្ន |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | មានសុពលភាពដល់កាលបរិច្ឆេទកំណត់ |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | មានសុពលភាពដល់ថ្ងៃកំណត់ |

**ការប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**enum ប្រភេទបំពេញ order (SUB_ENUM_ORDER_TYPE_FILLING)៖**

| ឈ្មោះ | តម្លៃ | ការពិពណ៌នា |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | បំពេញទាំងអស់ ឬលុប (Fill or Kill) |
| `SUB_ORDER_FILLING_IOC`      | 1     | ប្រតិបត្តិភ្លាម ឬលុប (Immediate or Cancel) |
| `SUB_ORDER_FILLING_BOC`      | 2     | ដាក់ក្នុងសៀវភៅ ឬលុប (Book or Cancel) |
| `SUB_ORDER_FILLING_RETURN`   | 3     | ទុកបរិមាណដែលនៅសល់ (Return) |

**ការប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**enum មូលហេតុ order (SUB_ENUM_ORDER_REASON)៖**

| ឈ្មោះ | តម្លៃ | ការពិពណ៌នា |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | ដាក់ order ពី terminal desktop |
| `SUB_ORDER_REASON_MOBILE`    | 2     | ដាក់ order ពីកម្មវិធីទូរស័ព្ទ |
| `SUB_ORDER_REASON_WEB`       | 3     | ដាក់ order ពី terminal web |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Expert Advisor ដាក់ order |
| `SUB_ORDER_REASON_SL`        | 5     | SL ធ្វើឱ្យ order ដំណើរការ |
| `SUB_ORDER_REASON_TP`        | 6     | TP ធ្វើឱ្យ order ដំណើរការ |
| `SUB_ORDER_REASON_SO`        | 7     | Stop Out ធ្វើឱ្យ order ដំណើរការ |

**ការប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**enum ប្រភេទចូល deal (SUB_ENUM_DEAL_ENTRY)៖**

| ឈ្មោះ | តម្លៃ | ការពិពណ៌នា |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | ចូលទីផ្សារ |
| `SUB_DEAL_ENTRY_OUT`       | 1     | ចេញពីទីផ្សារ |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | បញ្ច្រាស |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | បិទដោយទីតាំងផ្ទុយ |

**ការប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**enum មូលហេតុ deal (SUB_ENUM_DEAL_REASON)៖**

| ឈ្មោះ | តម្លៃ | ការពិពណ៌នា |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | deal ពី terminal desktop |
| `SUB_DEAL_REASON_MOBILE`             | 1     | deal ពីកម្មវិធីទូរស័ព្ទ |
| `SUB_DEAL_REASON_WEB`                | 2     | deal ពី terminal web |
| `SUB_DEAL_REASON_EXPERT`             | 3     | deal ដោយ Expert Advisor |
| `SUB_DEAL_REASON_SL`                 | 4     | deal ដោយ SL |
| `SUB_DEAL_REASON_TP`                 | 5     | deal ដោយ TP |
| `SUB_DEAL_REASON_SO`                 | 6     | deal ដោយ Stop Out |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | deal ដោយ rollover |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | deal ដោយ variation margin |
| `SUB_DEAL_REASON_SPLIT`              | 9     | deal ដោយ split |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | deal ដោយសកម្មភាពសាជីវកម្ម |

**ការប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 មេរៀន

ពន្យល់ម្តងមួយបន្ទាត់ ព្រមឧទាហរណ៍ មើល៖
**[OnTrade - របៀបដំណើរការ](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** វិធី streaming របស់ `MT5Account` ទាំងអស់មានការការពារកំហុស gRPC បណ្តោះអាសន្ន ហើយភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_stream_with_reconnect`។
* **Async generator៖** វិធីនេះត្រឡប់ async generator។ ប្រើ `async for` ដើម្បីទទួលទិន្នន័យ។
* **គ្មានប៉ារ៉ាម៉ែត្រ៖** Stream នេះជាវព្រឹត្តិការណ៍ជួញដូរទាំងអស់ដោយស្វ័យប្រវត្តិ។
* **គ្របដណ្តប់ទូលាយ៖** តាមដាន order, ទីតាំង និង deal (ទាំងកំពុងដំណើរការ និងប្រវត្តិ)។
* **តាមព្រឹត្តិការណ៍៖** បច្ចុប្បន្នភាពមកដល់ភ្លាមពេលមានព្រឹត្តិការណ៍ (មិនមែនតាមចន្លោះពេល)។
* **បញ្ជីច្រើន៖** បច្ចុប្បន្នភាពមួយអាចមានព្រឹត្តិការណ៍ច្រើនប្រភេទក្នុងពេលតែមួយ។
* **គ្រប់គ្រងធនធាន៖** តែងតែបោះបង់ stream ពេលរួច ដើម្បីដោះធនធាន។

---

## 🔗 ឧទាហរណ៍

### 1) តាមដានព្រឹត្តិការណ៍ជួញដូរទាំងអស់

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

            # New positions
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[NEW POSITION] #{pos.index}")

            # Closed positions
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[CLOSED POSITION] #{pos.index}")

            # Updated positions
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[UPDATED POSITION] #{pos.index}")

            # New pending orders
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[NEW ORDER] #{order.index}")

            # Removed pending orders
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[REMOVED ORDER] #{order.index}")

            # Account info
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ACCOUNT] Balance: ${acc.balance:.2f}, "
                      f"Equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("Stopping trade monitor...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) កត់ត្រាព្រឹត្តិការណ៍ជួញដូរ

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

            # Log new positions
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | Index: {pos.index}")

            # Log closed positions
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | Index: {pos.index}")

            # Log updated positions
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | Index: {pos.index}")

            # Log new pending orders
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | Index: {order.index}")

            # Log order state changes
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Index: {order.index}")

            # Log new deals
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Total events logged: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nStopping logger. Total events: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) តាមដានទីតាំងបើក/បិទ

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

            # Track new positions
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] Position #{pos.index}")
                print(f"   Active: {len(active_positions)}, "
                      f"Total opened: {total_opened}")

            # Track closed positions
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CLOSED] Position #{pos.index}")
                print(f"   Active: {len(active_positions)}, "
                      f"Total closed: {total_closed}")

            # Show current state
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] Current state:")
                print(f"   Active positions: {len(active_positions)}")
                print(f"   Total opened: {total_opened}")
                print(f"   Total closed: {total_closed}")
                print(f"   Win rate: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nStopping tracker...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) ការជូនដំណឹងជួញដូរភ្លាមៗ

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

            # Notify on new positions
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] {count} new position(s) opened")

                if trade_data.account_info:
                    print(f"   Current balance: ${trade_data.account_info.balance:.2f}")
                    print(f"   Current equity: ${trade_data.account_info.equity:.2f}")

            # Notify on closed positions
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] {count} position(s) closed")

                if trade_data.account_info:
                    print(f"   Current balance: ${trade_data.account_info.balance:.2f}")
                    print(f"   Total profit: ${trade_data.account_info.profit:.2f}")

            # Notify on pending orders
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] {count} pending order(s) created")

            # Notify on order execution
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] {count} pending order(s) executed/cancelled")

    except KeyboardInterrupt:
        print("\nStopping notifications...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) ប្រមូលស្ថិតិជួញដូរ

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

        # Print final statistics
        print("\n" + "=" * 60)
        print("TRADE STATISTICS REPORT")
        print("=" * 60)
        print(f"Positions opened:     {stats['positions_opened']:>6,}")
        print(f"Positions closed:     {stats['positions_closed']:>6,}")
        print(f"Positions modified:   {stats['positions_modified']:>6,}")
        print(f"Orders created:       {stats['orders_created']:>6,}")
        print(f"Orders removed:       {stats['orders_removed']:>6,}")
        print(f"Deals executed:       {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Collect statistics for 5 minutes
asyncio.run(collect_trade_statistics(300))
```

### 6) ធ្វើស្ថានភាពជួញដូរឱ្យត្រូវគ្នាភ្លាមៗ

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> position data
        self.orders = {}     # index -> order data

    async def sync_trades(self, account):
        """Synchronize local state with MT5 account"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Sync positions
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] Added position #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] Removed position #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # Update position data
                    print(f"[SYNC] Updated position #{pos.index}")

            # Sync orders
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] Added order #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] Removed order #{order.index}")

            # Show current state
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
        print("\nStopping synchronizer...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 មើលផងដែរ

* [OnTradeTransaction](./on_trade_transaction.md) - ព្រឹត្តិការណ៍ប្រតិបត្តិការលម្អិតជាង
* [OnPositionProfit](./on_position_profit.md) - Stream បច្ចុប្បន្នភាពចំណេញទីតាំង
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - យកស្ថានភាពទីតាំងពេលនេះ
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - យក order ប្រវត្តិ

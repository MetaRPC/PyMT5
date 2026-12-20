# យក order កន្លងមក

> **ស្នើ៖** ទិន្នន័យ order កន្លងមកក្នុងចន្លោះពេលដែលកំណត់ ទាញតាមទំព័រ។

**ព័ត៌មាន API៖**

* **API កម្រិតទាប៖** `MT5Account.order_history(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.AccountHelper`
* **និយមន័យ proto៖** `OrderHistory` (កំណត់ក្នុង `mt5-term-api-account-helper.proto`)
* **enum ក្នុងវិធីនេះ៖** 8 enum សរុប 66 ថេរ (បញ្ចូល 1, លទ្ធផល 7)

### RPC

* **សេវា៖** `mt5_term_api.AccountHelper`
* **វិធី៖** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **client កម្រិតទាប (បង្កើតរួច)៖** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី។** យក order និង deal កន្លងមកក្នុងចន្លោះពេល ជាមួយការតម្រៀប និងការទាញតាមទំព័រ។
* **ហេតុអ្វីត្រូវការ។** វិភាគប្រវត្តិជួញដូរ គណនាស្ថិតិ និងពិនិត្យ order។
* **ពេលណាគួរប្រើ។** ប្រើវិធីនេះសម្រាប់ប្រវត្តិ order។ ប្រើ `positions_history()` សម្រាប់ទីតាំងបិទ។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បីយកទិន្នន័យជួញដូរកន្លងមក៖

* យក order និង deal កន្លងមកក្នុងចន្លោះកាលបរិច្ឆេទ
* វិភាគលទ្ធផលជួញដូរ
* គណនាស្ថិតិចំណេញ/ខាត
* ពិនិត្យសកម្មភាពជួញដូរ
* នាំចេញប្រវត្តិជួញដូរ
* ទាញតាមទំព័របានពេលទិន្នន័យច្រើន

---

## 📚 មេរៀន

ចង់បានការពន្យល់ម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ មើល៖
**-> [order_history - របៀបដំណើរការ](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## ហត្ថលេខាវិធី

```python
async def order_history(
    self,
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: account_helper_pb2.BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OrdersHistoryData
```

**សារស្នើ៖**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**សារឆ្លើយ៖**

```protobuf
message OrderHistoryReply {
  oneof response {
    OrdersHistoryData data = 1;
    Error error = 2;
  }
}

message OrdersHistoryData {
  int32 arrayTotal = 1;
  int32 pageNumber = 2;
  int32 itemsPerPage = 3;
  repeated HistoryData history_data = 4;
}
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| --- | --- | --- |
| `from_dt` | `datetime` (ចាំបាច់) | ម៉ោងចាប់ផ្តើមសម្រាប់សួរប្រវត្តិ (ម៉ោងម៉ាស៊ីនមេ) |
| `to_dt` | `datetime` (ចាំបាច់) | ម៉ោងបញ្ចប់សម្រាប់សួរប្រវត្តិ (ម៉ោងម៉ាស៊ីនមេ) |
| `sort_mode` | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | របៀបតម្រៀប (តាមម៉ោង ឬលេខ ticket) |
| `page_number` | `int` (ស្រេចចិត្ត) | លេខទំព័រពេលទាញតាមទំព័រ (លំនាំដើម 0) |
| `items_per_page` | `int` (ស្រេចចិត្ត) | ចំនួនក្នុងមួយទំព័រ (លំនាំដើម 0 = ទាំងអស់) |
| `deadline` | `datetime` (ស្រេចចិត្ត) | deadline សម្រាប់ការហៅ gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (ស្រេចចិត្ត) | event សម្រាប់បោះបង់ប្រតិបត្តិការ |

**របៀបប្រើ៖**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Get last 7 days history
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    page_number=0,
    items_per_page=100
)
```

---

## ⬆️ លទ្ធផល - `OrdersHistoryData`

| វាល | ប្រភេទ | ប្រភេទ Python | ការពិពណ៌នា |
| --- | --- | --- | --- |
| `arrayTotal` | `int32` | `int` | ចំនួនកំណត់ត្រាសរុប (គ្រប់ទំព័រ) |
| `pageNumber` | `int32` | `int` | លេខទំព័របច្ចុប្បន្ន |
| `itemsPerPage` | `int32` | `int` | ចំនួនក្នុងមួយទំព័រ |
| `history_data` | `repeated HistoryData` | `list[HistoryData]` | បញ្ជីកំណត់ត្រា order/deal កន្លងមក |
| `next_page_token` | `string` | `str` | ទស្សន៍ទ្រង់ទំព័របន្ទាប់ (ទទេបើជាទំព័រចុងក្រោយ) |

**HistoryData នីមួយៗមាន៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| --- | --- | --- |
| `index` | `uint32` | លេខសន្ទស្សន៍ក្នុងលទ្ធផល |
| `history_order` | `OrderHistoryData` | លម្អិត order (បើមាន) |
| `history_deal` | `DealHistoryData` | លម្អិត deal (បើមាន) |

**វាល OrderHistoryData៖**

- `ticket` (uint64) - លេខ ticket របស់ order
- `setup_time` (Timestamp) - ម៉ោងដាក់ order
- `done_time` (Timestamp) - ម៉ោងអនុវត្ត order
- `state` (BMT5_ENUM_ORDER_STATE) - ស្ថានភាព order
- `price_current` (double) - តម្លៃបច្ចុប្បន្ន
- `price_open` (double) - តម្លៃបើក order
- `stop_limit` (double) - តម្លៃ stop limit
- `stop_loss` (double) - កម្រិត stop loss
- `take_profit` (double) - កម្រិត take profit
- `volume_current` (double) - បរិមាណបច្ចុប្បន្ន
- `volume_initial` (double) - បរិមាណដើម
- `magic_number` (int64) - លេខ Expert Advisor
- `type` (BMT5_ENUM_ORDER_TYPE) - ប្រភេទ order
- `time_expiration` (Timestamp) - ម៉ោងផុតកំណត់ order
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - ប្រភេទបំពេញ
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - អាយុ order
- `position_id` (uint64) - ticket ទីតាំង
- `symbol` (string) - ឈ្មោះ symbol
- `external_id` (string) - លេខខាងក្រៅ
- `comment` (string) - មតិ order
- `account_login` (int64) - login គណនី
- `setup_time_utc` (Timestamp) - ម៉ោងដាក់ order (UTC)
- `done_time_utc` (Timestamp) - ម៉ោងអនុវត្ត order (UTC)
- `time_expiration_utc` (Timestamp) - ម៉ោងផុតកំណត់ order (UTC)

**វាល DealHistoryData៖**

- `ticket` (uint64) - លេខ ticket របស់ deal
- `profit` (double) - ចំណេញ deal
- `commission` (double) - commission
- `fee` (double) - កម្រៃបន្ថែម
- `price` (double) - តម្លៃ deal
- `stop_loss` (double) - កម្រិត stop loss ពេល deal
- `take_profit` (double) - កម្រិត take profit ពេល deal
- `swap` (double) - swap
- `volume` (double) - បរិមាណ deal
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - ប្រភេទចូល
- `time` (Timestamp) - ម៉ោង deal
- `type` (BMT5_ENUM_DEAL_TYPE) - ប្រភេទ deal
- `reason` (BMT5_ENUM_DEAL_REASON) - មូលហេតុ deal
- `position_id` (uint64) - លេខទីតាំង
- `comment` (string) - មតិ deal
- `symbol` (string) - ឈ្មោះ symbol
- `external_id` (string) - លេខខាងក្រៅ
- `account_login` (int64) - login គណនី
- `time_utc` (Timestamp) - ម៉ោង deal (UTC)
- `order` (uint64) - ticket order ដែលបង្កើត deal
- `magic` (int64) - លេខ magic របស់ Expert Advisor

---

## 🧱 enum ពាក់ព័ន្ធ (ពី proto)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

កំណត់ក្នុង `mt5-term-api-account-helper.proto`។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| --- | --- | --- |
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | តម្រៀបតាមម៉ោងបើក ឡើង |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | តម្រៀបតាមម៉ោងបើក ចុះ |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | តម្រៀបតាមម៉ោងបិទ ឡើង |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | តម្រៀបតាមម៉ោងបិទ ចុះ |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | តម្រៀបតាមលេខ ticket ឡើង |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | តម្រៀបតាមលេខ ticket ចុះ |

**របៀបប្រើ៖**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

កំណត់ក្នុង `mt5-term-api-account-helper.proto`។ ប្រើក្នុង `OrderHistoryData` ដើម្បីបង្ហាញស្ថានភាព order។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| --- | --- | --- |
| `BMT5_ORDER_STATE_STARTED` | 0 | order ត្រូវបានពិនិត្យ ប៉ុន្តែ broker មិនទាន់ទទួល |
| `BMT5_ORDER_STATE_PLACED` | 1 | order ត្រូវបានទទួល |
| `BMT5_ORDER_STATE_CANCELED` | 2 | អតិថិជនបោះបង់ order |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | order អនុវត្តមួយផ្នែក |
| `BMT5_ORDER_STATE_FILLED` | 4 | order អនុវត្តអស់ |
| `BMT5_ORDER_STATE_REJECTED` | 5 | order ត្រូវបានបដិសេធ |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | order ផុតកំណត់ |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | order កំពុងចុះឈ្មោះ (ដាក់ចូលប្រព័ន្ធជួញដូរ) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | order កំពុងកែ (ប្តូរប៉ារ៉ាម៉ែត្រ) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | order កំពុងលុប (ដកចេញពីប្រព័ន្ធជួញដូរ) |

**របៀបប្រើ៖**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check order state in history
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"Order {item.history_order.ticket} was filled")
```

### `BMT5_ENUM_ORDER_TYPE`

កំណត់ក្នុង `mt5-term-api-account-helper.proto`។ ប្រើក្នុង `OrderHistoryData` ដើម្បីបង្ហាញប្រភេទ order។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| --- | --- | --- |
| `BMT5_ORDER_TYPE_BUY` | 0 | order Buy ទីផ្សារ |
| `BMT5_ORDER_TYPE_SELL` | 1 | order Sell ទីផ្សារ |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | order រង់ចាំ Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | order រង់ចាំ Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | order រង់ចាំ Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | order រង់ចាំ Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | order រង់ចាំ Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | order រង់ចាំ Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | បិទដោយទីតាំងផ្ទុយ |

**របៀបប្រើ៖**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filter buy orders
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"Buy order: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

កំណត់ក្នុង `mt5-term-api-account-helper.proto`។ ប្រើក្នុង `OrderHistoryData` ដើម្បីបង្ហាញប្រភេទបំពេញ order។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| --- | --- | --- |
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill — បំពេញអស់ ឬបោះបង់ |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel — បំពេញភ្លាម ឬបោះបង់ |
| `BMT5_ORDER_FILLING_RETURN` | 2 | របៀបអនុវត្ត Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel — ដាក់ក្នុងសៀវភៅ ឬបោះបង់ |

**របៀបប្រើ៖**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check filling type
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"FOK order: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

កំណត់ក្នុង `mt5-term-api-account-helper.proto`។ ប្រើក្នុង `OrderHistoryData` ដើម្បីបង្ហាញអាយុ order។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| --- | --- | --- |
| `BMT5_ORDER_TIME_GTC` | 0 | Good till cancel — នៅរហូតដល់បោះបង់ |
| `BMT5_ORDER_TIME_DAY` | 1 | Good till current trade day — រហូតដល់ចុងថ្ងៃជួញដូរ |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good till specified date — រហូតដល់កាលបរិច្ឆេទកំណត់ |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good till specified day — រហូតដល់ថ្ងៃកំណត់ |

**របៀបប្រើ៖**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check time type
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"GTC order: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

កំណត់ក្នុង `mt5-term-api-account-helper.proto`។ ប្រើក្នុង `DealHistoryData` ដើម្បីបង្ហាញប្រភេទចូល deal។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| --- | --- | --- |
| `BMT5_DEAL_ENTRY_IN` | 0 | ចូល |
| `BMT5_DEAL_ENTRY_OUT` | 1 | ចេញ |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | បញ្ច្រាស |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | បិទដោយទីតាំងផ្ទុយ |

**របៀបប្រើ៖**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check deal entry type
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"Entry in deal: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

កំណត់ក្នុង `mt5-term-api-account-helper.proto`។ ប្រើក្នុង `DealHistoryData` ដើម្បីបង្ហាញប្រភេទ deal។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| --- | --- | --- |
| `BMT5_DEAL_TYPE_BUY` | 0 | Buy |
| `BMT5_DEAL_TYPE_SELL` | 1 | Sell |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | balance |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | credit |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | កម្រៃបន្ថែម |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | កែតម្រូវ |
| `BMT5_DEAL_TYPE_BONUS` | 6 | bonus |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | commission បន្ថែម |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | commission ប្រចាំថ្ងៃ |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | commission ប្រចាំខែ |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | commission ភ្នាក់ងារប្រចាំថ្ងៃ |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | commission ភ្នាក់ងារប្រចាំខែ |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | អត្រាការប្រាក់ |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | deal Buy ដែលបោះបង់ |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | deal Sell ដែលបោះបង់ |
| `BMT5_DEAL_DIVIDEND` | 15 | dividend |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | dividend franked |
| `BMT5_DEAL_TAX` | 17 | ពន្ធ |

**របៀបប្រើ៖**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filter buy/sell deals
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"Buy deal: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"Balance operation: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

កំណត់ក្នុង `mt5-term-api-account-helper.proto`។ ប្រើក្នុង `DealHistoryData` ដើម្បីបង្ហាញមូលហេតុ deal។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| --- | --- | --- |
| `BMT5_DEAL_REASON_CLIENT` | 0 | deal ដាក់ដោយដៃ |
| `BMT5_DEAL_REASON_MOBILE` | 1 | deal ដាក់ពីទូរស័ព្ទ |
| `BMT5_DEAL_REASON_WEB` | 2 | deal ដាក់ពីវេប |
| `BMT5_DEAL_REASON_EXPERT` | 3 | deal ដាក់ដោយ EA |
| `BMT5_DEAL_REASON_SL` | 4 | deal ដាក់ដោយសារ Stop Loss |
| `BMT5_DEAL_REASON_TP` | 5 | deal ដាក់ដោយសារ Take Profit |
| `BMT5_DEAL_REASON_SO` | 6 | deal ដាក់ដោយសារ Stop Out |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | deal ដោយសារ rollover |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | deal ដោយសារ variation margin |
| `BMT5_DEAL_REASON_SPLIT` | 9 | deal ដោយសារ split |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | deal ដោយសារ corporate action |

**របៀបប្រើ៖**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check deal reason
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Stop Loss deal: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"EA deal: {item.history_deal.ticket}")
```

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ម៉ោងម៉ាស៊ីនមេ៖** ប៉ារ៉ាម៉ែត្រ `from_dt` និង `to_dt` ប្រើម៉ោងម៉ាស៊ីនមេ មិនមែន UTC។
* **ទាញតាមទំព័រ៖** ប្រើ `page_number` និង `items_per_page` ពេលទិន្នន័យច្រើន។ ដាក់ `items_per_page=0` ដើម្បីយកលទ្ធផលទាំងអស់។
* **ចំនួនសរុប៖** វាល `arrayTotal` បង្ហាញចំនួនកំណត់ត្រាសរុបគ្រប់ទំព័រ។
* **ភ្ជាប់ឡើងវិញដោយស្វ័យប្រវត្តិ៖** មានការការពារកំហុស gRPC បណ្តោះអាសន្ន។
* **ត្រូវភ្ជាប់សិន៖** ហៅ `connect_by_host_port()` ឬ `connect_by_server_name()` សិន។
* **ហៅស្របគ្នាបាន៖** ហៅស្របគ្នាពី task asyncio ច្រើនបានដោយសុវត្ថិភាព។
* **ការគ្រប់គ្រង UUID៖** ម៉ាស៊ីនមេបង្កើត UUID របស់ terminal ដោយស្វ័យប្រវត្តិ បើអ្នកមិនដាក់។ បើចង់គ្រប់គ្រងផ្ទាល់ (ឧទាហរណ៍ក្នុងករណី streaming) ដាក់ `id_=uuid4()` ពេលបង្កើត។

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ យកប្រវត្តិ 7 ថ្ងៃចុងក្រោយ

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Last 7 days
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"Total records: {data.arrayTotal}")
        print(f"Returned: {len(data.history_data)} records")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Deal #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### ឧទាហរណ៍ 2៖ យកប្រវត្តិជាមួយការទាញតាមទំព័រ

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Get all history records using pagination"""
    all_records = []
    page = 0

    while True:
        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
            page_number=page,
            items_per_page=page_size
        )

        print(f"[OK] Page {page + 1}: {len(data.history_data)} records")

        all_records.extend(data.history_data)

        # Check if we got all records
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] Total records retrieved: {len(all_records)}")
    return all_records

# Usage:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### ឧទាហរណ៍ 3៖ គណនាចំណេញសរុបក្នុងរយៈពេល

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Calculate total profit for time period"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # Get all
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"Total profit ({from_dt.date()} to {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# Usage:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### ឧទាហរណ៍ 4៖ យកប្រវត្តិជួញដូរថ្ងៃនេះ

```python
async def get_today_history(account: MT5Account):
    """Get all trades from today"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nToday's trading activity:")
    print(f"Total records: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# Usage:
await get_today_history(account)
```

### ឧទាហរណ៍ 5៖ នាំចេញប្រវត្តិទៅ CSV

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """Export order history to CSV file"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Time', 'Symbol', 'Type', 'Volume',
            'Price', 'Profit', 'Commission', 'Swap'
        ])

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                time = deal.time.ToDatetime()
                writer.writerow([
                    deal.ticket,
                    time.strftime('%Y-%m-%d %H:%M:%S'),
                    deal.symbol,
                    deal.type,
                    deal.volume,
                    deal.price,
                    deal.profit,
                    deal.commission,
                    deal.swap
                ])

    print(f"[OK] Exported {data.arrayTotal} records to {filename}")

# Usage:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### ឧទាហរណ៍ 6៖ យកការជួញដូរឈ្នះ ធៀប ចាញ់

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analyze winning vs losing trades"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print(f"\nTrading Statistics:")
    print(f"  Total trades: {total_trades}")
    print(f"  Wins: {wins} ({win_rate:.1f}%)")
    print(f"  Losses: {losses}")
    print(f"  Win profit: ${total_win_profit:.2f}")
    print(f"  Loss profit: ${total_loss_profit:.2f}")
    print(f"  Net profit: ${result['net_profit']:+.2f}")

    return result

# Usage:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## លំនាំប្រើញឹកញាប់

### យកប្រវត្តិតាម symbol

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Filter history by symbol"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### គណនាចំណេញប្រចាំថ្ងៃ

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Calculate profit per day"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt, items_per_page=0)

    daily_profit = defaultdict(float)

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            date = deal.time.ToDatetime().date()
            daily_profit[date] += deal.profit

    return dict(daily_profit)
```

---

## 📚 មើលផងដែរ

* [positions_history](./positions_history.md) - យកទីតាំងបិទកន្លងមក
* [opened_orders](./opened_orders.md) - យក order ដែលកំពុងបើក
* [positions_total](./positions_total.md) - យកចំនួនទីតាំងបើក

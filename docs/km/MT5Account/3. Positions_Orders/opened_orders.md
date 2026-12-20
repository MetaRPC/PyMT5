# យក order និងទីតាំងដែលកំពុងបើក

> **ស្នើ៖** ស្ថានភាពពេញរបស់ order និងទីតាំងដែលកំពុងបើកទាំងអស់ ជាមួយព័ត៌មានលម្អិត។

**ព័ត៌មាន API៖**

* **API កម្រិតទាប៖** `MT5Account.opened_orders(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.AccountHelper`
* **និយមន័យ proto៖** `OpenedOrders` (កំណត់ក្នុង `mt5-term-api-account-helper.proto`)

### RPC

* **សេវា៖** `mt5_term_api.AccountHelper`
* **វិធី៖** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **client កម្រិតទាប (បង្កើតរួច)៖** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី។** យកព័ត៌មានលម្អិតពេញរបស់ order រង់ចាំ និងទីតាំងបើកទាំងអស់។
* **ហេតុអ្វីត្រូវការ។** មើលស្ថានភាពជួញដូរបច្ចុប្បន្នឲ្យគ្រប់ ជាមួយលម្អិត order/ទីតាំង។
* **ពេលណាគួរប្រើ។** ប្រើវិធីនេះពេលចង់បានព័ត៌មានពេញ។ ប្រើ `positions_total()` បើចង់បានតែចំនួន និង `opened_orders_tickets()` បើចង់បានតែលេខ ticket។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បីយកព័ត៌មានលម្អិតអំពី order និងទីតាំងបច្ចុប្បន្ន៖

* យក order រង់ចាំទាំងអស់ (Buy Limit, Sell Stop ។ល។)
* យកទីតាំងបើកទាំងអស់ (Buy/Sell ជាមួយ P/L)
* តាមដានស្ថានភាពជួញដូរបច្ចុប្បន្ន
* សរសេរការគ្រប់គ្រងទីតាំង
* បង្ហាញ order/ទីតាំងបច្ចុប្បន្នក្នុង UI
* គណនាទំហំបើកសរុប

---

## 📚 មេរៀន

ចង់បានការពន្យល់ម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ មើល៖
**-> [opened_orders - របៀបដំណើរការ](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## ហត្ថលេខាវិធី

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**សារស្នើ៖**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**សារឆ្លើយ៖**

```protobuf
message OpenedOrdersReply {
  oneof response {
    OpenedOrdersData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersData {
  repeated OpenedOrderInfo opened_orders = 1;
  repeated PositionInfo position_infos = 2;
}
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| --- | --- | --- |
| `sort_mode` | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | របៀបតម្រៀប order (តាមម៉ោង ឬលេខ ticket) |
| `deadline` | `datetime` (ស្រេចចិត្ត) | deadline សម្រាប់ការហៅ gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (ស្រេចចិត្ត) | event សម្រាប់បោះបង់ប្រតិបត្តិការ |

**ជម្រើស deadline៖**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# With sort mode and deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# Default sort (by open time ascending)
data = await account.opened_orders()
```

---

## ⬆️ លទ្ធផល - `OpenedOrdersData`

| វាល | ប្រភេទ | ប្រភេទ Python | ការពិពណ៌នា |
| --- | --- | --- | --- |
| `opened_orders` | `repeated OpenedOrderInfo` | `list[OpenedOrderInfo]` | បញ្ជី order រង់ចាំ |
| `position_infos` | `repeated PositionInfo` | `list[PositionInfo]` | បញ្ជីទីតាំងបើក |

**តម្លៃត្រឡប់៖** វិធីនេះត្រឡប់ object `OpenedOrdersData` ដែលអានបញ្ជីទាំងពីរជា attribute បាន។

### `OpenedOrderInfo` (ធាតុក្នុង `opened_orders`) — order រង់ចាំ

| វាល | ប្រភេទ | ការពិពណ៌នា |
| --- | --- | --- |
| `index` | `uint32` | លេខសន្ទស្សន៍ចាប់ពីសូន្យក្នុងបញ្ជីលទ្ធផល |
| `ticket` | `uint64` | ticket របស់ order (លេខសម្គាល់តែមួយ) |
| `price_current` | `double` | តម្លៃទីផ្សារបច្ចុប្បន្ន |
| `price_open` | `double` | តម្លៃដែលស្នើ/បើករបស់ order |
| `stop_limit` | `double` | តម្លៃកេះ stop-limit |
| `stop_loss` | `double` | តម្លៃ Stop Loss |
| `take_profit` | `double` | តម្លៃ Take Profit |
| `volume_current` | `double` | បរិមាណនៅសល់ (មិនទាន់បំពេញ) ជា lot |
| `volume_initial` | `double` | បរិមាណដើមជា lot |
| `magic_number` | `int64` | លេខ magic របស់ Expert Advisor |
| `reason` | `int32` | កូដមូលហេតុបង្កើត order |
| `type` | `BMT5_ENUM_ORDER_TYPE` | ប្រភេទ order (buy/sell/limit/stop/…) |
| `state` | `BMT5_ENUM_ORDER_STATE` | ស្ថានភាព order (បានដាក់/បានបំពេញ/…) |
| `time_expiration` | `Timestamp` | ម៉ោងផុតកំណត់ (ម៉ោងម៉ាស៊ីនមេ) |
| `time_setup` | `Timestamp` | ម៉ោងដាក់ (ម៉ោងម៉ាស៊ីនមេ) |
| `time_done` | `Timestamp` | ម៉ោងអនុវត្ត/បោះបង់ (ម៉ោងម៉ាស៊ីនមេ) |
| `type_filling` | `BMT5_ENUM_ORDER_TYPE_FILLING` | គោលការណ៍បំពេញ |
| `type_time` | `BMT5_ENUM_ORDER_TYPE_TIME` | គោលការណ៍ផុតកំណត់ |
| `position_id` | `int64` | លេខទីតាំងដែល order នេះជាកម្មសិទ្ធិ |
| `position_by_id` | `int64` | លេខទីតាំងផ្ទុយ (សម្រាប់ close-by) |
| `symbol` | `string` | symbol ជួញដូរ |
| `external_id` | `string` | លេខខាងក្រៅខាង broker |
| `comment` | `string` | មតិ order |
| `account_login` | `int64` | login គណនី (ម្ចាស់) |
| `time_expiration_utc` | `Timestamp` | ម៉ោងផុតកំណត់ (UTC) |
| `time_setup_utc` | `Timestamp` | ម៉ោងដាក់ (UTC) |
| `time_done_utc` | `Timestamp` | ម៉ោងអនុវត្ត/បោះបង់ (UTC) |

### `PositionInfo` (ធាតុក្នុង `position_infos`) — ទីតាំងបើក

| វាល | ប្រភេទ | ការពិពណ៌នា |
| --- | --- | --- |
| `index` | `uint32` | លេខសន្ទស្សន៍ចាប់ពីសូន្យក្នុងបញ្ជីលទ្ធផល |
| `ticket` | `uint64` | ticket របស់ទីតាំង (លេខសម្គាល់តែមួយ) |
| `open_time` | `Timestamp` | ម៉ោងបើកទីតាំង (ម៉ោងម៉ាស៊ីនមេ) |
| `volume` | `double` | បរិមាណទីតាំងជា lot |
| `price_open` | `double` | តម្លៃបើក |
| `stop_loss` | `double` | តម្លៃ Stop Loss |
| `take_profit` | `double` | តម្លៃ Take Profit |
| `price_current` | `double` | តម្លៃទីផ្សារបច្ចុប្បន្ន |
| `swap` | `double` | swap បូកបន្លំ |
| `profit` | `double` | ចំណេញ/ខាតអណ្តែតបច្ចុប្បន្ន |
| `last_update_time` | `Timestamp` | ម៉ោងធ្វើបច្ចុប្បន្នភាពចុងក្រោយ (ម៉ោងម៉ាស៊ីនមេ) |
| `type` | `BMT5_ENUM_POSITION_TYPE` | ប្រភេទទីតាំង (buy/sell) |
| `magic_number` | `int64` | លេខ magic របស់ Expert Advisor |
| `identifier` | `int64` | លេខសម្គាល់ទីតាំង |
| `reason` | `BMT5_ENUM_POSITION_REASON` | មូលហេតុដែលបើកទីតាំង |
| `symbol` | `string` | symbol ជួញដូរ |
| `comment` | `string` | មតិទីតាំង |
| `external_id` | `string` | លេខខាងក្រៅខាង broker |
| `position_commission` | `double` | commission របស់ទីតាំង |
| `account_login` | `int64` | login គណនី (ម្ចាស់) |
| `open_time_utc` | `Timestamp` | ម៉ោងបើកទីតាំង (UTC) |
| `last_update_time_utc` | `Timestamp` | ម៉ោងធ្វើបច្ចុប្បន្នភាពចុងក្រោយ (UTC) |

---

## 🧱 enum ពាក់ព័ន្ធ (ពី proto)

> **កំណត់សម្គាល់៖** ក្នុងកូដ Python អ្នកប្រើ enum ពី module `account_helper_pb2` បាន។ វិធីនេះប្រើ **7 enum** សរុប **40 ថេរ**។

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

កំណត់ក្នុង `mt5-term-api-account-helper.proto`។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| --- | --- | --- |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | តម្រៀបតាមម៉ោងបើក (ចាស់មុន) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | តម្រៀបតាមម៉ោងបើក (ថ្មីមុន) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | តម្រៀបតាមលេខ ticket (ឡើង) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | តម្រៀបតាមលេខ ticket (ចុះ) |

**របៀបប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (សម្រាប់វាល `OpenedOrderInfo.type`)

កំណត់ក្នុង `mt5-term-api-account-helper.proto`។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| --- | --- | --- |
| `BMT5_ORDER_TYPE_BUY` | 0 | order Buy ទីផ្សារ (ទីតាំង long) |
| `BMT5_ORDER_TYPE_SELL` | 1 | order Sell ទីផ្សារ (ទីតាំង short) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | order រង់ចាំ Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | order រង់ចាំ Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | order រង់ចាំ Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | order រង់ចាំ Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | order Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | order Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | order បិទដោយទីតាំងផ្ទុយ |

**របៀបប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check order type
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Buy Limit order: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (សម្រាប់វាល `OpenedOrderInfo.state`)

កំណត់ក្នុង `mt5-term-api-account-helper.proto`។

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

# Check order state
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"Order {order.ticket} is active")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (សម្រាប់វាល `OpenedOrderInfo.type_filling`)

កំណត់ក្នុង `mt5-term-api-account-helper.proto`។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| --- | --- | --- |
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill — បំពេញអស់ ឬបោះបង់ |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel — បំពេញបរិមាណដែលមាន |
| `BMT5_ORDER_FILLING_RETURN` | 2 | របៀបអនុវត្ត Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel — ដាក់ order ក្នុងសៀវភៅ |

**របៀបប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check filling type
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Order {order.ticket} uses Fill-or-Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (សម្រាប់វាល `OpenedOrderInfo.type_time`)

កំណត់ក្នុង `mt5-term-api-account-helper.proto`។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| --- | --- | --- |
| `BMT5_ORDER_TIME_GTC` | 0 | Good Till Cancelled |
| `BMT5_ORDER_TIME_DAY` | 1 | Good Till Day (រហូតដល់ចុងថ្ងៃ) |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good Till Specified time |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good Till Specified day (រហូតដល់ចុងថ្ងៃដែលកំណត់) |

**របៀបប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check time type
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Order {order.ticket} is GTC")
```

### `BMT5_ENUM_POSITION_TYPE` (សម្រាប់វាល `PositionInfo.type`)

កំណត់ក្នុង `mt5-term-api-account-helper.proto`។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| --- | --- | --- |
| `BMT5_POSITION_TYPE_BUY` | 0 | ទីតាំង Buy (long) |
| `BMT5_POSITION_TYPE_SELL` | 1 | ទីតាំង Sell (short) |

**របៀបប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check position type
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"Long position: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (សម្រាប់វាល `PositionInfo.reason`)

កំណត់ក្នុង `mt5-term-api-account-helper.proto`។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| --- | --- | --- |
| `BMT5_POSITION_REASON_CLIENT` | 0 | ទីតាំងបើកដោយដៃពីអតិថិជន |
| `BMT5_POSITION_REASON_MOBILE` | 1 | ទីតាំងបើកតាមកម្មវិធីទូរស័ព្ទ |
| `BMT5_POSITION_REASON_WEB` | 2 | ទីតាំងបើកតាមវេប |
| `BMT5_POSITION_REASON_EXPERT` | 3 | ទីតាំងបើកដោយ Expert Advisor |
| `ORDER_REASON_SL` | 4 | ទីតាំងបិទដោយ Stop Loss |
| `ORDER_REASON_TP` | 5 | ទីតាំងបិទដោយ Take Profit |
| `ORDER_REASON_SO` | 6 | ទីតាំងបិទដោយ Stop Out |

**របៀបប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check position reason
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Position {pos.ticket} opened by EA")
```

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញដោយស្វ័យប្រវត្តិ៖** វិធី `MT5Account` ទាំងអស់មានការការពារកំហុស gRPC បណ្តោះអាសន្ន និងភ្ជាប់ឡើងវិញតាម `execute_with_reconnect`។
* **timeout លំនាំដើម៖** បើ `deadline` ជា `None` វិធីនេះរង់ចាំមិនកំណត់ (ឬរហូតដល់ timeout របស់ម៉ាស៊ីនមេ)។
* **បញ្ជីពីរដាច់គ្នា៖** order និងទីតាំងត្រឡប់មកក្នុងបញ្ជីដាច់គ្នា — ពិនិត្យទាំងពីរ។
* **ត្រូវភ្ជាប់សិន៖** អ្នកត្រូវហៅ `connect_by_host_port()` ឬ `connect_by_server_name()` មុនប្រើវិធីនេះ។
* **ព័ត៌មានពេញ៖** វិធីនេះត្រឡប់ព័ត៌មាន order/ទីតាំងគ្រប់ — ប្រើ `opened_orders_tickets()` បើចង់បានបន្ទុកស្រាល។
* **ហៅស្របគ្នាបាន៖** វិធី async ទាំងអស់ហៅស្របគ្នាពី task asyncio ច្រើនបានដោយសុវត្ថិភាព។
* **ការគ្រប់គ្រង UUID៖** ម៉ាស៊ីនមេបង្កើត UUID របស់ terminal ដោយស្វ័យប្រវត្តិ បើអ្នកមិនដាក់។ បើចង់គ្រប់គ្រងផ្ទាល់ (ឧទាហរណ៍ក្នុងករណី streaming) ដាក់ `id_=uuid4()` ពេលបង្កើត។

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ យក order និងទីតាំងដែលបើកទាំងអស់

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
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.opened_orders(
            sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
            deadline=deadline
        )

        print(f"Pending orders: {len(data.opened_orders)}")
        print(f"Open positions: {len(data.position_infos)}")

        # Show positions
        for pos in data.position_infos:
            print(f"Position #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # Show orders
        for order in data.opened_orders:
            print(f"Order #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### ឧទាហរណ៍ 2៖ រាប់ order និងទីតាំងដាច់គ្នា

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """Get summary of opened orders and positions"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] Pending orders: {summary['orders_count']}")
    print(f"[OK] Open positions: {summary['positions_count']}")
    print(f"[OK] Total: {summary['total_count']}")

    return summary

# Usage:
summary = await get_opened_summary(account)
```

### ឧទាហរណ៍ 3៖ គណនាចំណេញ/ខាតអណ្តែតសរុប

```python
async def get_total_profit(account: MT5Account) -> float:
    """Calculate total floating profit/loss from all positions"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"Total floating P/L: ${total_profit:+.2f}")
    return total_profit

# Usage:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] Account in loss: ${profit:.2f}")
```

### ឧទាហរណ៍ 4៖ រកទីតាំងតាម symbol

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """Get all open positions for specific symbol"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] Found {len(positions)} position(s) for {symbol}")
    return positions

# Usage:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### ឧទាហរណ៍ 5៖ បង្ហាញទីតាំងជាមួយលម្អិត

```python
async def display_positions(account: MT5Account):
    """Display all positions with formatted output"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] No open positions")
        return

    print(f"\n{'='*80}")
    print(f"OPEN POSITIONS ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Symbol':<10} {'Volume':<8} {'Price':<10} {'Current':<10} {'Profit':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'TOTAL:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# Usage:
await display_positions(account)
```

### ឧទាហរណ៍ 6៖ តាមដាន order/ទីតាំងថ្មី

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """Monitor for changes in orders/positions"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # Collect all current tickets
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # Detect new items
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] New {item_type}: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] Closed {item_type}: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Usage:
# await monitor_opened(account, interval=5.0)
```

### ឧទាហរណ៍ 7៖ យកទីតាំងតម្រៀបតាមចំណេញ

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """Get positions with worst performance"""
    data = await account.opened_orders()

    # Sort by profit (worst first)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nWorst {limit} positions:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# Usage:
worst = await get_worst_positions(account, limit=5)
```

### ឧទាហរណ៍ 8៖ ពិនិត្យថា symbol មានទីតាំងបើក

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """Check if symbol has open position"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] Position found for {symbol}")
    else:
        print(f"[INFO] No position for {symbol}")

    return has_pos

# Usage:
if not await has_position_for_symbol(account, "EURUSD"):
    print("Can open new EURUSD position")
```

---

## លំនាំប្រើញឹកញាប់

### រកទីតាំងរហ័ស

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """Find specific position by ticket"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### គណនាទំហំបើកតាម symbol

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """Calculate total volume per symbol"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 មើលផងដែរ

* [positions_total](./positions_total.md) - យកតែចំនួន (លឿនជាង)
* [opened_orders_tickets](./opened_orders_tickets.md) - យកតែលេខ ticket
* [positions_history](./positions_history.md) - យកទីតាំងបិទកន្លងមក
* [order_history](./order_history.md) - យក order កន្លងមក

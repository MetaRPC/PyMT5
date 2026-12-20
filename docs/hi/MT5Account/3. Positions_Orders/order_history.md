# पुराने Orders का इतिहास प्राप्त करें

> **Request:** pagination support के साथ तय समय-सीमा के भीतर पुराने orders का data प्राप्त करें।

**API जानकारी:**

* **Low-level API:** `MT5Account.order_history(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित)
* **gRPC सेवा:** `mt5_term_api.AccountHelper`
* **Proto परिभाषा:** `OrderHistory` (defined in `mt5-term-api-account-helper.proto`)
* **इस method में enums:** 8 enums और कुल 66 constants (1 input, 7 output)

### RPC

* **सेवा:** `mt5_term_api.AccountHelper`
* **विधि:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **जनरेट किया गया Low-level client:** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 ज़रूरी बातें

* **यह क्या करता है।** समय-सीमा के भीतर पुराने orders और deals को sorting और pagination के साथ देता है।
* **इसकी ज़रूरत क्यों पड़ती है।** trading history का विश्लेषण करने, आँकड़ों की गणना और orders का audit करने के लिए।
* **कब इस्तेमाल करें।** order history के लिए इसे इस्तेमाल करें। बंद positions के लिए `positions_history()` चुनें।

---

## 🎯 उद्देश्य

पुराना trading data प्राप्त करने के लिए इसका उपयोग करें:

* दी गई तारीख़ों के बीच के पुराने orders और deals प्राप्त करें।
* trading performance का विश्लेषण करें।
* profit/loss के आँकड़ों की गणना करें।
* trading गतिविधियों का audit करें।
* trading history export करें।
* बड़े data के लिए pagination का उपयोग करें।

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**-> [order_history - यह कैसे काम करता है](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## Method Signature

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

**Request message:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**Reply message:**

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

## 🔽 इनपुट

| पैरामीटर       | प्रकार                                 | विवरण                                          |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (required)                | history query का शुरू होने का समय (server time)           |
| `to_dt`         | `datetime` (required)                | history query का समाप्त होने का समय (server time)             |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | sort करने का तरीका (समय या ticket ID के अनुसार)           |
| `page_number`   | `int` (optional)                     | pagination में page number (default 0)               |
| `items_per_page`| `int` (optional)                     | हर page पर items (default 0 = सभी)                     |
| `deadline`      | `datetime` (optional)                | gRPC call की समय-सीमा (UTC datetime)            |
| `cancellation_event` | `asyncio.Event` (optional)      | operation रद्द करने के लिए event                        |

**उदाहरण:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# प्राप्त करें: last 7 days history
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

## ⬆️ आउटपुट - `OrdersHistoryData`

| फ़ील्ड           | प्रकार                    | Python प्रकार           | विवरण                              |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | सभी pages के records की कुल संख्या      |
| `pageNumber`    | `int32`                 | `int`                 | मौजूदा page number                      |
| `itemsPerPage`  | `int32`                 | `int`                 | हर page पर items                           |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | पुराने order/deal records की सूची    |
| `next_page_token` | `string`              | `str`                 | अगले page का cursor (आखिरी page पर खाली) |

**हर HistoryData में ये शामिल हैं:**

| फ़ील्ड           | प्रकार               | विवरण                                          |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | परिणामों में index                              |
| `history_order` | `OrderHistoryData` | order की जानकारी (यदि उपलब्ध हो)                        |
| `history_deal`  | `DealHistoryData`  | deal की जानकारी (यदि उपलब्ध हो)                         |

**OrderHistoryData के fields:**

- `ticket` (uint64) - order का ticket number
- `setup_time` (Timestamp) - order दर्ज करने का समय
- `done_time` (Timestamp) - order execute होने का समय
- `state` (BMT5_ENUM_ORDER_STATE) - order की स्थिति
- `price_current` (double) - मौजूदा कीमत
- `price_open` (double) - order खुलने की कीमत
- `stop_limit` (double) - Stop Limit की कीमत
- `stop_loss` (double) - Stop Loss का स्तर
- `take_profit` (double) - Take Profit का स्तर
- `volume_current` (double) - मौजूदा volume
- `volume_initial` (double) - शुरुआती volume
- `magic_number` (int64) - Expert Advisor की ID
- `type` (BMT5_ENUM_ORDER_TYPE) - order का type
- `time_expiration` (Timestamp) - order की expiration का समय
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - भरने का type
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - order की validity अवधि
- `position_id` (uint64) - position ticket
- `symbol` (string) - symbol का नाम
- `external_id` (string) - बाहरी ID
- `comment` (string) - order पर comment
- `account_login` (int64) - account login
- `setup_time_utc` (Timestamp) - order दर्ज करने का समय (UTC)
- `done_time_utc` (Timestamp) - order execute होने का समय (UTC)
- `time_expiration_utc` (Timestamp) - order की समाप्ति का समय (UTC)

**DealHistoryData के fields:**

- `ticket` (uint64) - deal का ticket number
- `profit` (double) - deal का profit
- `commission` (double) - commission
- `fee` (double) - अतिरिक्त fee
- `price` (double) - deal की कीमत
- `stop_loss` (double) - Stop Loss का स्तर at deal time
- `take_profit` (double) - Take Profit का स्तर at deal time
- `swap` (double) - swap
- `volume` (double) - deal का volume
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - entry का type
- `time` (Timestamp) - deal का समय
- `type` (BMT5_ENUM_DEAL_TYPE) - deal का type
- `reason` (BMT5_ENUM_DEAL_REASON) - deal का कारण
- `position_id` (uint64) - position ID
- `comment` (string) - deal पर comment
- `symbol` (string) - symbol का नाम
- `external_id` (string) - बाहरी ID
- `account_login` (int64) - account login
- `time_utc` (Timestamp) - deal का समय (UTC)
- `order` (uint64) - deal से जुड़ा order ticket
- `magic` (int64) - Expert Advisor का magic number

---

## 🧱 संबंधित enum (proto से)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

`mt5-term-api-account-helper.proto` में परिभाषित है।

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | खुलने के समय के बढ़ते क्रम में |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | खुलने के समय के घटते क्रम में |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | बंद होने के समय के बढ़ते क्रम में |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | बंद होने के समय के घटते क्रम में |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | ticket ID के बढ़ते क्रम में |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | ticket ID के घटते क्रम में |

**उदाहरण:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

`mt5-term-api-account-helper.proto` में परिभाषित। `OrderHistoryData` में order state बताने के लिए इस्तेमाल होता है।

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | order की जाँच हो गई, पर broker ने अभी स्वीकार नहीं किया |
| `BMT5_ORDER_STATE_PLACED` | 1 | order स्वीकार कर लिया गया |
| `BMT5_ORDER_STATE_CANCELED` | 2 | client ने order cancel कर दिया |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | order का कुछ हिस्सा execute हुआ |
| `BMT5_ORDER_STATE_FILLED` | 4 | order पूरी तरह execute हुआ |
| `BMT5_ORDER_STATE_REJECTED` | 5 | order अस्वीकार हुआ |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | order की अवधि समाप्त हुई |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | order दर्ज किया जा रहा है (trading system में भेजा जा रहा है) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | order में बदलाव किया जा रहा है (parameters बदले जा रहे हैं) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | order हटाया जा रहा है (trading system से निकाला जा रहा है) |

**उदाहरण:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# जाँचें: order state in history
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"order {item.history_order.ticket} भर गया")
```

### `BMT5_ENUM_ORDER_TYPE`

`mt5-term-api-account-helper.proto` में परिभाषित। `OrderHistoryData` में order type बताने के लिए इस्तेमाल होता है।

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | BUY market order |
| `BMT5_ORDER_TYPE_SELL` | 1 | SELL market order |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | BUY Limit pending order |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | SELL Limit pending order |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | BUY Stop pending order |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | SELL Stop pending order |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | BUY Stop Limit pending order |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | SELL Stop Limit pending order |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | opposite position से बंद करने का order |

**उदाहरण:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# BUY orders filter करें
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"BUY order: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

`mt5-term-api-account-helper.proto` में परिभाषित। `OrderHistoryData` में order filling type बताने के लिए इस्तेमाल होता है।

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | पूरा volume भरें, नहीं तो cancel करें |
| `BMT5_ORDER_FILLING_IOC` | 1 | तुरंत उपलब्ध volume भरें, बाकी cancel करें |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | order book में रखें, नहीं तो cancel करें |

**उदाहरण:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# जाँचें: filling type
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"FOK order: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

`mt5-term-api-account-helper.proto` में परिभाषित। `OrderHistoryData` में order lifetime बताने के लिए इस्तेमाल होता है।

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | cancel किए जाने तक मान्य |
| `BMT5_ORDER_TIME_DAY` | 1 | मौजूदा trading day के अंत तक मान्य |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | तय तारीख़ तक मान्य |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | तय दिन तक मान्य |

**उदाहरण:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# जाँचें: time type
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"GTC order: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

`mt5-term-api-account-helper.proto` में परिभाषित। `DealHistoryData` में deal entry type बताने के लिए इस्तेमाल होता है।

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | position खोलने वाली entry |
| `BMT5_DEAL_ENTRY_OUT` | 1 | position बंद करने वाली entry |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | position को reverse करना |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | दूसरी position से बंद करना |

**उदाहरण:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# जाँचें: deal entry type
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"deal में entry: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

`mt5-term-api-account-helper.proto` में परिभाषित। `DealHistoryData` में deal type बताने के लिए इस्तेमाल होता है।

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | BUY |
| `BMT5_DEAL_TYPE_SELL` | 1 | SELL |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | balance में समायोजन |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | credit |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | अतिरिक्त charge |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | correction |
| `BMT5_DEAL_TYPE_BONUS` | 6 | bonus |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | अतिरिक्त commission |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | दैनिक commission |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | मासिक commission |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | दैनिक agent commission |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | मासिक agent commission |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | ब्याज |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | रद्द किया गया BUY deal |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | रद्द किया गया SELL deal |
| `BMT5_DEAL_DIVIDEND` | 15 | लाभांश |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | कर-क्रेडिट वाला लाभांश |
| `BMT5_DEAL_TAX` | 17 | कर |

**उदाहरण:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# BUY/SELL deals filter करें
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"BUY deal: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"Balance का operation: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

`mt5-term-api-account-helper.proto` में परिभाषित। `DealHistoryData` में deal का reason बताने के लिए इस्तेमाल होता है।

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | client ने deal manually किया |
| `BMT5_DEAL_REASON_MOBILE` | 1 | mobile application से किया गया deal |
| `BMT5_DEAL_REASON_WEB` | 2 | web platform से किया गया deal |
| `BMT5_DEAL_REASON_EXPERT` | 3 | Expert Advisor ने किया deal |
| `BMT5_DEAL_REASON_SL` | 4 | Stop Loss के कारण हुआ deal |
| `BMT5_DEAL_REASON_TP` | 5 | Take Profit के कारण हुआ deal |
| `BMT5_DEAL_REASON_SO` | 6 | Stop Out के कारण हुआ deal |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | rollover के कारण हुआ deal |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | variation margin के कारण हुआ deal |
| `BMT5_DEAL_REASON_SPLIT` | 9 | split के कारण हुआ deal |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | corporate action के कारण हुआ deal |

**उदाहरण:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# जाँचें: deal reason
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Stop Loss deal: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"EA deal: {item.history_deal.ticket}")
```

---

## 🧩 ध्यान रखने योग्य बातें और सुझाव

* **Server का समय:** `from_dt` और `to_dt` parameters server time इस्तेमाल करते हैं, UTC नहीं।
* **Pagination:** बड़े data के लिए `page_number` और `items_per_page` इस्तेमाल करें। सभी results पाने के लिए `items_per_page=0` रखें।
* **कुल रिकॉर्ड:** `arrayTotal` field सभी pages के records की कुल संख्या दिखाती है।
* **अपने-आप दोबारा connection:** अस्थायी gRPC errors से बचाव की सुविधा built-in है।
* **Connection ज़रूरी है:** पहले `connect_by_host_port()` या `connect_by_server_name()` call करें।
* **Thread safety:** इसे कई asyncio tasks से एक साथ call करना सुरक्षित है।
* **UUID handling:** UUID न देने पर server terminal instance के लिए UUID अपने-आप बनाता है। 
  स्पष्ट रूप से तय करने के लिए (जैसे streaming के दौरान), constructor में `id_=uuid4()` दें।
  
---

## 🔗 इस्तेमाल के उदाहरण

### 1) पिछले 7 दिनों का history प्राप्त करें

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
        # पिछले 7 दिनों की history
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"कुल रिकॉर्ड: {data.arrayTotal}")
        print(f"लौटाए गए रिकॉर्ड: {len(data.history_data)}")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"deal #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) pagination के साथ history प्राप्त करें

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """pagination से history के सभी records प्राप्त करें।"""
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

        print(f"[OK] पेज {page + 1}: {len(data.history_data)} रिकॉर्ड")

        all_records.extend(data.history_data)

        # जाँचें: if we got all records
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] कुल रिकॉर्ड प्राप्त हुए: {len(all_records)}")
    return all_records

# इस्तेमाल:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) अवधि का कुल profit निकालें

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """दी गई अवधि का कुल profit निकालें।"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # प्राप्त करें: all
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"कुल profit ({from_dt.date()} से {to_dt.date()} तक): ${total_profit:+.2f}")
    return total_profit

# इस्तेमाल:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) आज का trading history प्राप्त करें

```python
async def get_today_history(account: MT5Account):
    """आज के सभी trades प्राप्त करें।"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nआज's trading activity:")
    print(f"कुल रिकॉर्ड: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# इस्तेमाल:
await get_today_history(account)
```

### 5) history को CSV में export करें

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """order history को CSV file में export करें।"""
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

    print(f"[OK] export हो गए: {data.arrayTotal} रिकॉर्ड to {filename}")

# इस्तेमाल:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) लाभ वाले और नुकसान वाले trades प्राप्त करें

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """मुनाफ़े वाले और घाटे वाले trades का विश्लेषण करें।"""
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

    print(f"\nTrading के आँकड़े:")
    print(f"  कुल trades: {total_trades}")
    print(f"  जीतें: {wins} ({win_rate:.1f}%)")
    print(f"  हार: {losses}")
    print(f"  मुनाफ़े वाले trades का profit: ${total_win_profit:.2f}")
    print(f"  घाटे वाले trades का कुल loss: ${total_loss_profit:.2f}")
    print(f"  शुद्ध profit: ${result['net_profit']:+.2f}")

    return result

# इस्तेमाल:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## आम इस्तेमाल के तरीके

### प्राप्त करें: history for specific symbol

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """symbol के आधार पर history filter करें।"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### गणना करें: daily profit

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """हर दिन का profit निकालें।"""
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

## 📚 यह भी देखें

* [positions_history](./positions_history.md) - बंद हुई पुरानी positions का history प्राप्त करें
* [opened_orders](./opened_orders.md) - अभी खुले orders प्राप्त करें
* [positions_total](./positions_total.md) - खुली positions की संख्या प्राप्त करें

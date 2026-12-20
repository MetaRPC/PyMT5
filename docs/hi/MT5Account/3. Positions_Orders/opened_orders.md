# अभी खुली Orders और Positions प्राप्त करें

> **Request:** अभी खुली सभी orders और positions का पूरा snapshot और विस्तृत जानकारी प्राप्त करें।

**API जानकारी:**

* **Low-level API:** `MT5Account.opened_orders(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित)
* **gRPC सेवा:** `mt5_term_api.AccountHelper`
* **Proto परिभाषा:** `OpenedOrders` (defined in `mt5-term-api-account-helper.proto`)

### RPC

* **सेवा:** `mt5_term_api.AccountHelper`
* **विधि:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **जनरेट किया गया Low-level client:** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 ज़रूरी बातें

* **यह क्या करता है।** सभी pending orders और खुली positions की पूरी जानकारी देता है।
* **इसकी ज़रूरत क्यों पड़ती है।** मौजूदा trading state और सभी orders/positions का पूरा overview पाने के लिए।
* **कब इस्तेमाल करें।** पूरी जानकारी चाहिए तो इसका उपयोग करें। सिर्फ गिनती के लिए `positions_total()` और केवल ticket IDs के लिए `opened_orders_tickets()` इस्तेमाल करें।

---

## 🎯 उद्देश्य

मौजूदा orders और positions की विस्तृत जानकारी पाने के लिए इसका उपयोग करें:

* सभी pending orders प्राप्त करें (जैसे Buy Limit, Sell Stop)।
* सभी खुली positions प्राप्त करें (BUY/SELL और P/L सहित)।
* मौजूदा trading स्थिति पर नज़र रखें।
* position management का logic लागू करें।
* मौजूदा orders/positions को UI में दिखाएँ।
* कुल exposure की गणना करें।

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**-> [opened_orders - यह कैसे काम करता है](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## Method Signature

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**Request message:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Reply message:**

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

## 🔽 इनपुट

| पैरामीटर     | प्रकार                              | विवरण                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | orders को sort करने का तरीका (समय या ticket ID के अनुसार) |
| `deadline`    | `datetime` (optional)             | gRPC call की समय-सीमा (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | operation रद्द करने के लिए event                    |

**Deadline के विकल्प:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# sort mode और deadline के साथ
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# default sort (खुलने के समय का आरोही क्रम)
data = await account.opened_orders()
```

---

## ⬆️ आउटपुट - `OpenedOrdersData`

| फ़ील्ड             | प्रकार                        | Python प्रकार               | विवरण                              |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | pending orders की सूची                   |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | खुली positions की सूची                   |

**Return value:** method `OpenedOrdersData` object लौटाता है; दोनों सूचियाँ इसके attributes के रूप में उपलब्ध हैं।

### `OpenedOrderInfo` (`opened_orders` का item) — pending order

| फ़ील्ड                  | प्रकार                          | विवरण                                            |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | परिणाम सूची में शून्य से शुरू होने वाला index                    |
| `ticket`               | `uint64`                      | order ticket (unique ID)                               |
| `price_current`        | `double`                      | मौजूदा market price                                   |
| `price_open`           | `double`                      | order की माँगी गई/खुलने की कीमत                      |
| `stop_limit`           | `double`                      | Stop Limit order का trigger price                               |
| `stop_loss`            | `double`                      | Stop Loss की कीमत                                        |
| `take_profit`          | `double`                      | Take Profit की कीमत                                      |
| `volume_current`       | `double`                      | बचा हुआ (अभी तक न भरा गया) volume, lots में                    |
| `volume_initial`       | `double`                      | lots में शुरुआती volume                                 |
| `magic_number`         | `int64`                       | Expert Advisor का magic number                            |
| `reason`               | `int32`                       | order बनाए जाने का कारण बताने वाला code                             |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | order का type (BUY/SELL/LIMIT/STOP आदि)                     |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | order की स्थिति (placed/filled आदि)                          |
| `time_expiration`      | `Timestamp`                   | expiration का समय (server time)                          |
| `time_setup`           | `Timestamp`                   | order देने का समय (server time)                           |
| `time_done`            | `Timestamp`                   | execution/cancellation का समय (server time)              |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| order भरने की policy                                         |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | समाप्ति की policy                                      |
| `position_id`          | `int64`                       | इस order से जुड़ी position की id                      |
| `position_by_id`       | `int64`                       | विपरीत position की id (close-by के लिए)                    |
| `symbol`               | `string`                      | trading symbol                                         |
| `external_id`          | `string`                      | broker का external ID                                |
| `comment`              | `string`                      | order पर comment                                          |
| `account_login`        | `int64`                       | खाते का login (owner)                                  |
| `time_expiration_utc`  | `Timestamp`                   | expiration का समय (UTC)                                  |
| `time_setup_utc`       | `Timestamp`                   | दर्ज किए जाने का समय (UTC)                                   |
| `time_done_utc`        | `Timestamp`                   | execution/cancellation का समय (UTC)                      |

### `PositionInfo` (`position_infos` का item) — खुली position

| फ़ील्ड                   | प्रकार                        | विवरण                                 |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | परिणाम सूची में शून्य से शुरू होने वाला index         |
| `ticket`                | `uint64`                    | position ticket (unique ID)                 |
| `open_time`             | `Timestamp`                 | position खुलने का समय (server time)            |
| `volume`                | `double`                    | lots में position का volume                     |
| `price_open`            | `double`                    | खुलने की कीमत                                  |
| `stop_loss`             | `double`                    | Stop Loss की कीमत                             |
| `take_profit`           | `double`                    | Take Profit की कीमत                           |
| `price_current`         | `double`                    | मौजूदा market price                        |
| `swap`                  | `double`                    | जमा हुआ swap                            |
| `profit`                | `double`                    | मौजूदा floating profit/loss                |
| `last_update_time`      | `Timestamp`                 | आखिरी update का समय (server time)              |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | position का type (BUY/SELL)                    |
| `magic_number`          | `int64`                     | Expert Advisor का magic number                 |
| `identifier`            | `int64`                     | position identifier                         |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | position खोले जाने का कारण              |
| `symbol`                | `string`                    | trading symbol                              |
| `comment`               | `string`                    | position पर comment                            |
| `external_id`           | `string`                    | broker का external ID                     |
| `position_commission`   | `double`                    | position का commission                 |
| `account_login`         | `int64`                     | खाते का login (owner)                       |
| `open_time_utc`         | `Timestamp`                 | position खुलने का समय (UTC)                     |
| `last_update_time_utc`  | `Timestamp`                 | आखिरी update का समय (UTC)                      |

---

## 🧱 संबंधित enum (proto से)

> **ध्यान दें:** Python code में `account_helper_pb2` module के enums इस्तेमाल करें। इस method में कुल **7 enums** और **40 constants** हैं।

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

`mt5-term-api-account-helper.proto` में परिभाषित।

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | खुलने के समय के अनुसार, सबसे पुराना पहले |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | खुलने के समय के अनुसार, सबसे नया पहले |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | ticket ID के बढ़ते क्रम में |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | ticket ID के घटते क्रम में |

**उदाहरण:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (`OpenedOrderInfo.type` field के लिए)

`mt5-term-api-account-helper.proto` में परिभाषित।

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | BUY market order (long position) |
| `BMT5_ORDER_TYPE_SELL` | 1 | SELL market order (short position) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | BUY Limit pending order |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | SELL Limit pending order |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | BUY Stop pending order |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | SELL Stop pending order |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | BUY Stop Limit order |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | SELL Stop Limit order |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | opposite position के ज़रिए बंद करने का order |

**उदाहरण:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# जाँचें: order type
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"BUY LIMIT order: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (`OpenedOrderInfo.state` field के लिए)

`mt5-term-api-account-helper.proto` में परिभाषित।

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | order की जाँच हो गई है, लेकिन broker ने अभी स्वीकार नहीं किया |
| `BMT5_ORDER_STATE_PLACED` | 1 | order स्वीकार कर लिया गया है |
| `BMT5_ORDER_STATE_CANCELED` | 2 | client ने order cancel कर दिया |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | order का कुछ हिस्सा execute हुआ है |
| `BMT5_ORDER_STATE_FILLED` | 4 | order पूरी तरह execute हुआ है |
| `BMT5_ORDER_STATE_REJECTED` | 5 | order अस्वीकार कर दिया गया |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | order की अवधि समाप्त हो गई |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | order दर्ज किया जा रहा है (trading system में भेजा जा रहा है) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | order में बदलाव किया जा रहा है (parameters बदले जा रहे हैं) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | order हटाया जा रहा है (trading system से निकाला जा रहा है) |

**उदाहरण:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# जाँचें: order state
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"order {order.ticket} सक्रिय है")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (`OpenedOrderInfo.type_filling` field के लिए)

`mt5-term-api-account-helper.proto` में परिभाषित।

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | पूरा volume भरें, नहीं तो order cancel करें |
| `BMT5_ORDER_FILLING_IOC` | 1 | तुरंत उपलब्ध volume भरें, बाकी cancel करें |
| `BMT5_ORDER_FILLING_RETURN` | 2 | RETURN execution mode |
| `BMT5_ORDER_FILLING_BOC` | 3 | order book में रखें, नहीं तो cancel करें |

**उदाहरण:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# जाँचें: filling type
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"order {order.ticket} Fill-or-Kill policy इस्तेमाल करता है")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (`OpenedOrderInfo.type_time` field के लिए)

`mt5-term-api-account-helper.proto` में परिभाषित।

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | cancel किए जाने तक मान्य (Good Till Cancelled) |
| `BMT5_ORDER_TIME_DAY` | 1 | दिन के अंत तक मान्य (Good Till Day) |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | तय समय तक मान्य (Good Till Specified) |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | तय दिन के अंत तक मान्य (Good Till Specified day) |

**उदाहरण:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# जाँचें: time type
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"order {order.ticket} GTC है")
```

### `BMT5_ENUM_POSITION_TYPE` (`PositionInfo.type` field के लिए)

`mt5-term-api-account-helper.proto` में परिभाषित।

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | BUY position (long) |
| `BMT5_POSITION_TYPE_SELL` | 1 | SELL position (short) |

**उदाहरण:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# जाँचें: position type
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"लंबी position: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (`PositionInfo.reason` field के लिए)

`mt5-term-api-account-helper.proto` में परिभाषित।

| Constant | Value | विवरण |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | client ने position manually खोली |
| `BMT5_POSITION_REASON_MOBILE` | 1 | position mobile application से खोली गई |
| `BMT5_POSITION_REASON_WEB` | 2 | position web platform से खोली गई |
| `BMT5_POSITION_REASON_EXPERT` | 3 | position Expert Advisor ने खोली |
| `ORDER_REASON_SL` | 4 | Stop Loss से position बंद हुई |
| `ORDER_REASON_TP` | 5 | Take Profit से position बंद हुई |
| `ORDER_REASON_SO` | 6 | Stop Out से position बंद हुई |

**उदाहरण:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# जाँचें: position reason
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"EA ने position {pos.ticket} खोली")
```

---

## 🧩 ध्यान रखने योग्य बातें और सुझाव

* **Automatic reconnection:** सभी `MT5Account` methods में अस्थायी gRPC errors से बचने के लिए `execute_with_reconnect` के ज़रिए automatic reconnection की सुविधा है।
* **Default timeout:** अगर `deadline` की value `None` है, तो method response आने या server timeout होने तक प्रतीक्षा करेगा।
* **दो अलग सूचियाँ:** orders और positions अलग-अलग सूचियों में लौटते हैं — दोनों जाँचें।
* **Connection required:** इस method को इस्तेमाल करने से पहले `connect_by_host_port()` या `connect_by_server_name()` call करें।
* **पूरी जानकारी:** यह method orders और positions का पूरा विवरण लौटाता है। कम payload के लिए `opened_orders_tickets()` इस्तेमाल करें।
* **Thread safety:** सभी async methods को कई asyncio tasks से एक साथ call करना सुरक्षित है।
* **UUID handling:** UUID न देने पर server terminal instance के लिए UUID अपने-आप बनाता है। इसे खुद तय करने के लिए (जैसे streaming में), constructor को `id_=uuid4()` दें।

---

## 🔗 इस्तेमाल के उदाहरण

### 1) अभी खुली सभी orders और positions प्राप्त करें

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

        print(f"Pending orders की संख्या: {len(data.opened_orders)}")
        print(f"खुली positions: {len(data.position_infos)}")

        # दिखाएँ: positions
        for pos in data.position_infos:
            print(f"position #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # दिखाएँ: orders
        for order in data.opened_orders:
            print(f"order #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) orders और positions अलग-अलग गिनें

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """खुले orders और positions का सारांश प्राप्त करें।"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] pending orders की संख्या: {summary['orders_count']}")
    print(f"[OK] खुली positions: {summary['positions_count']}")
    print(f"[OK] कुल: {summary['total_count']}")

    return summary

# इस्तेमाल:
summary = await get_opened_summary(account)
```

### 3) कुल floating P/L की गणना करें

```python
async def get_total_profit(account: MT5Account) -> float:
    """सभी positions के कुल floating profit/loss की गणना करें।"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"कुल floating P/L: ${total_profit:+.2f}")
    return total_profit

# इस्तेमाल:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] खाते में नुकसान: ${profit:.2f}")
```

### 4) symbol के आधार पर positions खोजें

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """किसी खास symbol की सभी खुली positions प्राप्त करें।"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] {symbol} की {len(positions)} positions मिलीं")
    return positions

# इस्तेमाल:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) positions की विस्तृत जानकारी दिखाएँ

```python
async def display_positions(account: MT5Account):
    """सभी positions को व्यवस्थित रूप में दिखाएँ।"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] कोई position खुली नहीं है")
        return

    print(f"\n{'='*80}")
    print(f"खुली POSITIONS ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'symbol':<10} {'Volume':<8} {'Price':<10} {'मौजूदा price':<10} {'profit':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'TOTAL:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# इस्तेमाल:
await display_positions(account)
```

### 6) नए orders/positions पर नज़र रखें

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """orders/positions में होने वाले बदलावों पर नज़र रखें।"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # सभी मौजूदा ticket IDs इकट्ठा करें
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # नए items पहचानें
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] नया {item_type}: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] {item_type} बंद हुआ: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# इस्तेमाल:
# await monitor_opened(account, interval=5.0)
```

### 7) profit के अनुसार positions sort करें

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """सबसे खराब प्रदर्शन वाली positions प्राप्त करें।"""
    data = await account.opened_orders()

    # profit के अनुसार sort करें (सबसे कम profit पहले)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nसबसे खराब {limit} positions:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# इस्तेमाल:
worst = await get_worst_positions(account, limit=5)
```

### 8) जाँचें कि symbol की कोई position खुली है या नहीं

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """जाँचें कि symbol की कोई position खुली है या नहीं।"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] {symbol} की position मिली")
    else:
        print(f"[INFO] {symbol} की कोई position नहीं है")

    return has_pos

# इस्तेमाल:
if not await has_position_for_symbol(account, "EURUSD"):
    print("नई EURUSD position खोल सकते हैं")
```

---

## आम इस्तेमाल के तरीके

### position जल्दी खोजें

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """ticket ID के आधार पर कोई खास position खोजें।"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### गणना करें: exposure by symbol

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """हर symbol के लिए कुल volume की गणना करें।"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 यह भी देखें

* [positions_total](./positions_total.md) - केवल संख्या प्राप्त करें (ज़्यादा तेज़)
* [opened_orders_tickets](./opened_orders_tickets.md) - केवल ticket IDs प्राप्त करें
* [positions_history](./positions_history.md) - बंद positions का history प्राप्त करें
* [order_history](./order_history.md) - पुराने orders की history प्राप्त करें

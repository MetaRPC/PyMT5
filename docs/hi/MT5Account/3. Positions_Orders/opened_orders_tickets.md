# खुली Orders और Positions के Ticket IDs प्राप्त करें

> **Request:** अभी खुली सभी orders और positions के ticket IDs प्राप्त करें (पूरी जानकारी के बजाय हल्का विकल्प)।

**API जानकारी:**

* **Low-level API:** `MT5Account.opened_orders_tickets(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित)
* **gRPC सेवा:** `mt5_term_api.AccountHelper`
* **Proto परिभाषा:** `OpenedOrdersTickets` (defined in `mt5-term-api-account-helper.proto`)

### RPC

* **सेवा:** `mt5_term_api.AccountHelper`
* **विधि:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **जनरेट किया गया Low-level client:** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 ज़रूरी बातें

* **यह क्या करता है।** पूरी जानकारी के बिना केवल खुली orders और positions के ticket IDs देता है।
* **इसकी ज़रूरत क्यों पड़ती है।** कौन-से orders या positions खुले हैं, यह जल्दी जाँचने का हल्का तरीका है। `opened_orders()` से अधिक कुशल है।
* **कब इस्तेमाल करें।** केवल ticket IDs चाहिए हों तो इसका उपयोग करें। पूरी जानकारी के लिए `opened_orders()` इस्तेमाल करें।

---

## 🎯 उद्देश्य

केवल ticket IDs पाने के लिए इसका उपयोग करें:

* जाँचें कि कौन-से orders/positions अभी खुले हैं
* बाद की queries के लिए ticket IDs रखें।
* नए या बंद हुए orders को कम data के साथ monitor करें।
* पूरे `opened_orders()` की तुलना में कम payload।
* पूरी जानकारी लेने से पहले जल्दी जाँचें कि item मौजूद है या नहीं

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**-> [opened_orders_tickets - यह कैसे काम करता है](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## Method Signature

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**Request message:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}
```

**Reply message:**

```protobuf
message OpenedOrdersTicketsReply {
  oneof response {
    OpenedOrdersTicketsData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersTicketsData {
  repeated int64 opened_orders_tickets = 1;
  repeated int64 opened_position_tickets = 2;
}
```

---

## 🔽 इनपुट

| पैरामीटर     | प्रकार                    | विवरण                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optional)   | gRPC call की समय-सीमा (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | operation रद्द करने के लिए event                    |

**कोई अतिरिक्त parameters नहीं** — यह method केवल ticket IDs लौटाता है।

**Deadline के विकल्प:**

```python
from datetime import datetime, timedelta, timezone

# deadline के साथ
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# deadline के बिना
data = await account.opened_orders_tickets()
```

---

## ⬆️ आउटपुट - `OpenedOrdersTicketsData`

| फ़ील्ड                       | प्रकार                | Python प्रकार    | विवरण                                      |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | pending orders के ticket IDs की सूची                 |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | खुली positions के ticket IDs की सूची                 |

**Return value:** method `OpenedOrdersTicketsData` object लौटाता है; दोनों सूचियाँ इसके attributes के रूप में उपलब्ध हैं।

---

## 🧱 संबंधित enum (proto से)

इस method में कोई enum इस्तेमाल नहीं होता।

---

## 🧩 ध्यान रखने योग्य बातें और सुझाव

* **Automatic reconnection:** सभी `MT5Account` methods में अस्थायी gRPC errors से बचने के लिए automatic reconnection की सुविधा है।
* **Lightweight:** केवल ticket IDs लौटाए जाते हैं, इसलिए `opened_orders()` की तुलना में payload काफ़ी छोटा होता है।
* **दो अलग सूचियाँ:** order tickets और position tickets अलग-अलग सूचियों में होते हैं।
* **Connection required:** पहले `connect_by_host_port()` या `connect_by_server_name()` call करें।
* **Thread safety:** कई asyncio tasks से एक साथ call करना सुरक्षित है।
* **UUID handling:** UUID न देने पर server terminal instance के लिए UUID अपने-आप बनाता है। इसे खुद तय करने के लिए (जैसे streaming में), constructor को `id_=uuid4()` दें।

---

## 🔗 इस्तेमाल के उदाहरण

### 1) सभी ticket IDs प्राप्त करें

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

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
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
        data = await account.opened_orders_tickets(deadline=deadline)

        print(f"orders के ticket IDs: {data.opened_orders_tickets}")
        print(f"positions के ticket IDs: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) जाँचें कि ticket मौजूद है या नहीं

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """जाँचें कि ticket ID खुले orders/positions में मौजूद है या नहीं।"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Ticket #{ticket} मिला")
    else:
        print(f"[INFO] Ticket #{ticket} नहीं मिला")

    return exists

# इस्तेमाल:
if await ticket_exists(account, 123456):
    print("order/position अभी भी खुला है")
```

### 3) ticket में बदलाव पर नज़र रखें

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """ticket IDs में होने वाले बदलावों पर नज़र रखें।"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] नया ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] बंद ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# इस्तेमाल:
# await monitor_tickets(account, interval=5.0)
```

### 4) सभी tickets एक साथ प्राप्त करें

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """orders और positions के सभी ticket IDs एक साथ प्राप्त करें।"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] कुल tickets: {len(all_tickets)}")
    return all_tickets

# इस्तेमाल:
tickets = await get_all_tickets(account)
print(f"सभी tickets: {tickets}")
```

### 5) पिछले snapshot से तुलना करें

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """मौजूदा ticket IDs की पिछले snapshot से तुलना करें।"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] नए orders: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] बंद orders: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] नई positions: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] बंद positions: {result['closed_positions']}")

    return result

# इस्तेमाल:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## आम इस्तेमाल के तरीके

### गिनती जल्दी जाँचें

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """orders और positions की संख्या प्राप्त करें।"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### ticket sets पर operations

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """आसानी से तुलना करने के लिए ticket IDs को sets के रूप में प्राप्त करें।"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 यह भी देखें

* [opened_orders](./opened_orders.md) - orders और positions का पूरा विवरण प्राप्त करें
* [positions_total](./positions_total.md) - केवल संख्या प्राप्त करें (इससे भी कम data)
* [positions_history](./positions_history.md) - बंद positions का history प्राप्त करें

# திறந்திருக்கும் order மற்றும் position-களின் ticket ID-களைப் பெறுதல்

> திறந்த வர்த்தக நிலைகளுக்கும் நிலுவை ஆர்டர்களுக்கும் ticket ID மட்டும் தேவைப்பட்டால் இந்தச் செயல்முறையைப் பயன்படுத்துங்கள்.

**API தகவல்:**

* **கீழ்நிலை API:** `MT5Account.opened_orders_tickets(...)` (`package/MetaRpcMT5/mt5_account.py`-இல் வரையறுக்கப்பட்டுள்ளது)
* **gRPC சேவை:** `mt5_term_api.AccountHelper`
* **Proto வரையறை:** `OpenedOrdersTickets` (`mt5-term-api-account-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **உருவாக்கப்பட்ட Low-level client:** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 சுருக்கமாக

* **இது என்ன?** நிலுவை ஆர்டர்களுக்கும் திறந்த வர்த்தக நிலைகளுக்கும் உரிய ticket எண்களை மட்டும் வழங்குகிறது.
* **எதற்கு?** எந்த order/position-கள் உள்ளன என விரைவாகச் சரிபார்க்க. இது `opened_orders()`-ஐவிட சிக்கனமானது.
* **எப்போது?** ticket ID-கள் மட்டும் தேவைப்படும்போது இதைப் பயன்படுத்தவும். முழு விவரங்களுக்கு `opened_orders()`-ஐப் பயன்படுத்தவும்.

---

## 🎯 நோக்கம்

ticket ID-களை மட்டும் பெற இதைப் பயன்படுத்தவும்:

* தற்போது திறந்திருக்கும் order/position-களைச் சரிபார்த்தல்
* பின்னர் தேடுவதற்காக ticket ID-களைப் பதிவுசெய்தல்
* புதிய/மூடப்பட்ட order-களைத் திறமையாகக் கண்காணித்தல்
* முழு `opened_orders()`-ஐவிட குறைந்த payload
* முழு விவரங்களைப் பெறுவதற்கு முன் விரைவாக உள்ளதா எனச் சரிபார்த்தல்

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**-> [opened_orders_tickets  - செயல்படும் விதம்](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## செயல்முறையின் கையொப்பம்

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

## 🔽 உள்ளீடு

| அளவுரு     | வகை                    | விளக்கம்                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optional)   | gRPC call-க்கான deadline (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | செயல்பாட்டை ரத்து செய்யும் நிகழ்வு                    |

**கூடுதல் அளவுருக்கள் இல்லை** - இந்த method ticket ID-களை மட்டுமே தரும்.

**Deadline விருப்பங்கள்:**

```python
from datetime import datetime, timedelta, timezone

# deadline உடன்
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# deadline இல்லாமல்
data = await account.opened_orders_tickets()
```

---

## ⬆️ வெளியீடு - `OpenedOrdersTicketsData`

| புலம்                       | வகை                | Python வகை    | விளக்கம்                                      |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | pending order-களின் ticket ID பட்டியல்                 |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | திறந்திருக்கும் position-களின் ticket ID பட்டியல்                 |

**திரும்பும் மதிப்பு:** இந்த method இரண்டு பட்டியல்களையும் attribute-களாக அணுகக்கூடிய `OpenedOrdersTicketsData` object-ஐத் தரும்.

---

## 🧱 தொடர்புடைய enum-கள் (proto-விலிருந்து)

இந்த method-இல் enum-கள் பயன்படுத்தப்படவில்லை.

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானியங்கி reconnect:** அனைத்து `MT5Account` method-களிலும் தற்காலிக gRPC error-களிலிருந்து பாதுகாப்பு உள்ளது.
* **குறைந்த தரவு பரிமாற்றம்:** ticket ID-கள் மட்டும் திரும்பும்; `opened_orders()`-ஐவிட payload அளவு மிகவும் குறைவு.
* **தனித்தனி பட்டியல்கள்:** order ticket-களும் position ticket-களும் தனித்தனி பட்டியல்களில் இருக்கும்.
* **இணைப்பு தேவை:** முதலில் `connect_by_host_port()` அல்லது `connect_by_server_name()` அழைக்க வேண்டும்.
* **Thread பாதுகாப்பு:** பல asyncio task-களிலிருந்து ஒரே நேரத்தில் பாதுகாப்பாக அழைக்கலாம்.
* **UUID கையாளுதல்:** terminal instance UUID வழங்கப்படாவிட்டால் server தானாக உருவாக்கும். (streaming போன்ற சூழல்களில்) இதைத் தெளிவாகக் கட்டுப்படுத்த constructor-க்கு `id_=uuid4()` அனுப்பவும்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) அனைத்து ticket ID-களையும் பெறுதல்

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

        print(f"order ticket-கள்: {data.opened_orders_tickets}")
        print(f"position ticket-கள்: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ticket உள்ளதா எனச் சரிபார்த்தல்

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """Check if ticket ID exists in opened orders/position-கள்"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] ticket #{ticket} found")
    else:
        print(f"[INFO] ticket #{ticket} கிடைக்கவில்லை")

    return exists

# பயன்பாடு:
if await ticket_exists(account, 123456):
    print("order/position இன்னும் திறந்துள்ளது")
```

### 3) ticket மாற்றங்களைக் கண்காணித்தல்

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """ticket ID-களில் ஏற்படும் மாற்றங்களைக் கண்காணித்தல்"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] புதிய ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] மூடப்பட்ட ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[பிழை] {e}")

        await asyncio.sleep(interval)

# பயன்பாடு:
# await monitor_tickets(account, interval=5.0)
```

### 4) அனைத்து ticket-களையும் ஒன்றாகப் பெறுதல்

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """order மற்றும் position ticket-கள் அனைத்தையும் ஒன்றாகப் பெறுதல்"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] மொத்த ticket-கள்: {len(all_tickets)}")
    return all_tickets

# பயன்பாடு:
tickets = await get_all_tickets(account)
print(f"அனைத்து ticket-களும்: {tickets}")
```

### 5) முந்தைய snapshot-உடன் ஒப்பிடுதல்

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """தற்போதைய ticket-களை முந்தைய snapshot-உடன் ஒப்பிடுதல்"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] புதிய order-கள்: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] மூடப்பட்ட order-கள்: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] புதிய position-கள்: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] மூடப்பட்ட position-கள்: {result['closed_positions']}")

    return result

# பயன்பாடு:
# prev_orders = [12345, 12346]
# prev_position-கள் = [12347]
# changes = await compare_tickets(account, prev_orders, prev_position-கள்)
```

---

## பொதுவான பயன்பாட்டு முறைகள்

### விரைவான எண்ணிக்கைச் சரிபார்ப்பு

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """order மற்றும் position எண்ணிக்கையைப் பெறுதல்"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### ticket தொகுப்பு செயல்பாடுகள்

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """எளிதாக ஒப்பிட ticket ID-களை set-களாகப் பெறுதல்"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 மேலும் பார்க்க

* [opened_orders](./opened_orders.md) - order மற்றும் position-களின் முழு விவரங்களைப் பெறுதல்
* [positions_total](./positions_total.md) - எண்ணிக்கையை மட்டும் பெறுதல் (இன்னும் குறைந்த payload)
* [positions_history](./positions_history.md) - மூடப்பட்ட position-களின் பழைய வரலாற்றைப் பெறுதல்

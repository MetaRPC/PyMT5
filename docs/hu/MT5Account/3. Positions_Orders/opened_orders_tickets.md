# Nyitott megbízások és pozíciók ticket azonosítói

> **Kérés:** minden nyitott megbízás és pozíció ticket ID-ja (könnyű alternatíva a teljes részletekhez képest).

**API információk:**

* **Alacsony szintű API:** `MT5Account.opened_orders_tickets(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.AccountHelper`
* **Proto definíció:** `OpenedOrdersTickets` (definiálva: `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **Alacsony szintű kliens (generált):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 Lényeg röviden

* **Mi ez.** Csak a nyitott megbízások és pozíciók ticket ID-i, részletek nélkül.
* **Miért kell.** Könnyű ellenőrzés; hatékonyabb, mint az `opened_orders()`.
* **Mikor használd.** Ha csak ticket ID kell. Részletekhez `opened_orders()`.

---

## 🎯 Cél

Csak ticket azonosítók:

* Mely megbízások/pozíciók nyitottak
* Ticket ID-k későbbi lekérdezéshez
* Új/zárt megbízások hatékony követése
* Kisebb payload, mint `opened_orders()`
* Gyors létezésellenőrzés részletek előtt

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**-> [opened_orders_tickets – hogyan működik](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## Metódus szignatúra

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**Kérés üzenet:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}
```

**Válasz üzenet:**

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

## 🔽 Bemenet

| Paraméter     | Típus                    | Leírás                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (opcionális)   | A gRPC hívás határideje (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (opcionális) | Művelet megszakítására szolgáló esemény                    |

**Nincs további paraméter** – csak ticket ID-k.

**Deadline lehetőségek:**

```python
from datetime import datetime, timedelta, timezone

# Deadline-dal
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# Deadline nélkül
data = await account.opened_orders_tickets()
```

---

## ⬆️ Kimenet – `OpenedOrdersTicketsData`

| Mező                       | Típus                | Python típus    | Leírás                                      |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | Függő megbízások ticket ID-i                 |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | Nyitott pozíciók ticket ID-i                 |

**Visszatérési érték:** `OpenedOrdersTicketsData` objektum mindkét listával.

---

## 🧱 Kapcsolódó enumok (a proto-ból)

Ez a metódus nem használ enumot.

---

## 🧩 Megjegyzések és tippek

* **Automatikus újracsatlakozás:** Beépített védelem átmeneti gRPC hibák ellen.
* **Könnyű:** Csak ID-k – sokkal kisebb, mint `opened_orders()`.
* **Két lista:** Megbízás és pozíció ticket-ek külön.
* **Kapcsolat szükséges:** Előbb `connect_by_host_port()` vagy `connect_by_server_name()`.
* **Szálbiztonság:** Párhuzamos asyncio hívások engedélyezettek.
* **UUID:** Szerver generálja; streameléshez explicit `id_=uuid4()`.

---

## 🔗 Használati példák

### 1) Minden ticket ID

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

        print(f"Order tickets: {data.opened_orders_tickets}")
        print(f"Position tickets: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Létezik-e a ticket

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """Ticket ID benne van-e a nyitott listákban"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Ticket #{ticket} found")
    else:
        print(f"[INFO] Ticket #{ticket} not found")

    return exists

# Használat:
if await ticket_exists(account, 123456):
    print("Order/position still open")
```

### 3) Ticket változások monitorozása

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """Változások a ticket ID-kben"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] New ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Closed ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Használat:
# await monitor_tickets(account, interval=5.0)
```

### 4) Összes ticket egy listában

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """Megbízás és pozíció ticket-ek összefésülve"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] Total tickets: {len(all_tickets)}")
    return all_tickets

# Használat:
tickets = await get_all_tickets(account)
print(f"All tickets: {tickets}")
```

### 5) Összehasonlítás előző pillanatképpel

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """Jelenlegi vs. előző ticket lista"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] New orders: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] Closed orders: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] New positions: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] Closed positions: {result['closed_positions']}")

    return result

# Használat:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## 🔧 Gyakori minták

### Gyors darabszám

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """Megbízások és pozíciók száma"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### Ticket halmazok

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """Ticket ID-k halmazként összehasonlításhoz"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 Lásd még

* [opened_orders](./opened_orders.md) – megbízások és pozíciók teljes részletei
* [positions_total](./positions_total.md) – csak darabszám (még könnyebb)
* [positions_history](./positions_history.md) – lezárt pozíciók előzménye
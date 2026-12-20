# Hämta ticket-ID för öppnade order och positioner

> **Begäran:** ticket-ID för alla för närvarande öppnade order och positioner (ett lättviktsalternativ till fullständiga detaljer).

**API-information:**

* **Lågnivå-API:** `MT5Account.opened_orders_tickets(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.AccountHelper`
* **Proto-definition:** `OpenedOrdersTickets` (definierad i `mt5-term-api-account-helper.proto`)

### RPC

* **Tjänst:** `mt5_term_api.AccountHelper`
* **Metod:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **Lågnivåklient (genererad):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 Bara det väsentliga

* **Vad det är.** Hämta endast ticket-ID för öppnade order och positioner utan fullständiga detaljer.
* **Varför du behöver det.** Lättviktskontroll av vilka order/positioner som finns. Mer effektiv än `opened_orders()`.
* **När du ska använda det.** Använd detta när du bara behöver ticket-ID. Använd `opened_orders()` för fullständiga detaljer.

---

## 🎯 Syfte

Använd det för att endast hämta ticket-ID:

* Kontrollera vilka order/positioner som är öppna just nu
* Spåra ticket-ID för senare frågor
* Övervaka nya/stängda order på ett effektivt sätt
* Lättare payload än fullständig `opened_orders()`
* Snabb existenskontroll innan du hämtar fullständiga detaljer

---

## 📚 Handledning

För en detaljerad rad-för-rad-förklaring med exempel, se:
**-> [opened_orders_tickets - Hur det fungerar](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## Metodsignatur

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**Begäranmeddelande:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}
```

**Svarsmeddelande:**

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

## 🔽 Indata

| Parameter     | Typ                     | Beskrivning                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (valfri)     | Tidsgräns för gRPC-anropet (UTC-datetime)              |
| `cancellation_event` | `asyncio.Event` (valfri) | Händelse för att avbryta operationen             |

**Inga ytterligare parametrar** - den här metoden returnerar endast ticket-ID.

**Alternativ för tidsgräns:**

```python
from datetime import datetime, timedelta, timezone

# Med deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# Utan deadline
data = await account.opened_orders_tickets()
```

---

## ⬆️ Utdata - `OpenedOrdersTicketsData`

| Fält                        | Typ                 | Python-typ     | Beskrivning                                      |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | Lista med ticket-ID för väntande order           |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | Lista med ticket-ID för öppna positioner         |

**Returvärde:** Metoden returnerar ett `OpenedOrdersTicketsData`-objekt med båda listorna tillgängliga som attribut.

---

## 🧱 Relaterade enums (från proto)

Den här metoden använder inga enums.

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** Alla `MT5Account`-metoder har inbyggt skydd mot tillfälliga gRPC-fel.
* **Lättvikt:** Endast ticket-ID returneras - mycket mindre payload än `opened_orders()`.
* **Två separata listor:** Order-tickets och position-tickets finns i separata listor.
* **Anslutning krävs:** Du måste anropa `connect_by_host_port()` eller `connect_by_server_name()` först.
* **Trådsäkerhet:** Säker att anropa samtidigt från flera asyncio-tasks.
* **UUID-hantering:** Terminalinstansens UUID genereras automatiskt av servern om det inte anges. För explicit kontroll (t.ex. i streaming-scenarier), skicka `id_=uuid4()` till konstruktorn.

---

## 🔗 Användningsexempel

### 1) Hämta alla ticket-ID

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

        print(f"Order-tickets: {data.opened_orders_tickets}")
        print(f"Position-tickets: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Kontrollera om ett ticket finns

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """Kontrollera om ett ticket-ID finns bland öppnade order/positioner"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Ticket #{ticket} hittades")
    else:
        print(f"[INFO] Ticket #{ticket} hittades inte")

    return exists

# Användning:
if await ticket_exists(account, 123456):
    print("Order/position fortfarande öppen")
```

### 3) Övervaka ändringar i tickets

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """Övervaka ändringar i ticket-ID"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Nytt ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Stängt ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Användning:
# await monitor_tickets(account, interval=5.0)
```

### 4) Hämta alla tickets kombinerat

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """Hämta alla order- och position-tickets kombinerat"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] Totalt antal tickets: {len(all_tickets)}")
    return all_tickets

# Användning:
tickets = await get_all_tickets(account)
print(f"Alla tickets: {tickets}")
```

### 5) Jämför med en tidigare ögonblicksbild

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """Jämför aktuella tickets med en tidigare ögonblicksbild"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] Nya order: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] Stängda order: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] Nya positioner: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] Stängda positioner: {result['closed_positions']}")

    return result

# Användning:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## Vanliga mönster

### Snabb antalskontroll

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """Hämta antal order och positioner"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### Operationer på ticket-mängder

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """Hämta ticket-ID som mängder för enkel jämförelse"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 Se även

* [opened_orders](./opened_orders.md) - Hämta fullständiga detaljer för order och positioner
* [positions_total](./positions_total.md) - Hämta endast antal (ännu lättare)
* [positions_history](./positions_history.md) - Hämta historiska stängda positioner

# Ticket-ID's van open orders en posities ophalen

> **Verzoek:** ticket-ID's van alle op dit moment open orders en posities (lichtgewicht alternatief voor de volledige details).

**API-informatie:**

* **Low-level API:** `MT5Account.opened_orders_tickets(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.AccountHelper`
* **Proto-definitie:** `OpenedOrdersTickets` (gedefinieerd in `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Methode:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **Low-level client (gegenereerd):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 Alleen het essentiële

* **Wat het is.** Vraag alleen de ticket-ID's van open orders en posities op, zonder de volledige details.
* **Waarom je het nodig hebt.** Lichtgewicht controle van welke orders/posities bestaan. Efficiënter dan `opened_orders()`.
* **Wanneer te gebruiken.** Gebruik dit wanneer je alleen ticket-ID's nodig hebt. Gebruik `opened_orders()` voor volledige details.

---

## 🎯 Doel

Gebruik het om alleen de ticket-ID's op te halen:

* Controleren welke orders/posities op dit moment open zijn
* Ticket-ID's bijhouden voor latere query's
* Efficiënt monitoren op nieuwe/gesloten orders
* Lichtere payload dan de volledige `opened_orders()`
* Snelle bestaanscontrole voordat je de volledige details ophaalt

---

## 📚 Tutorial

Voor een gedetailleerde regel-voor-regel uitleg met voorbeelden, zie:
**-> [opened_orders_tickets - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## Methodehandtekening

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**Verzoekbericht:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}
```

**Antwoordbericht:**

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

## 🔽 Invoer

| Parameter     | Type                    | Beschrijving                                            |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optioneel)  | Deadline voor de gRPC-aanroep (UTC-datetime)           |
| `cancellation_event` | `asyncio.Event` (optioneel) | Event om de operatie te annuleren                 |

**Geen aanvullende parameters** - deze methode geeft alleen ticket-ID's terug.

**Deadline-opties:**

```python
from datetime import datetime, timedelta, timezone

# Met deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# Zonder deadline
data = await account.opened_orders_tickets()
```

---

## ⬆️ Uitvoer - `OpenedOrdersTicketsData`

| Veld                        | Type                | Python-type    | Beschrijving                                     |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | Lijst met ticket-ID's van pending orders         |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | Lijst met ticket-ID's van open posities          |

**Retourwaarde:** de methode geeft een `OpenedOrdersTicketsData`-object terug, waarbij beide lijsten toegankelijk zijn als attributen.

---

## 🧱 Gerelateerde enums (uit proto)

Deze methode gebruikt geen enums.

---

## 🧩 Opmerkingen & tips

* **Automatische herverbinding:** alle `MT5Account`-methoden hebben ingebouwde bescherming tegen tijdelijke gRPC-fouten.
* **Lichtgewicht:** alleen ticket-ID's worden teruggegeven - een veel kleinere payload dan `opened_orders()`.
* **Twee afzonderlijke lijsten:** order-tickets en positie-tickets staan in aparte lijsten.
* **Verbinding vereist:** je moet eerst `connect_by_host_port()` of `connect_by_server_name()` aanroepen.
* **Thread-veiligheid:** veilig om gelijktijdig aan te roepen vanuit meerdere asyncio-taken.
* **UUID-afhandeling:** de UUID van de terminalinstantie wordt automatisch door de server gegenereerd als die niet wordt opgegeven. Voor expliciete controle (bijv. in streaming-scenario's) geef je `id_=uuid4()` door aan de constructor.

---

## 🔗 Gebruiksvoorbeelden

### 1) Alle ticket-ID's ophalen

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
        print(f"Positie-tickets: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Controleren of een ticket bestaat

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """Controleren of het ticket-ID bestaat bij de open orders/posities"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Ticket #{ticket} gevonden")
    else:
        print(f"[INFO] Ticket #{ticket} niet gevonden")

    return exists

# Gebruik:
if await ticket_exists(account, 123456):
    print("Order/positie nog steeds open")
```

### 3) Monitoren op wijzigingen in tickets

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """Monitoren op wijzigingen in de ticket-ID's"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Nieuw ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Gesloten ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Gebruik:
# await monitor_tickets(account, interval=5.0)
```

### 4) Alle tickets gecombineerd ophalen

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """Alle order- en positie-tickets gecombineerd ophalen"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] Totaal aantal tickets: {len(all_tickets)}")
    return all_tickets

# Gebruik:
tickets = await get_all_tickets(account)
print(f"Alle tickets: {tickets}")
```

### 5) Vergelijken met een eerdere momentopname

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """De huidige tickets vergelijken met een eerdere momentopname"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] Nieuwe orders: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] Gesloten orders: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] Nieuwe posities: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] Gesloten posities: {result['closed_positions']}")

    return result

# Gebruik:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## Veelvoorkomende patronen

### Snelle aantalcontrole

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """Het aantal orders en posities ophalen"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### Set-operaties op tickets

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """De ticket-ID's als sets ophalen voor eenvoudige vergelijking"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 Zie ook

* [opened_orders](./opened_orders.md) - Volledige details van orders en posities ophalen
* [positions_total](./positions_total.md) - Alleen het aantal ophalen (nog lichter)
* [positions_history](./positions_history.md) - Historische gesloten posities ophalen

# Hent ticket-ID'er for åbnede ordrer og positioner

> **Anmodning:** ticket-ID'er for alle aktuelt åbnede ordrer og positioner (letvægtsalternativ til fulde detaljer).

**API-oplysninger:**

* **Lav-niveau-API:** `MT5Account.opened_orders_tickets(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.AccountHelper`
* **Proto-definition:** `OpenedOrdersTickets` (defineret i `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **Lav-niveau-klient (genereret):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 Kun det væsentlige

* **Hvad det er.** Hent kun ticket-ID'er for åbnede ordrer og positioner uden fulde detaljer.
* **Hvorfor du har brug for det.** Letvægtstjek af, hvilke ordrer/positioner der findes. Mere effektivt end `opened_orders()`.
* **Hvornår det skal bruges.** Brug dette, når du kun har brug for ticket-ID'er. Brug `opened_orders()` til fulde detaljer.

---

## 🎯 Formål

Brug det til kun at hente ticket-ID'er:

* Tjek, hvilke ordrer/positioner der aktuelt er åbne
* Hold styr på ticket-ID'er til senere forespørgsler
* Overvåg effektivt for nye/lukkede ordrer
* Lettere payload end fuld `opened_orders()`
* Hurtigt eksistenstjek, før du henter fulde detaljer

---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**-> [opened_orders_tickets - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## Metodesignatur

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**Anmodningsbesked:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}
```

**Svarbesked:**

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

## 🔽 Input

| Parameter     | Type                    | Beskrivelse                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (valgfri)    | Deadline for gRPC-kaldet (UTC-datetime)                |
| `cancellation_event` | `asyncio.Event` (valgfri) | Event til at annullere operationen             |

**Ingen yderligere parametre** - denne metode returnerer kun ticket-ID'er.

**Deadline-muligheder:**

```python
from datetime import datetime, timedelta, timezone

# Med deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# Uden deadline
data = await account.opened_orders_tickets()
```

---

## ⬆️ Output - `OpenedOrdersTicketsData`

| Felt                        | Type                | Python-type    | Beskrivelse                                      |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | Liste af ticket-ID'er for afventende ordrer      |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | Liste af ticket-ID'er for åbne positioner        |

**Returværdi:** Metoden returnerer et `OpenedOrdersTicketsData`-objekt med begge lister tilgængelige som attributter.

---

## 🧱 Relaterede enums (fra proto)

Ingen enums bruges af denne metode.

---

## 🧩 Noter og tips

* **Automatisk genopkobling:** Alle `MT5Account`-metoder har indbygget beskyttelse mod forbigående gRPC-fejl.
* **Letvægt:** Kun ticket-ID'er returneres - meget mindre payload end `opened_orders()`.
* **To separate lister:** Ordre-tickets og positions-tickets er i separate lister.
* **Forbindelse påkrævet:** Du skal først kalde `connect_by_host_port()` eller `connect_by_server_name()`.
* **Trådsikkerhed:** Sikker at kalde samtidigt fra flere asyncio-opgaver.
* **UUID-håndtering:** Terminalinstansens UUID genereres automatisk af serveren, hvis den ikke angives. For eksplicit kontrol (f.eks. i streaming-scenarier) kan du sende `id_=uuid4()` til konstruktøren.

---

## 🔗 Brugseksempler

### 1) Hent alle ticket-ID'er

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

        print(f"Ordre-tickets: {data.opened_orders_tickets}")
        print(f"Positions-tickets: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Tjek, om et ticket findes

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """Tjek, om et ticket-ID findes blandt åbnede ordrer/positioner"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Ticket #{ticket} fundet")
    else:
        print(f"[INFO] Ticket #{ticket} ikke fundet")

    return exists

# Brug:
if await ticket_exists(account, 123456):
    print("Ordre/position stadig åben")
```

### 3) Overvåg for ændringer i tickets

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """Overvåg for ændringer i ticket-ID'er"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Nyt ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Lukket ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Brug:
# await monitor_tickets(account, interval=5.0)
```

### 4) Hent alle tickets samlet

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """Hent alle ordre- og positions-tickets samlet"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] Tickets i alt: {len(all_tickets)}")
    return all_tickets

# Brug:
tickets = await get_all_tickets(account)
print(f"Alle tickets: {tickets}")
```

### 5) Sammenlign med tidligere øjebliksbillede

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """Sammenlign aktuelle tickets med et tidligere øjebliksbillede"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] Nye ordrer: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] Lukkede ordrer: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] Nye positioner: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] Lukkede positioner: {result['closed_positions']}")

    return result

# Brug:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## Almindelige mønstre

### Hurtigt antalstjek

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """Hent antal ordrer og positioner"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### Mængdeoperationer på tickets

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """Hent ticket-ID'er som mængder til nem sammenligning"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 Se også

* [opened_orders](./opened_orders.md) - Hent fulde detaljer om ordrer og positioner
* [positions_total](./positions_total.md) - Hent kun antal (endnu lettere)
* [positions_history](./positions_history.md) - Hent historiske lukkede positioner

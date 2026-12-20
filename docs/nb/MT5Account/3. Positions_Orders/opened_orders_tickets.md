# Hente ticket-ID-er for åpnede ordre og posisjoner

> **Forespørsel:** ticket-ID-er for alle åpnede ordre og posisjoner akkurat nå (lett alternativ til fulle detaljer).

**API-informasjon:**

* **Lavnivå-API:** `MT5Account.opened_orders_tickets(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.AccountHelper`
* **Proto-definisjon:** `OpenedOrdersTickets` (definert i `mt5-term-api-account-helper.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.AccountHelper`
* **Metode:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **Lavnivåklient (generert):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 Det viktigste

* **Hva det er.** Hent bare ticket-ID-ene for åpnede ordre og posisjoner uten fulle detaljer.
* **Hvorfor du trenger det.** Lett sjekk av hvilke ordre/posisjoner som finnes. Mer effektivt enn `opened_orders()`.
* **Når du bruker den.** Bruk denne når du bare trenger ticket-ID-er. Bruk `opened_orders()` for fulle detaljer.

---

## 🎯 Formål

Bruk den til å hente bare ticket-ID-er:

* Sjekk hvilke ordre/posisjoner som er åpne akkurat nå
* Spor ticket-ID-er for senere spørringer
* Overvåk nye/lukkede ordre effektivt
* Lettere nyttelast enn full `opened_orders()`
* Rask eksistenssjekk før du henter fulle detaljer

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**-> [opened_orders_tickets - Slik virker det](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## Metodesignatur

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**Forespørselsmelding:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Tom - ingen parametere trengs
}
```

**Svarsmelding:**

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

## 🔽 Inndata

| Parameter     | Type                    | Beskrivelse                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (valgfri)   | Deadline for gRPC-kallet (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (valgfri) | Hendelse for å avbryte operasjonen                    |

**Ingen ekstra parametere** - denne metoden returnerer bare ticket-ID-er.

**Alternativer for deadline:**

```python
from datetime import datetime, timedelta, timezone

# Med deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# Uten deadline
data = await account.opened_orders_tickets()
```

---

## ⬆️ Utdata - `OpenedOrdersTicketsData`

| Felt                        | Type                | Python-type    | Beskrivelse                                      |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | Liste med ticket-ID-er for ventende ordre        |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | Liste med ticket-ID-er for åpne posisjoner       |

**Returverdi:** Metoden returnerer et `OpenedOrdersTicketsData`-objekt der begge listene er tilgjengelige som attributter.

---

## 🧱 Relaterte enum (fra proto)

Ingen enum brukes av denne metoden.

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Alle `MT5Account`-metoder har innebygd beskyttelse mot forbigående gRPC-feil.
* **Lett:** Bare ticket-ID-er returneres - mye mindre nyttelast enn `opened_orders()`.
* **To separate lister:** Ordre-tickets og posisjon-tickets ligger i separate lister.
* **Tilkobling kreves:** Du må kalle `connect_by_host_port()` eller `connect_by_server_name()` først.
* **Trådsikkerhet:** Trygt å kalle samtidig fra flere asyncio-oppgaver.
* **UUID-håndtering:** UUID for terminalinstansen genereres automatisk av serveren hvis den ikke er oppgitt. For eksplisitt kontroll (f.eks. i strømmescenarioer), send `id_=uuid4()` til konstruktøren.

---

## 🔗 Brukseksempler

### 1) Hent alle ticket-ID-er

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
        print(f"Posisjon-tickets: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Sjekk om ticket finnes

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """Sjekk om ticket-ID finnes blant åpnede ordre/posisjoner"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Ticket #{ticket} funnet")
    else:
        print(f"[INFO] Ticket #{ticket} ble ikke funnet")

    return exists

# Bruk:
if await ticket_exists(account, 123456):
    print("Ordre/posisjon er fortsatt åpen")
```

### 3) Overvåk endringer i tickets

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """Overvåk endringer i ticket-ID-er"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Ny ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Lukket ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Bruk:
# await monitor_tickets(account, interval=5.0)
```

### 4) Hent alle tickets samlet

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """Hent alle ordre- og posisjon-tickets samlet"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] Totalt antall tickets: {len(all_tickets)}")
    return all_tickets

# Bruk:
tickets = await get_all_tickets(account)
print(f"Alle tickets: {tickets}")
```

### 5) Sammenlign med forrige øyeblikksbilde

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """Sammenlign gjeldende tickets med forrige øyeblikksbilde"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] Nye ordre: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] Lukkede ordre: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] Nye posisjoner: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] Lukkede posisjoner: {result['closed_positions']}")

    return result

# Bruk:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## Vanlige mønstre

### Rask antallssjekk

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """Hent antall ordre og posisjoner"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### Mengdeoperasjoner på tickets

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """Hent ticket-ID-er som mengder for enkel sammenligning"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 Se også

* [opened_orders](./opened_orders.md) - Hent fulle detaljer for ordre og posisjoner
* [positions_total](./positions_total.md) - Hent bare antall (enda lettere)
* [positions_history](./positions_history.md) - Hent historiske lukkede posisjoner

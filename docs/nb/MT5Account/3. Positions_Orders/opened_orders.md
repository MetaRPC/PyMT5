# Hente åpnede ordre og posisjoner akkurat nå

> **Forespørsel:** komplett øyeblikksbilde av alle åpnede ordre og posisjoner med fulle detaljer.

**API-informasjon:**

* **Lavnivå-API:** `MT5Account.opened_orders(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.AccountHelper`
* **Proto-definisjon:** `OpenedOrders` (definert i `mt5-term-api-account-helper.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.AccountHelper`
* **Metode:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **Lavnivåklient (generert):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 Det viktigste

* **Hva det er.** Hent omfattende detaljer for alle ventende ordre og åpne posisjoner.
* **Hvorfor du trenger det.** Komplett oversikt over gjeldende handelstilstand med fulle ordre-/posisjonsdetaljer.
* **Når du bruker den.** Bruk denne for fulle detaljer. Bruk `positions_total()` for bare antall, `opened_orders_tickets()` for bare ticket-ID-er.

---

## 🎯 Formål

Bruk den til å hente detaljert informasjon om gjeldende ordre og posisjoner:

* Hent alle ventende ordre (Buy Limit, Sell Stop osv.)
* Hent alle åpne posisjoner (Buy/Sell med P/L)
* Overvåk gjeldende handelstilstand
* Implementer logikk for posisjonsstyring
* Vis gjeldende ordre/posisjoner i brukergrensesnittet
* Beregn total eksponering

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**-> [opened_orders - Slik virker det](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## Metodesignatur

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**Forespørselsmelding:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Svarsmelding:**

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

## 🔽 Inndata

| Parameter     | Type                              | Beskrivelse                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | Sorteringsmodus for ordre (etter tid eller ticket-ID) |
| `deadline`    | `datetime` (valgfri)             | Deadline for gRPC-kallet (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (valgfri) | Hendelse for å avbryte operasjonen                    |

**Alternativer for deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Med sorteringsmodus og deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# Standard sortering (etter åpningstid stigende)
data = await account.opened_orders()
```

---

## ⬆️ Utdata - `OpenedOrdersData`

| Felt              | Type                        | Python-type               | Beskrivelse                              |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | Liste med ventende ordre                 |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | Liste med åpne posisjoner                |

**Returverdi:** Metoden returnerer et `OpenedOrdersData`-objekt der begge listene er tilgjengelige som attributter.

### `OpenedOrderInfo` (element i `opened_orders`) — ventende ordre

| Felt                   | Type                          | Beskrivelse                                            |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | Nullbasert indeks i resultatlisten                     |
| `ticket`               | `uint64`                      | Ordre-ticket (unik id)                                 |
| `price_current`        | `double`                      | Gjeldende markedspris                                  |
| `price_open`           | `double`                      | Forespurt/åpningspris for ordren                       |
| `stop_limit`           | `double`                      | Utløserpris for stop-limit                             |
| `stop_loss`            | `double`                      | Stop Loss-pris                                         |
| `take_profit`          | `double`                      | Take Profit-pris                                       |
| `volume_current`       | `double`                      | Gjenværende (ufylt) volum i lot                        |
| `volume_initial`       | `double`                      | Opprinnelig volum i lot                                |
| `magic_number`         | `int64`                       | Magic-nummer for Expert Advisor                        |
| `reason`               | `int32`                       | Årsakskode for opprettelse av ordren                   |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | Ordretype (buy/sell/limit/stop/…)                      |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | Ordretilstand (plassert/fylt/…)                        |
| `time_expiration`      | `Timestamp`                   | Utløpstid (servertid)                                  |
| `time_setup`           | `Timestamp`                   | Plasseringstid (servertid)                             |
| `time_done`            | `Timestamp`                   | Utførelses-/kanselleringstid (servertid)               |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| Fyllingspolicy                                         |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | Utløpspolicy                                           |
| `position_id`          | `int64`                       | Posisjons-id denne ordren tilhører                     |
| `position_by_id`       | `int64`                       | Motstående posisjons-id (for close-by)                 |
| `symbol`               | `string`                      | Handelssymbol                                          |
| `external_id`          | `string`                      | Ekstern id hos broker                                  |
| `comment`              | `string`                      | Ordrekommentar                                         |
| `account_login`        | `int64`                       | Kontologin (eier)                                      |
| `time_expiration_utc`  | `Timestamp`                   | Utløpstid (UTC)                                        |
| `time_setup_utc`       | `Timestamp`                   | Plasseringstid (UTC)                                   |
| `time_done_utc`        | `Timestamp`                   | Utførelses-/kanselleringstid (UTC)                     |

### `PositionInfo` (element i `position_infos`) — åpen posisjon

| Felt                    | Type                        | Beskrivelse                                 |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | Nullbasert indeks i resultatlisten          |
| `ticket`                | `uint64`                    | Posisjon-ticket (unik id)                   |
| `open_time`             | `Timestamp`                 | Åpningstid for posisjonen (servertid)       |
| `volume`                | `double`                    | Posisjonsvolum i lot                        |
| `price_open`            | `double`                    | Åpningspris                                 |
| `stop_loss`             | `double`                    | Stop Loss-pris                              |
| `take_profit`           | `double`                    | Take Profit-pris                            |
| `price_current`         | `double`                    | Gjeldende markedspris                       |
| `swap`                  | `double`                    | Akkumulert swap                             |
| `profit`                | `double`                    | Gjeldende flytende fortjeneste/tap          |
| `last_update_time`      | `Timestamp`                 | Siste oppdateringstid (servertid)           |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | Posisjonstype (buy/sell)                    |
| `magic_number`          | `int64`                     | Magic-nummer for Expert Advisor             |
| `identifier`            | `int64`                     | Posisjonsidentifikator                      |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | Årsak til at posisjonen ble åpnet           |
| `symbol`                | `string`                    | Handelssymbol                               |
| `comment`               | `string`                    | Posisjonskommentar                          |
| `external_id`           | `string`                    | Ekstern id hos broker                       |
| `position_commission`   | `double`                    | Kommisjon for posisjonen                    |
| `account_login`         | `int64`                     | Kontologin (eier)                           |
| `open_time_utc`         | `Timestamp`                 | Åpningstid for posisjonen (UTC)             |
| `last_update_time_utc`  | `Timestamp`                 | Siste oppdateringstid (UTC)                 |

---

## 🧱 Relaterte enum (fra proto)

> **Merknad:** I Python-kode kan du bruke enum fra account_helper_pb2-modulen. Denne metoden bruker **7 enum** med **40 konstanter totalt**.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

Definert i `mt5-term-api-account-helper.proto`.

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | Sorter etter åpningstid (eldste først) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | Sorter etter åpningstid (nyeste først) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | Sorter etter ticket-ID (stigende) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | Sorter etter ticket-ID (synkende) |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (for feltet `OpenedOrderInfo.type`)

Definert i `mt5-term-api-account-helper.proto`.

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Market Buy-ordre (lang posisjon) |
| `BMT5_ORDER_TYPE_SELL` | 1 | Market Sell-ordre (kort posisjon) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Ventende Buy Limit-ordre |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Ventende Sell Limit-ordre |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Ventende Buy Stop-ordre |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Ventende Sell Stop-ordre |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit-ordre |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit-ordre |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Ordre for å lukke mot motstående posisjon |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Sjekk ordretype
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Buy Limit-ordre: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (for feltet `OpenedOrderInfo.state`)

Definert i `mt5-term-api-account-helper.proto`.

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Ordren er sjekket, men ennå ikke godtatt av broker |
| `BMT5_ORDER_STATE_PLACED` | 1 | Ordren er godtatt |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Ordren er kansellert av klienten |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Ordren er delvis utført |
| `BMT5_ORDER_STATE_FILLED` | 4 | Ordren er fullt utført |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Ordren er avvist |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Ordren er utløpt |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | Ordren registreres (plasseres i handelssystemet) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Ordren endres (parametere oppdateres) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Ordren slettes (fjernes fra handelssystemet) |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Sjekk ordretilstand
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"Ordre {order.ticket} er aktiv")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (for feltet `OpenedOrderInfo.type_filling`)

Definert i `mt5-term-api-account-helper.proto`.

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - fyll helt eller kanseller |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - fyll tilgjengelig volum |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return-utførelsesmodus |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - plasser ordren i boken |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Sjekk fyllingstype
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Ordre {order.ticket} bruker Fill-or-Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (for feltet `OpenedOrderInfo.type_time`)

Definert i `mt5-term-api-account-helper.proto`.

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Gyldig til kansellert |
| `BMT5_ORDER_TIME_DAY` | 1 | Gyldig til dagens slutt |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Gyldig til angitt tidspunkt |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Gyldig til angitt dag (til slutten av den dagen) |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Sjekk tidstype
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Ordre {order.ticket} er GTC")
```

### `BMT5_ENUM_POSITION_TYPE` (for feltet `PositionInfo.type`)

Definert i `mt5-term-api-account-helper.proto`.

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | Buy-posisjon (lang) |
| `BMT5_POSITION_TYPE_SELL` | 1 | Sell-posisjon (kort) |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Sjekk posisjonstype
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"Lang posisjon: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (for feltet `PositionInfo.reason`)

Definert i `mt5-term-api-account-helper.proto`.

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | Posisjonen ble åpnet manuelt av klienten |
| `BMT5_POSITION_REASON_MOBILE` | 1 | Posisjonen ble åpnet via mobilappen |
| `BMT5_POSITION_REASON_WEB` | 2 | Posisjonen ble åpnet via webplattformen |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Posisjonen ble åpnet av Expert Advisor |
| `ORDER_REASON_SL` | 4 | Posisjonen ble lukket av Stop Loss |
| `ORDER_REASON_TP` | 5 | Posisjonen ble lukket av Take Profit |
| `ORDER_REASON_SO` | 6 | Posisjonen ble lukket av Stop Out |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Sjekk posisjonsårsak
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Posisjon {pos.ticket} åpnet av EA")
```

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Alle `MT5Account`-metoder har innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Standard tidsavbrudd:** Hvis `deadline` er `None`, venter metoden uten tidsgrense (eller til serverens tidsavbrudd).
* **To separate lister:** Ordre og posisjoner returneres i separate lister - sjekk begge.
* **Tilkobling kreves:** Du må kalle `connect_by_host_port()` eller `connect_by_server_name()` før du bruker denne metoden.
* **Fulle detaljer:** Denne metoden returnerer komplett ordre-/posisjonsinformasjon - bruk `opened_orders_tickets()` for lettere nyttelast.
* **Trådsikkerhet:** Alle asynkrone metoder er trygge å kalle samtidig fra flere asyncio-oppgaver.
* **UUID-håndtering:** UUID for terminalinstansen genereres automatisk av serveren hvis den ikke er oppgitt. For eksplisitt kontroll (f.eks. i strømmescenarioer), send `id_=uuid4()` til konstruktøren.

---

## 🔗 Brukseksempler

### 1) Hent alle åpnede ordre og posisjoner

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

        print(f"Ventende ordre: {len(data.opened_orders)}")
        print(f"Åpne posisjoner: {len(data.position_infos)}")

        # Vis posisjoner
        for pos in data.position_infos:
            print(f"Posisjon #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lot @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # Vis ordre
        for order in data.opened_orders:
            print(f"Ordre #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lot @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Tell ordre og posisjoner hver for seg

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """Hent sammendrag av åpnede ordre og posisjoner"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] Ventende ordre: {summary['orders_count']}")
    print(f"[OK] Åpne posisjoner: {summary['positions_count']}")
    print(f"[OK] Totalt: {summary['total_count']}")

    return summary

# Bruk:
summary = await get_opened_summary(account)
```

### 3) Beregn total flytende P/L

```python
async def get_total_profit(account: MT5Account) -> float:
    """Beregn total flytende fortjeneste/tap fra alle posisjoner"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"Total flytende P/L: ${total_profit:+.2f}")
    return total_profit

# Bruk:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] Kontoen er i tap: ${profit:.2f}")
```

### 4) Finn posisjoner etter symbol

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """Hent alle åpne posisjoner for et bestemt symbol"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] Fant {len(positions)} posisjon(er) for {symbol}")
    return positions

# Bruk:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lot, P/L: ${pos.profit:.2f}")
```

### 5) Vis posisjoner med detaljer

```python
async def display_positions(account: MT5Account):
    """Vis alle posisjoner med formatert utskrift"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] Ingen åpne posisjoner")
        return

    print(f"\n{'='*80}")
    print(f"ÅPNE POSISJONER ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Symbol':<10} {'Volum':<8} {'Pris':<10} {'Gjeldende':<10} {'Fortjeneste':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'TOTALT:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# Bruk:
await display_positions(account)
```

### 6) Overvåk nye ordre/posisjoner

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """Overvåk endringer i ordre/posisjoner"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # Samle alle gjeldende tickets
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # Oppdag nye elementer
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] Ny {item_type}: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] Lukket {item_type}: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Bruk:
# await monitor_opened(account, interval=5.0)
```

### 7) Hent posisjoner sortert etter fortjeneste

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """Hent posisjoner med dårligst resultat"""
    data = await account.opened_orders()

    # Sorter etter fortjeneste (dårligst først)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nDe {limit} dårligste posisjonene:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# Bruk:
worst = await get_worst_positions(account, limit=5)
```

### 8) Sjekk om symbolet har åpen posisjon

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """Sjekk om symbolet har åpen posisjon"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] Fant posisjon for {symbol}")
    else:
        print(f"[INFO] Ingen posisjon for {symbol}")

    return has_pos

# Bruk:
if not await has_position_for_symbol(account, "EURUSD"):
    print("Kan åpne ny EURUSD-posisjon")
```

---

## Vanlige mønstre

### Raskt posisjonsoppslag

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """Finn en bestemt posisjon etter ticket"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### Beregn eksponering etter symbol

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """Beregn totalt volum per symbol"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 Se også

* [positions_total](./positions_total.md) - Hent bare antall (raskere)
* [opened_orders_tickets](./opened_orders_tickets.md) - Hent bare ticket-ID-er
* [positions_history](./positions_history.md) - Hent historiske lukkede posisjoner
* [order_history](./order_history.md) - Hent historiske ordre

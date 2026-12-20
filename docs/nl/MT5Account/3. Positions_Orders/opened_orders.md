# Open orders en posities ophalen

> **Verzoek:** volledige momentopname van alle op dit moment open orders en posities, met alle details.

**API-informatie:**

* **Low-level API:** `MT5Account.opened_orders(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.AccountHelper`
* **Proto-definitie:** `OpenedOrders` (gedefinieerd in `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Methode:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **Low-level client (gegenereerd):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 Alleen het essentiële

* **Wat het is.** Vraag uitgebreide details op van alle pending orders en open posities.
* **Waarom je het nodig hebt.** Volledig overzicht van de huidige handelsstatus met alle order-/positiedetails.
* **Wanneer te gebruiken.** Gebruik dit voor volledige details. Gebruik `positions_total()` voor alleen aantallen en `opened_orders_tickets()` voor alleen ticket-ID's.

---

## 🎯 Doel

Gebruik het om gedetailleerde informatie over de huidige orders en posities op te halen:

* Alle pending orders ophalen (Buy Limit, Sell Stop, enz.)
* Alle open posities ophalen (Buy/Sell met P/L)
* De huidige handelsstatus monitoren
* Logica voor positiebeheer implementeren
* Huidige orders/posities in de UI tonen
* De totale exposure berekenen

---

## 📚 Tutorial

Voor een gedetailleerde regel-voor-regel uitleg met voorbeelden, zie:
**-> [opened_orders - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## Methodehandtekening

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**Verzoekbericht:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Antwoordbericht:**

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

## 🔽 Invoer

| Parameter     | Type                              | Beschrijving                                            |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | Sorteermodus voor orders (op tijd of ticket-ID) |
| `deadline`    | `datetime` (optioneel)            | Deadline voor de gRPC-aanroep (UTC-datetime)           |
| `cancellation_event` | `asyncio.Event` (optioneel) | Event om de operatie te annuleren                 |

**Deadline-opties:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Met sorteermodus en deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# Standaardsortering (op openingstijd, oplopend)
data = await account.opened_orders()
```

---

## ⬆️ Uitvoer - `OpenedOrdersData`

| Veld              | Type                        | Python-type               | Beschrijving                             |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | Lijst met pending orders                 |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | Lijst met open posities                  |

**Retourwaarde:** de methode geeft een `OpenedOrdersData`-object terug, waarbij beide lijsten toegankelijk zijn als attributen.

### `OpenedOrderInfo` (item van `opened_orders`) — pending order

| Veld                   | Type                          | Beschrijving                                           |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | Op nul gebaseerde index in de resultatenlijst          |
| `ticket`               | `uint64`                      | Order-ticket (unieke id)                               |
| `price_current`        | `double`                      | Huidige marktprijs                                     |
| `price_open`           | `double`                      | Aangevraagde/openingsprijs van de order                |
| `stop_limit`           | `double`                      | Triggerprijs van de stop-limit                         |
| `stop_loss`            | `double`                      | Stop Loss-prijs                                        |
| `take_profit`          | `double`                      | Take Profit-prijs                                      |
| `volume_current`       | `double`                      | Resterend (niet-gevuld) volume in lots                 |
| `volume_initial`       | `double`                      | Initieel volume in lots                                |
| `magic_number`         | `int64`                       | Magic number van de Expert Advisor                     |
| `reason`               | `int32`                       | Redencode voor het aanmaken van de order               |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | Ordertype (buy/sell/limit/stop/…)                      |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | Orderstatus (geplaatst/gevuld/…)                       |
| `time_expiration`      | `Timestamp`                   | Vervaltijd (servertijd)                                |
| `time_setup`           | `Timestamp`                   | Plaatsingstijd (servertijd)                            |
| `time_done`            | `Timestamp`                   | Uitvoerings-/annuleringstijd (servertijd)              |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| Fill-beleid                                            |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | Vervalbeleid                                           |
| `position_id`          | `int64`                       | ID van de positie waartoe deze order behoort           |
| `position_by_id`       | `int64`                       | ID van de tegenovergestelde positie (voor close-by)    |
| `symbol`               | `string`                      | Handelssymbool                                         |
| `external_id`          | `string`                      | Externe id aan de broker-zijde                         |
| `comment`              | `string`                      | Commentaar bij de order                                |
| `account_login`        | `int64`                       | Accountlogin (eigenaar)                                |
| `time_expiration_utc`  | `Timestamp`                   | Vervaltijd (UTC)                                       |
| `time_setup_utc`       | `Timestamp`                   | Plaatsingstijd (UTC)                                   |
| `time_done_utc`        | `Timestamp`                   | Uitvoerings-/annuleringstijd (UTC)                     |

### `PositionInfo` (item van `position_infos`) — open positie

| Veld                    | Type                        | Beschrijving                                |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | Op nul gebaseerde index in de resultatenlijst |
| `ticket`                | `uint64`                    | Positie-ticket (unieke id)                  |
| `open_time`             | `Timestamp`                 | Openingstijd van de positie (servertijd)    |
| `volume`                | `double`                    | Positievolume in lots                       |
| `price_open`            | `double`                    | Openingsprijs                               |
| `stop_loss`             | `double`                    | Stop Loss-prijs                             |
| `take_profit`           | `double`                    | Take Profit-prijs                           |
| `price_current`         | `double`                    | Huidige marktprijs                          |
| `swap`                  | `double`                    | Opgebouwde swap                             |
| `profit`                | `double`                    | Huidige zwevende winst/verlies              |
| `last_update_time`      | `Timestamp`                 | Tijd van laatste update (servertijd)        |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | Positietype (buy/sell)                      |
| `magic_number`          | `int64`                     | Magic number van de Expert Advisor          |
| `identifier`            | `int64`                     | Positie-identifier                          |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | Reden waarom de positie is geopend          |
| `symbol`                | `string`                    | Handelssymbool                             |
| `comment`               | `string`                    | Commentaar bij de positie                   |
| `external_id`           | `string`                    | Externe id aan de broker-zijde              |
| `position_commission`   | `double`                    | Commissie voor de positie                   |
| `account_login`         | `int64`                     | Accountlogin (eigenaar)                     |
| `open_time_utc`         | `Timestamp`                 | Openingstijd van de positie (UTC)           |
| `last_update_time_utc`  | `Timestamp`                 | Tijd van laatste update (UTC)               |

---

## 🧱 Gerelateerde enums (uit proto)

> **Opmerking:** in Python-code kun je de enum uit de module account_helper_pb2 gebruiken. Deze methode gebruikt **7 enums** met in totaal **40 constanten**.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

Gedefinieerd in `mt5-term-api-account-helper.proto`.

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | Sorteren op openingstijd (oudste eerst) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | Sorteren op openingstijd (nieuwste eerst) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | Sorteren op ticket-ID (oplopend) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | Sorteren op ticket-ID (aflopend) |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (voor veld `OpenedOrderInfo.type`)

Gedefinieerd in `mt5-term-api-account-helper.proto`.

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Market Buy-order (long positie) |
| `BMT5_ORDER_TYPE_SELL` | 1 | Market Sell-order (short positie) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit pending order |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit pending order |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop pending order |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop pending order |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit-order |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit-order |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Order om te sluiten met een tegenovergestelde positie |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Het ordertype controleren
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Buy Limit-order: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (voor veld `OpenedOrderInfo.state`)

Gedefinieerd in `mt5-term-api-account-helper.proto`.

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Order gecontroleerd, maar nog niet geaccepteerd door de broker |
| `BMT5_ORDER_STATE_PLACED` | 1 | Order geaccepteerd |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Order geannuleerd door de client |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Order gedeeltelijk uitgevoerd |
| `BMT5_ORDER_STATE_FILLED` | 4 | Order volledig uitgevoerd |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Order afgewezen |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Order vervallen |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | Order wordt geregistreerd (toevoegen aan het handelssysteem) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Order wordt gewijzigd (parameters aanpassen) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Order wordt verwijderd (verwijderen uit het handelssysteem) |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# De orderstatus controleren
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"Order {order.ticket} is actief")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (voor veld `OpenedOrderInfo.type_filling`)

Gedefinieerd in `mt5-term-api-account-helper.proto`.

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - volledig vullen of annuleren |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - beschikbaar volume vullen |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return-uitvoeringsmodus |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - order in het orderboek plaatsen |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Het fill-type controleren
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Order {order.ticket} gebruikt Fill-or-Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (voor veld `OpenedOrderInfo.type_time`)

Gedefinieerd in `mt5-term-api-account-helper.proto`.

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good Till Cancelled |
| `BMT5_ORDER_TIME_DAY` | 1 | Good Till Day (tot het einde van de dag) |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good Till Specified time |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good Till Specified day (tot het einde van de opgegeven dag) |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Het tijdstype controleren
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Order {order.ticket} is GTC")
```

### `BMT5_ENUM_POSITION_TYPE` (voor veld `PositionInfo.type`)

Gedefinieerd in `mt5-term-api-account-helper.proto`.

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | Buy-positie (long) |
| `BMT5_POSITION_TYPE_SELL` | 1 | Sell-positie (short) |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Het positietype controleren
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"Long positie: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (voor veld `PositionInfo.reason`)

Gedefinieerd in `mt5-term-api-account-helper.proto`.

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | Positie handmatig geopend door de client |
| `BMT5_POSITION_REASON_MOBILE` | 1 | Positie geopend via de mobiele applicatie |
| `BMT5_POSITION_REASON_WEB` | 2 | Positie geopend via het webplatform |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Positie geopend door een Expert Advisor |
| `ORDER_REASON_SL` | 4 | Positie gesloten door Stop Loss |
| `ORDER_REASON_TP` | 5 | Positie gesloten door Take Profit |
| `ORDER_REASON_SO` | 6 | Positie gesloten door Stop Out |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# De reden van positie-opening controleren
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Positie {pos.ticket} geopend door EA")
```

---

## 🧩 Opmerkingen & tips

* **Automatische herverbinding:** alle `MT5Account`-methoden hebben ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Standaard-timeout:** als `deadline` `None` is, wacht de methode onbeperkt (of tot de server-timeout).
* **Twee afzonderlijke lijsten:** orders en posities worden in aparte lijsten teruggegeven - controleer beide.
* **Verbinding vereist:** je moet `connect_by_host_port()` of `connect_by_server_name()` aanroepen voordat je deze methode gebruikt.
* **Volledige details:** deze methode geeft volledige order-/positie-informatie terug - gebruik `opened_orders_tickets()` voor een lichtere payload.
* **Thread-veiligheid:** alle async-methoden kunnen veilig gelijktijdig worden aangeroepen vanuit meerdere asyncio-taken.
* **UUID-afhandeling:** de UUID van de terminalinstantie wordt automatisch door de server gegenereerd als die niet wordt opgegeven. Voor expliciete controle (bijv. in streaming-scenario's) geef je `id_=uuid4()` door aan de constructor.

---

## 🔗 Gebruiksvoorbeelden

### 1) Alle open orders en posities ophalen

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

        print(f"Pending orders: {len(data.opened_orders)}")
        print(f"Open posities: {len(data.position_infos)}")

        # De posities tonen
        for pos in data.position_infos:
            print(f"Positie #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # De orders tonen
        for order in data.opened_orders:
            print(f"Order #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Orders en posities afzonderlijk tellen

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """Een overzicht van open orders en posities ophalen"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] Pending orders: {summary['orders_count']}")
    print(f"[OK] Open posities: {summary['positions_count']}")
    print(f"[OK] Totaal: {summary['total_count']}")

    return summary

# Gebruik:
summary = await get_opened_summary(account)
```

### 3) De totale zwevende P/L berekenen

```python
async def get_total_profit(account: MT5Account) -> float:
    """De totale zwevende winst/verlies van alle posities berekenen"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"Totale zwevende P/L: ${total_profit:+.2f}")
    return total_profit

# Gebruik:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] Account in verlies: ${profit:.2f}")
```

### 4) Posities zoeken op symbool

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """Alle open posities voor een specifiek symbool ophalen"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] {len(positions)} positie(s) gevonden voor {symbol}")
    return positions

# Gebruik:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) Posities met details tonen

```python
async def display_positions(account: MT5Account):
    """Alle posities tonen met geformatteerde uitvoer"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] Geen open posities")
        return

    print(f"\n{'='*80}")
    print(f"OPEN POSITIES ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Symbool':<10} {'Volume':<8} {'Prijs':<10} {'Huidig':<10} {'Winst':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'TOTAAL:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# Gebruik:
await display_positions(account)
```

### 6) Monitoren op nieuwe orders/posities

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """Monitoren op wijzigingen in orders/posities"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # Alle huidige tickets verzamelen
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # Nieuwe items detecteren
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] Nieuw {item_type}: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] Gesloten {item_type}: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Gebruik:
# await monitor_opened(account, interval=5.0)
```

### 7) Posities gesorteerd op winst ophalen

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """De posities met de slechtste prestaties ophalen"""
    data = await account.opened_orders()

    # Sorteren op winst (slechtste eerst)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nSlechtste {limit} posities:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# Gebruik:
worst = await get_worst_positions(account, limit=5)
```

### 8) Controleren of een symbool een open positie heeft

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """Controleren of een symbool een open positie heeft"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] Positie gevonden voor {symbol}")
    else:
        print(f"[INFO] Geen positie voor {symbol}")

    return has_pos

# Gebruik:
if not await has_position_for_symbol(account, "EURUSD"):
    print("Er kan een nieuwe EURUSD-positie worden geopend")
```

---

## Veelvoorkomende patronen

### Snelle positie-lookup

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """Een specifieke positie zoeken op ticket"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### Exposure per symbool berekenen

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """Het totale volume per symbool berekenen"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 Zie ook

* [positions_total](./positions_total.md) - Alleen het aantal ophalen (sneller)
* [opened_orders_tickets](./opened_orders_tickets.md) - Alleen de ticket-ID's ophalen
* [positions_history](./positions_history.md) - Historische gesloten posities ophalen
* [order_history](./order_history.md) - Historische orders ophalen

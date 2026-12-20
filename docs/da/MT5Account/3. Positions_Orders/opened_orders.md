# Hent aktuelt åbnede ordrer og positioner

> **Anmodning:** komplet øjebliksbillede af alle aktuelt åbnede ordrer og positioner med fulde detaljer.

**API-oplysninger:**

* **Lav-niveau-API:** `MT5Account.opened_orders(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.AccountHelper`
* **Proto-definition:** `OpenedOrders` (defineret i `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **Lav-niveau-klient (genereret):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 Kun det væsentlige

* **Hvad det er.** Hent omfattende detaljer om alle afventende ordrer og åbne positioner.
* **Hvorfor du har brug for det.** Komplet overblik over den aktuelle handelstilstand med fulde ordre-/positionsdetaljer.
* **Hvornår det skal bruges.** Brug dette til fulde detaljer. Brug `positions_total()` til kun antal og `opened_orders_tickets()` til kun ticket-ID'er.

---

## 🎯 Formål

Brug det til at hente detaljerede oplysninger om aktuelle ordrer og positioner:

* Hent alle afventende ordrer (Buy Limit, Sell Stop osv.)
* Hent alle åbne positioner (BUY/SELL med P/L)
* Overvåg den aktuelle handelstilstand
* Implementer logik til positionsstyring
* Vis aktuelle ordrer/positioner i brugergrænsefladen
* Beregn samlet eksponering

---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**-> [opened_orders - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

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

**Anmodningsbesked:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Svarbesked:**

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

## 🔽 Input

| Parameter     | Type                              | Beskrivelse                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | Sorteringstilstand for ordrer (efter tid eller ticket-ID) |
| `deadline`    | `datetime` (valgfri)              | Deadline for gRPC-kaldet (UTC-datetime)                |
| `cancellation_event` | `asyncio.Event` (valgfri)  | Event til at annullere operationen               |

**Deadline-muligheder:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Med sorteringstilstand og deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# Standardsortering (efter åbningstid stigende)
data = await account.opened_orders()
```

---

## ⬆️ Output - `OpenedOrdersData`

| Felt              | Type                        | Python-type               | Beskrivelse                              |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | Liste af afventende ordrer               |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | Liste af åbne positioner                 |

**Returværdi:** Metoden returnerer et `OpenedOrdersData`-objekt med begge lister tilgængelige som attributter.

### `OpenedOrderInfo` (element i `opened_orders`) — afventende ordre

| Felt                   | Type                          | Beskrivelse                                            |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | Nulbaseret indeks i resultatlisten                     |
| `ticket`               | `uint64`                      | Ordre-ticket (unikt id)                                |
| `price_current`        | `double`                      | Aktuel markedspris                                     |
| `price_open`           | `double`                      | Ordrens anmodede/åbne pris                             |
| `stop_limit`           | `double`                      | Stop-limit-udløserpris                                 |
| `stop_loss`            | `double`                      | Stop Loss-pris                                         |
| `take_profit`          | `double`                      | Take Profit-pris                                       |
| `volume_current`       | `double`                      | Resterende (uudfyldt) volumen i lots                   |
| `volume_initial`       | `double`                      | Oprindelig volumen i lots                              |
| `magic_number`         | `int64`                       | Expert Advisor-magic number                            |
| `reason`               | `int32`                       | Kode for årsag til oprettelse af ordren                |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | Ordretype (buy/sell/limit/stop/…)                      |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | Ordretilstand (placeret/udfyldt/…)                     |
| `time_expiration`      | `Timestamp`                   | Udløbstidspunkt (servertid)                            |
| `time_setup`           | `Timestamp`                   | Placeringstidspunkt (servertid)                        |
| `time_done`            | `Timestamp`                   | Udførelses-/annulleringstidspunkt (servertid)          |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| Udfyldningspolitik                                     |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | Udløbspolitik                                          |
| `position_id`          | `int64`                       | Positions-id, som denne ordre tilhører                 |
| `position_by_id`       | `int64`                       | Modsat positions-id (til close-by)                     |
| `symbol`               | `string`                      | Handelssymbol                                          |
| `external_id`          | `string`                      | Eksternt id på broker-siden                            |
| `comment`              | `string`                      | Ordrekommentar                                         |
| `account_login`        | `int64`                       | Konto-login (ejer)                                     |
| `time_expiration_utc`  | `Timestamp`                   | Udløbstidspunkt (UTC)                                  |
| `time_setup_utc`       | `Timestamp`                   | Placeringstidspunkt (UTC)                              |
| `time_done_utc`        | `Timestamp`                   | Udførelses-/annulleringstidspunkt (UTC)                |

### `PositionInfo` (element i `position_infos`) — åben position

| Felt                    | Type                        | Beskrivelse                                 |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | Nulbaseret indeks i resultatlisten          |
| `ticket`                | `uint64`                    | Positions-ticket (unikt id)                 |
| `open_time`             | `Timestamp`                 | Positionens åbningstidspunkt (servertid)    |
| `volume`                | `double`                    | Positionsvolumen i lots                     |
| `price_open`            | `double`                    | Åbningspris                                 |
| `stop_loss`             | `double`                    | Stop Loss-pris                              |
| `take_profit`           | `double`                    | Take Profit-pris                            |
| `price_current`         | `double`                    | Aktuel markedspris                          |
| `swap`                  | `double`                    | Akkumuleret swap                            |
| `profit`                | `double`                    | Aktuel flydende profit/tab                  |
| `last_update_time`      | `Timestamp`                 | Seneste opdateringstidspunkt (servertid)    |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | Positionstype (buy/sell)                    |
| `magic_number`          | `int64`                     | Expert Advisor-magic number                 |
| `identifier`            | `int64`                     | Positionsidentifikator                      |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | Årsag til, at positionen blev åbnet         |
| `symbol`                | `string`                    | Handelssymbol                              |
| `comment`               | `string`                    | Positionskommentar                         |
| `external_id`           | `string`                    | Eksternt id på broker-siden                |
| `position_commission`   | `double`                    | Kommission for positionen                  |
| `account_login`         | `int64`                     | Konto-login (ejer)                         |
| `open_time_utc`         | `Timestamp`                 | Positionens åbningstidspunkt (UTC)         |
| `last_update_time_utc`  | `Timestamp`                 | Seneste opdateringstidspunkt (UTC)         |

---

## 🧱 Relaterede enums (fra proto)

> **Bemærk:** I Python-kode kan du bruge enum'en fra modulet account_helper_pb2. Denne metode bruger **7 enums** med **40 konstanter i alt**.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

Defineret i `mt5-term-api-account-helper.proto`.

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | Sorter efter åbningstid (ældste først) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | Sorter efter åbningstid (nyeste først) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | Sorter efter ticket-ID (stigende) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | Sorter efter ticket-ID (faldende) |

**Brug:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (for feltet `OpenedOrderInfo.type`)

Defineret i `mt5-term-api-account-helper.proto`.

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Market Buy-ordre (long position) |
| `BMT5_ORDER_TYPE_SELL` | 1 | Market Sell-ordre (short position) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit afventende ordre |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit afventende ordre |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop afventende ordre |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop afventende ordre |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit-ordre |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit-ordre |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Ordre til at lukke med modsat position |

**Brug:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tjek ordretype
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Buy Limit-ordre: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (for feltet `OpenedOrderInfo.state`)

Defineret i `mt5-term-api-account-helper.proto`.

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Ordre tjekket, men endnu ikke accepteret af broker |
| `BMT5_ORDER_STATE_PLACED` | 1 | Ordre accepteret |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Ordre annulleret af klient |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Ordre delvist udført |
| `BMT5_ORDER_STATE_FILLED` | 4 | Ordre fuldt udført |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Ordre afvist |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Ordre udløbet |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | Ordre er ved at blive registreret (placeres i handelssystemet) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Ordre er ved at blive ændret (parametre ændres) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Ordre er ved at blive slettet (slettes fra handelssystemet) |

**Brug:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tjek ordretilstand
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"Ordre {order.ticket} er aktiv")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (for feltet `OpenedOrderInfo.type_filling`)

Defineret i `mt5-term-api-account-helper.proto`.

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - udfyld helt eller annuller |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - udfyld tilgængelig volumen |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return-udførelsestilstand |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - placer ordre i ordrebogen |

**Brug:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tjek udfyldningstype
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Ordre {order.ticket} bruger Fill-or-Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (for feltet `OpenedOrderInfo.type_time`)

Defineret i `mt5-term-api-account-helper.proto`.

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good Till Cancelled |
| `BMT5_ORDER_TIME_DAY` | 1 | Good Till Day (indtil dagens slutning) |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good Till Specified time |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good Till Specified day (indtil slutningen af den angivne dag) |

**Brug:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tjek tidstype
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Ordre {order.ticket} er GTC")
```

### `BMT5_ENUM_POSITION_TYPE` (for feltet `PositionInfo.type`)

Defineret i `mt5-term-api-account-helper.proto`.

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | Buy-position (long) |
| `BMT5_POSITION_TYPE_SELL` | 1 | Sell-position (short) |

**Brug:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tjek positionstype
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"Long position: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (for feltet `PositionInfo.reason`)

Defineret i `mt5-term-api-account-helper.proto`.

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | Position åbnet manuelt af klient |
| `BMT5_POSITION_REASON_MOBILE` | 1 | Position åbnet via mobilapplikation |
| `BMT5_POSITION_REASON_WEB` | 2 | Position åbnet via webplatform |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Position åbnet af Expert Advisor |
| `ORDER_REASON_SL` | 4 | Position lukket af Stop Loss |
| `ORDER_REASON_TP` | 5 | Position lukket af Take Profit |
| `ORDER_REASON_SO` | 6 | Position lukket af Stop Out |

**Brug:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tjek positionsårsag
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Position {pos.ticket} åbnet af EA")
```

---

## 🧩 Noter og tips

* **Automatisk genopkobling:** Alle `MT5Account`-metoder har indbygget beskyttelse mod forbigående gRPC-fejl med automatisk genopkobling via `execute_with_reconnect`.
* **Standard-timeout:** Hvis `deadline` er `None`, venter metoden i det uendelige (eller indtil server-timeout).
* **To separate lister:** Ordrer og positioner returneres i separate lister - tjek begge.
* **Forbindelse påkrævet:** Du skal kalde `connect_by_host_port()` eller `connect_by_server_name()`, før du bruger denne metode.
* **Fulde detaljer:** Denne metode returnerer komplette ordre-/positionsoplysninger - brug `opened_orders_tickets()` for en lettere payload.
* **Trådsikkerhed:** Alle async-metoder er sikre at kalde samtidigt fra flere asyncio-opgaver.
* **UUID-håndtering:** Terminalinstansens UUID genereres automatisk af serveren, hvis den ikke angives. For eksplicit kontrol (f.eks. i streaming-scenarier) kan du sende `id_=uuid4()` til konstruktøren.

---

## 🔗 Brugseksempler

### 1) Hent alle åbnede ordrer og positioner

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

        print(f"Afventende ordrer: {len(data.opened_orders)}")
        print(f"Åbne positioner: {len(data.position_infos)}")

        # Vis positioner
        for pos in data.position_infos:
            print(f"Position #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # Vis ordrer
        for order in data.opened_orders:
            print(f"Ordre #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Tæl ordrer og positioner hver for sig

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """Hent oversigt over åbnede ordrer og positioner"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] Afventende ordrer: {summary['orders_count']}")
    print(f"[OK] Åbne positioner: {summary['positions_count']}")
    print(f"[OK] I alt: {summary['total_count']}")

    return summary

# Brug:
summary = await get_opened_summary(account)
```

### 3) Beregn samlet flydende P/L

```python
async def get_total_profit(account: MT5Account) -> float:
    """Beregn samlet flydende profit/tab fra alle positioner"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"Samlet flydende P/L: ${total_profit:+.2f}")
    return total_profit

# Brug:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] Kontoen er i tab: ${profit:.2f}")
```

### 4) Find positioner efter symbol

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """Hent alle åbne positioner for et bestemt symbol"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] Fandt {len(positions)} position(er) for {symbol}")
    return positions

# Brug:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) Vis positioner med detaljer

```python
async def display_positions(account: MT5Account):
    """Vis alle positioner med formateret output"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] Ingen åbne positioner")
        return

    print(f"\n{'='*80}")
    print(f"ÅBNE POSITIONER ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Symbol':<10} {'Volumen':<8} {'Pris':<10} {'Aktuel':<10} {'Profit':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'I ALT:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# Brug:
await display_positions(account)
```

### 6) Overvåg for nye ordrer/positioner

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """Overvåg for ændringer i ordrer/positioner"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # Saml alle aktuelle tickets
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # Registrer nye elementer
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

# Brug:
# await monitor_opened(account, interval=5.0)
```

### 7) Hent positioner sorteret efter profit

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """Hent positioner med de dårligste resultater"""
    data = await account.opened_orders()

    # Sorter efter profit (dårligste først)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nDe {limit} dårligste positioner:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# Brug:
worst = await get_worst_positions(account, limit=5)
```

### 8) Tjek, om et symbol har en åben position

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """Tjek, om et symbol har en åben position"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] Position fundet for {symbol}")
    else:
        print(f"[INFO] Ingen position for {symbol}")

    return has_pos

# Brug:
if not await has_position_for_symbol(account, "EURUSD"):
    print("Kan åbne en ny EURUSD-position")
```

---

## Almindelige mønstre

### Hurtigt positionsopslag

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """Find en bestemt position efter ticket"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### Beregn eksponering efter symbol

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """Beregn samlet volumen pr. symbol"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 Se også

* [positions_total](./positions_total.md) - Hent kun antal (hurtigere)
* [opened_orders_tickets](./opened_orders_tickets.md) - Hent kun ticket-ID'er
* [positions_history](./positions_history.md) - Hent historiske lukkede positioner
* [order_history](./order_history.md) - Hent historiske ordrer

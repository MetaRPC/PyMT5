# Hente historiske lukkede posisjoner

> **Forespørsel:** historiske lukkede posisjoner innenfor et tidsrom med støtte for sortering og paginering.

**API-informasjon:**

* **Lavnivå-API:** `MT5Account.positions_history(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.AccountHelper`
* **Proto-definisjon:** `PositionsHistory` (definert i `mt5-term-api-account-helper.proto`)
* **Enum i denne metoden:** 2 enum med 13 konstanter totalt (1 inndata, 1 utdata)

### RPC

* **Tjeneste:** `mt5_term_api.AccountHelper`
* **Metode:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **Lavnivåklient (generert):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 Det viktigste

* **Hva det er.** Hent historiske lukkede posisjoner filtrert etter åpningstidsrom.
* **Hvorfor du trenger det.** Analyser handelsresultat, beregn statistikk for lukkede posisjoner.
* **Når du bruker den.** Bruk denne for lukkede posisjoner. Bruk `order_history()` for ordre-/handelshistorikk.

---

## 🎯 Formål

Bruk den til å hente historiske lukkede posisjoner:

* Hent lukkede posisjoner innenfor et datointervall
* Analyser posisjonsresultat
* Beregn fortjeneste/tap per posisjon
* Gjennomgå lukkede handler
* Filtrer etter åpningstid
* Støtte for paginering ved store datasett

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**-> [positions_history - Slik virker det](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## Metodesignatur

```python
async def positions_history(
    self,
    sort_type: account_helper_pb2.AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.PositionsHistoryData
```

**Forespørselsmelding:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**Svarsmelding:**

```protobuf
message PositionsHistoryReply {
  oneof response {
    PositionsHistoryData data = 1;
    Error error = 2;
  }
}

message PositionsHistoryData {
  repeated PositionHistoryInfo history_positions = 1;
  int32 total_count = 2;
  string next_page_token = 3;
}
```

---

## 🔽 Inndata

| Parameter       | Type                                        | Beskrivelse                                          |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, påkrevd) | Sorteringsmodus for posisjoner            |
| `open_from`     | `datetime` (valgfri)                        | Start for filter på åpningstid (UTC)                 |
| `open_to`       | `datetime` (valgfri)                        | Slutt for filter på åpningstid (UTC)                 |
| `page`          | `int` (valgfri)                             | Sidetall for paginering (standard 0)                 |
| `size`          | `int` (valgfri)                             | Elementer per side (standard 0 = alle)               |
| `deadline`      | `datetime` (valgfri)                        | Deadline for gRPC-kallet (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (valgfri)              | Hendelse for å avbryte operasjonen                   |

**Bruk:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hent posisjoner åpnet de siste 7 dagene
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt,
    page=0,
    size=100
)
```

---

## ⬆️ Utdata - `PositionsHistoryData`

| Felt                | Type                           | Python-type                  | Beskrivelse                              |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | Liste med historiske posisjonsposter     |
| `total_count`       | `int32`                        | `int`                        | Totalt antall treff på tvers av alle sider |
| `next_page_token`   | `string`                       | `str`                        | Peker til neste side (tom hvis siste)    |

**Hver PositionHistoryInfo inneholder:**

| Felt               | Type               | Beskrivelse                                          |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | Indeks i resultatsettet                              |
| `position_ticket`  | `uint64`           | Posisjon-ticket-ID                                   |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | Ordretype (BUY, SELL osv.)            |
| `open_time`        | `Timestamp`        | Åpningstid for posisjonen (servertid)                |
| `open_time_utc`    | `Timestamp`        | Åpningstid for posisjonen (UTC)                      |
| `close_time`       | `Timestamp`        | Lukketid for posisjonen (servertid)                  |
| `close_time_utc`   | `Timestamp`        | Lukketid for posisjonen (UTC)                        |
| `volume`           | `double`           | Posisjonsvolum i lot                                 |
| `open_price`       | `double`           | Åpningspris                                          |
| `close_price`      | `double`           | Lukkepris                                            |
| `stop_loss`        | `double`           | Stop loss-nivå                                       |
| `take_profit`      | `double`           | Take profit-nivå                                     |
| `market_value`     | `double`           | Markedsverdi                                         |
| `commission`       | `double`           | Belastet kommisjon                                   |
| `fee`              | `double`           | Tilleggsgebyrer                                      |
| `profit`           | `double`           | Fortjeneste/tap for posisjonen                       |
| `swap`             | `double`           | Swap (rollover)                                      |
| `comment`          | `string`           | Kommentar                                            |
| `symbol`           | `string`           | Symbolnavn                                           |
| `magic`            | `int64`            | Magic-nummer (EA-identifikator)                      |

---

## 🧱 Relaterte enum (fra proto)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

Definert i `mt5-term-api-account-helper.proto`.

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | Sorter etter åpningstid stigende |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | Sorter etter åpningstid synkende |
| `AH_POSITION_TICKET_ASC` | 2 | Sorter etter ticket-ID stigende |
| `AH_POSITION_TICKET_DESC` | 3 | Sorter etter ticket-ID synkende |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

Definert i `mt5-term-api-account-helper.proto`. Brukes i `PositionHistoryInfo` for å angi ordretype.

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | Market Buy-ordre |
| `AH_ORDER_TYPE_SELL` | 1 | Market Sell-ordre |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | Ventende Buy Limit-ordre |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | Ventende Sell Limit-ordre |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | Ventende Buy Stop-ordre |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | Ventende Sell Stop-ordre |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ventende Buy Stop Limit-ordre |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ventende Sell Stop Limit-ordre |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | Lukk mot motstående posisjon |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtrer buy-posisjoner
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"Buy-posisjon: {pos.position_ticket}")
```

---

## 🧩 Merknader og tips

* **Filtrer etter åpningstid:** `open_from` og `open_to` filtrerer posisjoner etter når de ble åpnet, ikke lukket.
* **Paginering:** Bruk `page` og `size` for store datasett. Sett `size=0` for å hente alle resultater.
* **Automatisk ny tilkobling:** Innebygd beskyttelse mot forbigående gRPC-feil.
* **Tilkobling kreves:** Kall `connect_by_host_port()` eller `connect_by_server_name()` først.
* **Trådsikkerhet:** Trygt å kalle samtidig fra flere asyncio-oppgaver.
* **UUID-håndtering:** UUID for terminalinstansen genereres automatisk av serveren hvis den ikke er oppgitt. For eksplisitt kontroll (f.eks. i strømmescenarioer), send `id_=uuid4()` til konstruktøren.

---

## 🔗 Brukseksempler

### 1) Hent lukkede posisjoner for de siste 30 dagene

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
        # Siste 30 dager
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"Lukkede posisjoner: {len(data.history_positions)}")

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            print(f"#{pos.position_ticket} {pos.symbol}: "
                  f"${pos.profit:+.2f} "
                  f"({open_time.date()} - {close_time.date()})")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Beregn total fortjeneste fra lukkede posisjoner

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Beregn total fortjeneste fra lukkede posisjoner"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # Hent alle
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"Statistikk for lukkede posisjoner:")
    print(f"  Totalt antall posisjoner: {len(data.history_positions)}")
    print(f"  Bruttofortjeneste: ${total_profit:+.2f}")
    print(f"  Kommisjon: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  Nettofortjeneste: ${net_profit:+.2f}")

    return net_profit

# Bruk:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) Analyser treffprosent

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analyser resultat for lukkede posisjoner"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for pos in data.history_positions:
        if pos.profit > 0:
            wins += 1
            total_win_profit += pos.profit
        elif pos.profit < 0:
            losses += 1
            total_loss_profit += pos.profit

    total = wins + losses
    win_rate = (wins / total * 100) if total > 0 else 0
    avg_win = total_win_profit / wins if wins > 0 else 0
    avg_loss = total_loss_profit / losses if losses > 0 else 0

    result = {
        "total_positions": total,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "avg_win": avg_win,
        "avg_loss": avg_loss,
        "profit_factor": abs(total_win_profit / total_loss_profit) if total_loss_profit != 0 else 0
    }

    print(f"\nPosisjonsanalyse:")
    print(f"  Totalt: {total}")
    print(f"  Gevinster: {wins} ({win_rate:.1f}%)")
    print(f"  Tap: {losses}")
    print(f"  Gj.sn. gevinst: ${avg_win:.2f}")
    print(f"  Gj.sn. tap: ${avg_loss:.2f}")
    print(f"  Profit Factor: {result['profit_factor']:.2f}")

    return result

# Bruk:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) Hent beste og dårligste posisjoner

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """Hent posisjoner med best og dårligst resultat"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # Sorter etter fortjeneste
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\nDe {limit} beste posisjonene:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\nDe {limit} dårligste posisjonene:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# Bruk:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) Hent posisjoner etter symbol

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Hent lukkede posisjoner for et bestemt symbol"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
        open_from=from_dt,
        open_to=to_dt
    )

    symbol_positions = [
        pos for pos in data.history_positions
        if pos.symbol == symbol
    ]

    total_profit = sum(pos.profit for pos in symbol_positions)

    print(f"\n{symbol} lukkede posisjoner: {len(symbol_positions)}")
    print(f"Total fortjeneste: ${total_profit:+.2f}")

    return symbol_positions

# Bruk:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) Eksporter til CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Eksporter lukkede posisjoner til CSV"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Åpningstid', 'Lukketid',
            'Volum', 'Åpningspris', 'Lukkepris',
            'Fortjeneste', 'Kommisjon', 'Swap', 'Totalt'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] Eksporterte {len(data.history_positions)} posisjoner til {filename}")

# Bruk:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## Vanlige mønstre

### Beregn daglig fortjeneste

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Beregn fortjeneste per dag fra lukkede posisjoner"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    daily_profit = defaultdict(float)

    for pos in data.history_positions:
        close_date = pos.close_time.ToDatetime().date()
        daily_profit[close_date] += pos.profit

    return dict(daily_profit)
```

### Hent posisjoner med paginering

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Hent alle posisjoner med paginering"""
    all_positions = []
    page = 0

    while True:
        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
            open_from=from_dt,
            open_to=to_dt,
            page=page,
            size=page_size
        )

        if not data.history_positions:
            break

        all_positions.extend(data.history_positions)
        page += 1

    return all_positions
```

---

## 📚 Se også

* [order_history](./order_history.md) - Hent historiske ordre og handler
* [opened_orders](./opened_orders.md) - Hent åpne posisjoner akkurat nå
* [positions_total](./positions_total.md) - Hent antall åpne posisjoner

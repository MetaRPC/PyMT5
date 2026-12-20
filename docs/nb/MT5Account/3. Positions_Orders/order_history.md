# Hente historiske ordre

> **Forespørsel:** historiske ordredata innenfor et angitt tidsrom med støtte for paginering.

**API-informasjon:**

* **Lavnivå-API:** `MT5Account.order_history(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.AccountHelper`
* **Proto-definisjon:** `OrderHistory` (definert i `mt5-term-api-account-helper.proto`)
* **Enum i denne metoden:** 8 enum med 66 konstanter totalt (1 inndata, 7 utdata)

### RPC

* **Tjeneste:** `mt5_term_api.AccountHelper`
* **Metode:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **Lavnivåklient (generert):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 Det viktigste

* **Hva det er.** Hent historiske ordre og handler innenfor et tidsrom med sortering og paginering.
* **Hvorfor du trenger det.** Analyser handelshistorikk, beregn statistikk, revider ordre.
* **Når du bruker den.** Bruk denne for ordrehistorikk. Bruk `positions_history()` for lukkede posisjoner.

---

## 🎯 Formål

Bruk den til å hente historiske handelsdata:

* Hent tidligere ordre og handler innenfor et datointervall
* Analyser handelsresultat
* Beregn statistikk for fortjeneste/tap
* Revider handelsaktivitet
* Eksporter handelshistorikk
* Støtte for paginering ved store datasett

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**-> [order_history - Slik virker det](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/order_history_HOW.md)**

---

## Metodesignatur

```python
async def order_history(
    self,
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: account_helper_pb2.BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OrdersHistoryData
```

**Forespørselsmelding:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**Svarsmelding:**

```protobuf
message OrderHistoryReply {
  oneof response {
    OrdersHistoryData data = 1;
    Error error = 2;
  }
}

message OrdersHistoryData {
  int32 arrayTotal = 1;
  int32 pageNumber = 2;
  int32 itemsPerPage = 3;
  repeated HistoryData history_data = 4;
}
```

---

## 🔽 Inndata

| Parameter       | Type                                 | Beskrivelse                                          |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (påkrevd)                 | Starttid for historikkspørringen (servertid)          |
| `to_dt`         | `datetime` (påkrevd)                 | Sluttid for historikkspørringen (servertid)           |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | Sorteringsmodus (etter tid eller ticket-ID)     |
| `page_number`   | `int` (valgfri)                      | Sidetall for paginering (standard 0)                  |
| `items_per_page`| `int` (valgfri)                      | Elementer per side (standard 0 = alle)                |
| `deadline`      | `datetime` (valgfri)                 | Deadline for gRPC-kallet (UTC datetime)               |
| `cancellation_event` | `asyncio.Event` (valgfri)       | Hendelse for å avbryte operasjonen                    |

**Bruk:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hent historikk for de siste 7 dagene
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    page_number=0,
    items_per_page=100
)
```

---

## ⬆️ Utdata - `OrdersHistoryData`

| Felt            | Type                    | Python-type           | Beskrivelse                              |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | Totalt antall poster (alle sider)        |
| `pageNumber`    | `int32`                 | `int`                 | Gjeldende sidetall                       |
| `itemsPerPage`  | `int32`                 | `int`                 | Elementer per side                       |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | Liste med historiske ordre-/handelsposter |
| `next_page_token` | `string`              | `str`                 | Peker til neste side (tom hvis siste)    |

**Hver HistoryData inneholder:**

| Felt            | Type               | Beskrivelse                                          |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | Indeks i resultatsettet                              |
| `history_order` | `OrderHistoryData` | Ordredetaljer (hvis aktuelt)                         |
| `history_deal`  | `DealHistoryData`  | Handelsdetaljer (hvis aktuelt)                       |

**Felt i OrderHistoryData:**

- `ticket` (uint64) - Ordre-ticketnummer
- `setup_time` (Timestamp) - Tidspunkt da ordren ble satt opp
- `done_time` (Timestamp) - Utførelsestid for ordren
- `state` (BMT5_ENUM_ORDER_STATE) - Ordretilstand
- `price_current` (double) - Gjeldende pris
- `price_open` (double) - Åpningspris for ordren
- `stop_limit` (double) - Stop limit-pris
- `stop_loss` (double) - Stop loss-nivå
- `take_profit` (double) - Take profit-nivå
- `volume_current` (double) - Gjeldende volum
- `volume_initial` (double) - Opprinnelig volum
- `magic_number` (int64) - Expert Advisor-ID
- `type` (BMT5_ENUM_ORDER_TYPE) - Ordretype
- `time_expiration` (Timestamp) - Utløpstid for ordren
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - Fyllingstype
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - Ordrevarighet
- `position_id` (uint64) - Posisjon-ticket
- `symbol` (string) - Symbolnavn
- `external_id` (string) - Ekstern ID
- `comment` (string) - Ordrekommentar
- `account_login` (int64) - Kontologin
- `setup_time_utc` (Timestamp) - Tidspunkt da ordren ble satt opp (UTC)
- `done_time_utc` (Timestamp) - Utførelsestid for ordren (UTC)
- `time_expiration_utc` (Timestamp) - Utløpstid for ordren (UTC)

**Felt i DealHistoryData:**

- `ticket` (uint64) - Handel-ticketnummer
- `profit` (double) - Fortjeneste for handelen
- `commission` (double) - Kommisjon
- `fee` (double) - Tilleggsgebyr
- `price` (double) - Handelspris
- `stop_loss` (double) - Stop loss-nivå ved handelstidspunktet
- `take_profit` (double) - Take profit-nivå ved handelstidspunktet
- `swap` (double) - Swap
- `volume` (double) - Handelsvolum
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - Inngangstype
- `time` (Timestamp) - Handelstidspunkt
- `type` (BMT5_ENUM_DEAL_TYPE) - Handelstype
- `reason` (BMT5_ENUM_DEAL_REASON) - Handelsårsak
- `position_id` (uint64) - Posisjons-ID
- `comment` (string) - Handelskommentar
- `symbol` (string) - Symbolnavn
- `external_id` (string) - Ekstern ID
- `account_login` (int64) - Kontologin
- `time_utc` (Timestamp) - Handelstidspunkt (UTC)
- `order` (uint64) - Ordre-ticket som genererte handelen
- `magic` (int64) - Magic-nummer for Expert Advisor

---

## 🧱 Relaterte enum (fra proto)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

Definert i `mt5-term-api-account-helper.proto`.

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | Sorter etter åpningstid stigende |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | Sorter etter åpningstid synkende |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | Sorter etter lukketid stigende |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | Sorter etter lukketid synkende |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | Sorter etter ticket-ID stigende |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | Sorter etter ticket-ID synkende |

**Bruk:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

Definert i `mt5-term-api-account-helper.proto`. Brukes i `OrderHistoryData` for å angi ordretilstand.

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

# Sjekk ordretilstand i historikken
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"Ordre {item.history_order.ticket} ble fylt")
```

### `BMT5_ENUM_ORDER_TYPE`

Definert i `mt5-term-api-account-helper.proto`. Brukes i `OrderHistoryData` for å angi ordretype.

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Market Buy-ordre |
| `BMT5_ORDER_TYPE_SELL` | 1 | Market Sell-ordre |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Ventende Buy Limit-ordre |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Ventende Sell Limit-ordre |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Ventende Buy Stop-ordre |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Ventende Sell Stop-ordre |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ventende Buy Stop Limit-ordre |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ventende Sell Stop Limit-ordre |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Lukk mot motstående posisjon |

**Bruk:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtrer buy-ordre
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"Buy-ordre: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

Definert i `mt5-term-api-account-helper.proto`. Brukes i `OrderHistoryData` for å angi fyllingstype for ordren.

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel |

**Bruk:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Sjekk fyllingstype
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"FOK-ordre: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

Definert i `mt5-term-api-account-helper.proto`. Brukes i `OrderHistoryData` for å angi ordrevarighet.

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Gyldig til kansellert |
| `BMT5_ORDER_TIME_DAY` | 1 | Gyldig til gjeldende handelsdag |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Gyldig til angitt dato |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Gyldig til angitt dag |

**Bruk:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Sjekk tidstype
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"GTC-ordre: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

Definert i `mt5-term-api-account-helper.proto`. Brukes i `DealHistoryData` for å angi inngangstype for handelen.

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | Inngang inn |
| `BMT5_DEAL_ENTRY_OUT` | 1 | Inngang ut |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | Reversering |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | Lukk mot motstående |

**Bruk:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Sjekk inngangstype for handelen
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"Inngang inn-handel: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

Definert i `mt5-term-api-account-helper.proto`. Brukes i `DealHistoryData` for å angi handelstype.

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | Buy |
| `BMT5_DEAL_TYPE_SELL` | 1 | Sell |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | Saldo |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | Kreditt |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | Tilleggsbelastning |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | Korreksjon |
| `BMT5_DEAL_TYPE_BONUS` | 6 | Bonus |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | Tilleggskommisjon |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | Daglig kommisjon |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | Månedlig kommisjon |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | Daglig agentkommisjon |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | Månedlig agentkommisjon |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | Rentesats |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | Kansellert buy-handel |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | Kansellert sell-handel |
| `BMT5_DEAL_DIVIDEND` | 15 | Utbytte |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | Frankert utbytte |
| `BMT5_DEAL_TAX` | 17 | Skatt |

**Bruk:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtrer buy/sell-handler
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"Buy-handel: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"Saldooperasjon: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

Definert i `mt5-term-api-account-helper.proto`. Brukes i `DealHistoryData` for å angi handelsårsak.

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | Handelen ble plassert manuelt |
| `BMT5_DEAL_REASON_MOBILE` | 1 | Handelen ble plassert fra mobil |
| `BMT5_DEAL_REASON_WEB` | 2 | Handelen ble plassert fra web |
| `BMT5_DEAL_REASON_EXPERT` | 3 | Handelen ble plassert av expert |
| `BMT5_DEAL_REASON_SL` | 4 | Handelen ble plassert på grunn av Stop Loss |
| `BMT5_DEAL_REASON_TP` | 5 | Handelen ble plassert på grunn av Take Profit |
| `BMT5_DEAL_REASON_SO` | 6 | Handelen ble plassert på grunn av Stop Out |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | Handel på grunn av rollover |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | Handel på grunn av variasjonsmargin |
| `BMT5_DEAL_REASON_SPLIT` | 9 | Handel på grunn av splitt |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | Handel på grunn av selskapsaksjon |

**Bruk:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Sjekk handelsårsak
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Stop Loss-handel: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"EA-handel: {item.history_deal.ticket}")
```

---

## 🧩 Merknader og tips

* **Servertid:** Parameterne `from_dt` og `to_dt` bruker servertid, ikke UTC.
* **Paginering:** Bruk `page_number` og `items_per_page` for store datasett. Sett `items_per_page=0` for å hente alle resultater.
* **Totalt antall:** Feltet `arrayTotal` viser totalt antall poster på tvers av alle sider.
* **Automatisk ny tilkobling:** Innebygd beskyttelse mot forbigående gRPC-feil.
* **Tilkobling kreves:** Kall `connect_by_host_port()` eller `connect_by_server_name()` først.
* **Trådsikkerhet:** Trygt å kalle samtidig fra flere asyncio-oppgaver.
* **UUID-håndtering:** UUID for terminalinstansen genereres automatisk av serveren hvis den ikke er oppgitt.
  For eksplisitt kontroll (f.eks. i strømmescenarioer), send `id_=uuid4()` til konstruktøren.

---

## 🔗 Brukseksempler

### 1) Hent historikk for de siste 7 dagene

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
        # Siste 7 dager
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"Totalt antall poster: {data.arrayTotal}")
        print(f"Returnert: {len(data.history_data)} poster")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Handel #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Hent historikk med paginering

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Hent alle historikkposter med paginering"""
    all_records = []
    page = 0

    while True:
        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
            page_number=page,
            items_per_page=page_size
        )

        print(f"[OK] Side {page + 1}: {len(data.history_data)} poster")

        all_records.extend(data.history_data)

        # Sjekk om vi har hentet alle poster
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] Totalt antall hentede poster: {len(all_records)}")
    return all_records

# Bruk:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) Beregn total fortjeneste for perioden

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Beregn total fortjeneste for tidsperioden"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # Hent alle
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"Total fortjeneste ({from_dt.date()} til {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# Bruk:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) Hent dagens handelshistorikk

```python
async def get_today_history(account: MT5Account):
    """Hent alle handler fra i dag"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nDagens handelsaktivitet:")
    print(f"Totalt antall poster: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# Bruk:
await get_today_history(account)
```

### 5) Eksporter historikk til CSV

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """Eksporter ordrehistorikk til CSV-fil"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Tid', 'Symbol', 'Type', 'Volum',
            'Pris', 'Fortjeneste', 'Kommisjon', 'Swap'
        ])

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                time = deal.time.ToDatetime()
                writer.writerow([
                    deal.ticket,
                    time.strftime('%Y-%m-%d %H:%M:%S'),
                    deal.symbol,
                    deal.type,
                    deal.volume,
                    deal.price,
                    deal.profit,
                    deal.commission,
                    deal.swap
                ])

    print(f"[OK] Eksporterte {data.arrayTotal} poster til {filename}")

# Bruk:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) Hent vinnende mot tapende handler

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analyser vinnende mot tapende handler"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print(f"\nHandelsstatistikk:")
    print(f"  Totalt antall handler: {total_trades}")
    print(f"  Gevinster: {wins} ({win_rate:.1f}%)")
    print(f"  Tap: {losses}")
    print(f"  Gevinstfortjeneste: ${total_win_profit:.2f}")
    print(f"  Tapsfortjeneste: ${total_loss_profit:.2f}")
    print(f"  Nettofortjeneste: ${result['net_profit']:+.2f}")

    return result

# Bruk:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## Vanlige mønstre

### Hent historikk for et bestemt symbol

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Filtrer historikk etter symbol"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### Beregn daglig fortjeneste

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Beregn fortjeneste per dag"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt, items_per_page=0)

    daily_profit = defaultdict(float)

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            date = deal.time.ToDatetime().date()
            daily_profit[date] += deal.profit

    return dict(daily_profit)
```

---

## 📚 Se også

* [positions_history](./positions_history.md) - Hent historiske lukkede posisjoner
* [opened_orders](./opened_orders.md) - Hent åpne ordre akkurat nå
* [positions_total](./positions_total.md) - Hent antall åpne posisjoner

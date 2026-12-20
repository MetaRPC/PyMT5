# Hent historiske ordrer

> **Anmodning:** historiske ordredata inden for et angivet tidsinterval med understøttelse af paginering.

**API-oplysninger:**

* **Lav-niveau-API:** `MT5Account.order_history(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.AccountHelper`
* **Proto-definition:** `OrderHistory` (defineret i `mt5-term-api-account-helper.proto`)
* **Enums i denne metode:** 8 enums med 66 konstanter i alt (1 input, 7 output)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **Lav-niveau-klient (genereret):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 Kun det væsentlige

* **Hvad det er.** Hent historiske ordrer og handler inden for et tidsinterval med sortering og paginering.
* **Hvorfor du har brug for det.** Analyser handelshistorik, beregn statistik, revider ordrer.
* **Hvornår det skal bruges.** Brug dette til ordrehistorik. Brug `positions_history()` til lukkede positioner.

---

## 🎯 Formål

Brug det til at hente historiske handelsdata:

* Hent tidligere ordrer og handler inden for et datointerval
* Analyser handelsresultater
* Beregn profit/tab-statistik
* Revider handelsaktivitet
* Eksporter handelshistorik
* Understøttelse af paginering til store datasæt

---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**-> [order_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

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

**Anmodningsbesked:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**Svarbesked:**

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

## 🔽 Input

| Parameter       | Type                                 | Beskrivelse                                          |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (påkrævet)                | Starttidspunkt for historikforespørgsel (servertid)  |
| `to_dt`         | `datetime` (påkrævet)                | Sluttidspunkt for historikforespørgsel (servertid)   |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | Sorteringstilstand (efter tid eller ticket-ID) |
| `page_number`   | `int` (valgfri)                      | Sidenummer til paginering (standard 0)               |
| `items_per_page`| `int` (valgfri)                      | Elementer pr. side (standard 0 = alle)               |
| `deadline`      | `datetime` (valgfri)                 | Deadline for gRPC-kaldet (UTC-datetime)              |
| `cancellation_event` | `asyncio.Event` (valgfri)       | Event til at annullere operationen                   |

**Brug:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hent historik for de seneste 7 dage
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

## ⬆️ Output - `OrdersHistoryData`

| Felt            | Type                    | Python-type           | Beskrivelse                              |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | Samlet antal poster (alle sider)         |
| `pageNumber`    | `int32`                 | `int`                 | Aktuelt sidenummer                       |
| `itemsPerPage`  | `int32`                 | `int`                 | Elementer pr. side                       |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | Liste af historiske ordre-/handelsposter |
| `next_page_token` | `string`              | `str`                 | Markør til næste side (tom hvis sidste)  |

**Hver HistoryData indeholder:**

| Felt            | Type               | Beskrivelse                                          |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | Indeks i resultatsættet                              |
| `history_order` | `OrderHistoryData` | Ordredetaljer (hvis relevant)                        |
| `history_deal`  | `DealHistoryData`  | Handelsdetaljer (hvis relevant)                      |

**OrderHistoryData-felter:**

- `ticket` (uint64) - Ordrens ticket-nummer
- `setup_time` (Timestamp) - Ordrens opsætningstidspunkt
- `done_time` (Timestamp) - Ordrens udførelsestidspunkt
- `state` (BMT5_ENUM_ORDER_STATE) - Ordretilstand
- `price_current` (double) - Aktuel pris
- `price_open` (double) - Ordrens åbningspris
- `stop_limit` (double) - Stop-limit-pris
- `stop_loss` (double) - Stop loss-niveau
- `take_profit` (double) - Take profit-niveau
- `volume_current` (double) - Aktuel volumen
- `volume_initial` (double) - Oprindelig volumen
- `magic_number` (int64) - Expert Advisor-id
- `type` (BMT5_ENUM_ORDER_TYPE) - Ordretype
- `time_expiration` (Timestamp) - Ordrens udløbstidspunkt
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - Udfyldningstype
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - Ordrens levetid
- `position_id` (uint64) - Positions-ticket
- `symbol` (string) - Symbolnavn
- `external_id` (string) - Eksternt ID
- `comment` (string) - Ordrekommentar
- `account_login` (int64) - Konto-login
- `setup_time_utc` (Timestamp) - Ordrens opsætningstidspunkt (UTC)
- `done_time_utc` (Timestamp) - Ordrens udførelsestidspunkt (UTC)
- `time_expiration_utc` (Timestamp) - Ordrens udløbstidspunkt (UTC)

**DealHistoryData-felter:**

- `ticket` (uint64) - Handlens ticket-nummer
- `profit` (double) - Handlens profit
- `commission` (double) - Kommission
- `fee` (double) - Yderligere gebyr
- `price` (double) - Handelspris
- `stop_loss` (double) - Stop loss-niveau på handelstidspunktet
- `take_profit` (double) - Take profit-niveau på handelstidspunktet
- `swap` (double) - Swap
- `volume` (double) - Handelsvolumen
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - Entry-type
- `time` (Timestamp) - Handelstidspunkt
- `type` (BMT5_ENUM_DEAL_TYPE) - Handelstype
- `reason` (BMT5_ENUM_DEAL_REASON) - Årsag til handel
- `position_id` (uint64) - Positions-ID
- `comment` (string) - Handelskommentar
- `symbol` (string) - Symbolnavn
- `external_id` (string) - Eksternt ID
- `account_login` (int64) - Konto-login
- `time_utc` (Timestamp) - Handelstidspunkt (UTC)
- `order` (uint64) - Ordre-ticket, der genererede handlen
- `magic` (int64) - Expert Advisor-magic number

---

## 🧱 Relaterede enums (fra proto)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

Defineret i `mt5-term-api-account-helper.proto`.

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | Sorter efter åbningstid stigende |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | Sorter efter åbningstid faldende |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | Sorter efter lukketid stigende |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | Sorter efter lukketid faldende |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | Sorter efter ticket-ID stigende |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | Sorter efter ticket-ID faldende |

**Brug:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

Defineret i `mt5-term-api-account-helper.proto`. Bruges i `OrderHistoryData` til at angive ordretilstand.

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
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Ordre er ved at blive ændret (dens parametre ændres) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Ordre er ved at blive slettet (slettes fra handelssystemet) |

**Brug:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tjek ordretilstand i historik
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"Ordre {item.history_order.ticket} blev udfyldt")
```

### `BMT5_ENUM_ORDER_TYPE`

Defineret i `mt5-term-api-account-helper.proto`. Bruges i `OrderHistoryData` til at angive ordretype.

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Market Buy-ordre |
| `BMT5_ORDER_TYPE_SELL` | 1 | Market Sell-ordre |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit afventende ordre |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit afventende ordre |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop afventende ordre |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop afventende ordre |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit afventende ordre |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit afventende ordre |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Luk med modsat position |

**Brug:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtrer buy-ordrer
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"Buy-ordre: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

Defineret i `mt5-term-api-account-helper.proto`. Bruges i `OrderHistoryData` til at angive ordrens udfyldningstype.

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel |

**Brug:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tjek udfyldningstype
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"FOK-ordre: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

Defineret i `mt5-term-api-account-helper.proto`. Bruges i `OrderHistoryData` til at angive ordrens levetid.

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good till cancel |
| `BMT5_ORDER_TIME_DAY` | 1 | Good till current trade day |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good till specified date |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good till specified day |

**Brug:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tjek tidstype
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"GTC-ordre: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

Defineret i `mt5-term-api-account-helper.proto`. Bruges i `DealHistoryData` til at angive handlens entry-type.

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | Entry in |
| `BMT5_DEAL_ENTRY_OUT` | 1 | Entry out |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | Reverse |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | Close by |

**Brug:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tjek handlens entry-type
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"Entry in-handel: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

Defineret i `mt5-term-api-account-helper.proto`. Bruges i `DealHistoryData` til at angive handelstype.

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | Buy |
| `BMT5_DEAL_TYPE_SELL` | 1 | Sell |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | Balance |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | Credit |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | Yderligere gebyr |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | Korrektion |
| `BMT5_DEAL_TYPE_BONUS` | 6 | Bonus |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | Yderligere kommission |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | Daglig kommission |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | Månedlig kommission |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | Daglig agentkommission |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | Månedlig agentkommission |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | Rentesats |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | Annulleret buy-handel |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | Annulleret sell-handel |
| `BMT5_DEAL_DIVIDEND` | 15 | Udbytte |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | Franked udbytte |
| `BMT5_DEAL_TAX` | 17 | Skat |

**Brug:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtrer buy/sell-handler
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"Buy-handel: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"Saldooperation: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

Defineret i `mt5-term-api-account-helper.proto`. Bruges i `DealHistoryData` til at angive årsagen til handlen.

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | Handel placeret manuelt |
| `BMT5_DEAL_REASON_MOBILE` | 1 | Handel placeret fra mobil |
| `BMT5_DEAL_REASON_WEB` | 2 | Handel placeret fra web |
| `BMT5_DEAL_REASON_EXPERT` | 3 | Handel placeret af expert |
| `BMT5_DEAL_REASON_SL` | 4 | Handel placeret på grund af Stop Loss |
| `BMT5_DEAL_REASON_TP` | 5 | Handel placeret på grund af Take Profit |
| `BMT5_DEAL_REASON_SO` | 6 | Handel placeret på grund af Stop Out |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | Handel på grund af rollover |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | Handel på grund af variation margin |
| `BMT5_DEAL_REASON_SPLIT` | 9 | Handel på grund af split |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | Handel på grund af corporate action |

**Brug:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Tjek årsag til handel
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Stop Loss-handel: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"EA-handel: {item.history_deal.ticket}")
```

---

## 🧩 Noter og tips

* **Servertid:** Parametrene `from_dt` og `to_dt` bruger servertid, ikke UTC.
* **Paginering:** Brug `page_number` og `items_per_page` til store datasæt. Sæt `items_per_page=0` for at hente alle resultater.
* **Samlet antal:** Feltet `arrayTotal` viser det samlede antal poster på tværs af alle sider.
* **Automatisk genopkobling:** Indbygget beskyttelse mod forbigående gRPC-fejl.
* **Forbindelse påkrævet:** Kald `connect_by_host_port()` eller `connect_by_server_name()` først.
* **Trådsikkerhed:** Sikker at kalde samtidigt fra flere asyncio-opgaver.
* **UUID-håndtering:** Terminalinstansens UUID genereres automatisk af serveren, hvis den ikke angives.
  For eksplicit kontrol (f.eks. i streaming-scenarier) kan du sende `id_=uuid4()` til konstruktøren.
  
---

## 🔗 Brugseksempler

### 1) Hent historik for de seneste 7 dage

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
        # Seneste 7 dage
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"Poster i alt: {data.arrayTotal}")
        print(f"Returneret: {len(data.history_data)} poster")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Handel #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Hent historik med paginering

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Hent alle historikposter ved hjælp af paginering"""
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

        # Tjek, om vi har fået alle poster
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] Samlet antal hentede poster: {len(all_records)}")
    return all_records

# Brug:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) Beregn samlet profit for en periode

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Beregn samlet profit for en tidsperiode"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # Hent alle
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"Samlet profit ({from_dt.date()} til {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# Brug:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) Hent dagens handelshistorik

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
    print(f"Poster i alt: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# Brug:
await get_today_history(account)
```

### 5) Eksporter historik til CSV

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """Eksporter ordrehistorik til CSV-fil"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Time', 'Symbol', 'Type', 'Volume',
            'Price', 'Profit', 'Commission', 'Swap'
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

    print(f"[OK] Eksporterede {data.arrayTotal} poster til {filename}")

# Brug:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) Hent vindende vs. tabende handler

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analyser vindende vs. tabende handler"""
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

    print(f"\nHandelsstatistik:")
    print(f"  Handler i alt: {total_trades}")
    print(f"  Gevinster: {wins} ({win_rate:.1f}%)")
    print(f"  Tab: {losses}")
    print(f"  Gevinstprofit: ${total_win_profit:.2f}")
    print(f"  Tabsprofit: ${total_loss_profit:.2f}")
    print(f"  Nettoprofit: ${result['net_profit']:+.2f}")

    return result

# Brug:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## Almindelige mønstre

### Hent historik for et bestemt symbol

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Filtrer historik efter symbol"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### Beregn daglig profit

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Beregn profit pr. dag"""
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

* [positions_history](./positions_history.md) - Hent historiske lukkede positioner
* [opened_orders](./opened_orders.md) - Hent aktuelt åbne ordrer
* [positions_total](./positions_total.md) - Hent antal åbne positioner

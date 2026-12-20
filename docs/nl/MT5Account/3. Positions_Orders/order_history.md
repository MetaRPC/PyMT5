# Historische orders ophalen

> **Verzoek:** historische ordergegevens binnen een opgegeven tijdsbereik, met ondersteuning voor paginering.

**API-informatie:**

* **Low-level API:** `MT5Account.order_history(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.AccountHelper`
* **Proto-definitie:** `OrderHistory` (gedefinieerd in `mt5-term-api-account-helper.proto`)
* **Enums in deze methode:** 8 enums met in totaal 66 constanten (1 invoer, 7 uitvoer)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Methode:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **Low-level client (gegenereerd):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 Alleen het essentiële

* **Wat het is.** Vraag historische orders en deals binnen een tijdsbereik op, met sortering en paginering.
* **Waarom je het nodig hebt.** Handelshistorie analyseren, statistieken berekenen, orders auditen.
* **Wanneer te gebruiken.** Gebruik dit voor orderhistorie. Gebruik `positions_history()` voor gesloten posities.

---

## 🎯 Doel

Gebruik het om historische handelsgegevens op te halen:

* Eerdere orders en deals binnen een datumbereik ophalen
* Handelsprestaties analyseren
* Winst-/verliesstatistieken berekenen
* Handelsactiviteit auditen
* Handelshistorie exporteren
* Ondersteuning voor paginering bij grote datasets

---

## 📚 Tutorial

Voor een gedetailleerde regel-voor-regel uitleg met voorbeelden, zie:
**-> [order_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## Methodehandtekening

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

**Verzoekbericht:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**Antwoordbericht:**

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

## 🔽 Invoer

| Parameter       | Type                                 | Beschrijving                                         |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (verplicht)               | Starttijd voor de historie-query (servertijd)        |
| `to_dt`         | `datetime` (verplicht)               | Eindtijd voor de historie-query (servertijd)         |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | Sorteermodus (op tijd of ticket-ID)          |
| `page_number`   | `int` (optioneel)                    | Paginanummer voor paginering (standaard 0)           |
| `items_per_page`| `int` (optioneel)                    | Items per pagina (standaard 0 = alle)                |
| `deadline`      | `datetime` (optioneel)               | Deadline voor de gRPC-aanroep (UTC-datetime)         |
| `cancellation_event` | `asyncio.Event` (optioneel)     | Event om de operatie te annuleren                    |

**Gebruik:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# De historie van de afgelopen 7 dagen ophalen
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

## ⬆️ Uitvoer - `OrdersHistoryData`

| Veld            | Type                    | Python-type           | Beschrijving                             |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | Totaal aantal records (alle pagina's)    |
| `pageNumber`    | `int32`                 | `int`                 | Huidig paginanummer                      |
| `itemsPerPage`  | `int32`                 | `int`                 | Items per pagina                         |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | Lijst met historische order-/dealrecords |
| `next_page_token` | `string`              | `str`                 | Cursor voor de volgende pagina (leeg bij laatste) |

**Elke HistoryData bevat:**

| Veld            | Type               | Beschrijving                                         |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | Index in de resultaatset                             |
| `history_order` | `OrderHistoryData` | Orderdetails (indien van toepassing)                 |
| `history_deal`  | `DealHistoryData`  | Dealdetails (indien van toepassing)                  |

**OrderHistoryData-velden:**

- `ticket` (uint64) - Ticketnummer van de order
- `setup_time` (Timestamp) - Setup-tijd van de order
- `done_time` (Timestamp) - Uitvoeringstijd van de order
- `state` (BMT5_ENUM_ORDER_STATE) - Orderstatus
- `price_current` (double) - Huidige prijs
- `price_open` (double) - Openingsprijs van de order
- `stop_limit` (double) - Stop limit-prijs
- `stop_loss` (double) - Stop loss-niveau
- `take_profit` (double) - Take profit-niveau
- `volume_current` (double) - Huidig volume
- `volume_initial` (double) - Initieel volume
- `magic_number` (int64) - Expert Advisor-ID
- `type` (BMT5_ENUM_ORDER_TYPE) - Ordertype
- `time_expiration` (Timestamp) - Vervaltijd van de order
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - Fill-type
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - Levensduur van de order
- `position_id` (uint64) - Ticket van de positie
- `symbol` (string) - Symboolnaam
- `external_id` (string) - Externe ID
- `comment` (string) - Commentaar bij de order
- `account_login` (int64) - Accountlogin
- `setup_time_utc` (Timestamp) - Setup-tijd van de order (UTC)
- `done_time_utc` (Timestamp) - Uitvoeringstijd van de order (UTC)
- `time_expiration_utc` (Timestamp) - Vervaltijd van de order (UTC)

**DealHistoryData-velden:**

- `ticket` (uint64) - Ticketnummer van de deal
- `profit` (double) - Winst van de deal
- `commission` (double) - Commissie
- `fee` (double) - Aanvullende kosten
- `price` (double) - Prijs van de deal
- `stop_loss` (double) - Stop loss-niveau op het moment van de deal
- `take_profit` (double) - Take profit-niveau op het moment van de deal
- `swap` (double) - Swap
- `volume` (double) - Volume van de deal
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - Entry-type
- `time` (Timestamp) - Tijd van de deal
- `type` (BMT5_ENUM_DEAL_TYPE) - Dealtype
- `reason` (BMT5_ENUM_DEAL_REASON) - Reden van de deal
- `position_id` (uint64) - Positie-ID
- `comment` (string) - Commentaar bij de deal
- `symbol` (string) - Symboolnaam
- `external_id` (string) - Externe ID
- `account_login` (int64) - Accountlogin
- `time_utc` (Timestamp) - Tijd van de deal (UTC)
- `order` (uint64) - Order-ticket dat de deal heeft gegenereerd
- `magic` (int64) - Magic number van de Expert Advisor

---

## 🧱 Gerelateerde enums (uit proto)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

Gedefinieerd in `mt5-term-api-account-helper.proto`.

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | Sorteren op openingstijd, oplopend |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | Sorteren op openingstijd, aflopend |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | Sorteren op sluitingstijd, oplopend |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | Sorteren op sluitingstijd, aflopend |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | Sorteren op ticket-ID, oplopend |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | Sorteren op ticket-ID, aflopend |

**Gebruik:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

Gedefinieerd in `mt5-term-api-account-helper.proto`. Wordt in `OrderHistoryData` gebruikt om de orderstatus aan te geven.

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

# De orderstatus in de historie controleren
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"Order {item.history_order.ticket} is uitgevoerd")
```

### `BMT5_ENUM_ORDER_TYPE`

Gedefinieerd in `mt5-term-api-account-helper.proto`. Wordt in `OrderHistoryData` gebruikt om het ordertype aan te geven.

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Market Buy-order |
| `BMT5_ORDER_TYPE_SELL` | 1 | Market Sell-order |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit pending order |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit pending order |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop pending order |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop pending order |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit pending order |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit pending order |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Sluiten met een tegenovergestelde positie |

**Gebruik:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Buy-orders filteren
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"Buy-order: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

Gedefinieerd in `mt5-term-api-account-helper.proto`. Wordt in `OrderHistoryData` gebruikt om het fill-type van de order aan te geven.

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel |

**Gebruik:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Het fill-type controleren
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"FOK-order: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

Gedefinieerd in `mt5-term-api-account-helper.proto`. Wordt in `OrderHistoryData` gebruikt om de levensduur van de order aan te geven.

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good till cancel |
| `BMT5_ORDER_TIME_DAY` | 1 | Good till current trade day |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good till specified date |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good till specified day |

**Gebruik:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Het tijdstype controleren
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"GTC-order: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

Gedefinieerd in `mt5-term-api-account-helper.proto`. Wordt in `DealHistoryData` gebruikt om het entry-type van de deal aan te geven.

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | Instap |
| `BMT5_DEAL_ENTRY_OUT` | 1 | Uitstap |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | Positie omkeren |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | Close by |

**Gebruik:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Het entry-type van de deal controleren
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"Instap-deal: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

Gedefinieerd in `mt5-term-api-account-helper.proto`. Wordt in `DealHistoryData` gebruikt om het dealtype aan te geven.

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | Buy |
| `BMT5_DEAL_TYPE_SELL` | 1 | Sell |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | Saldo |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | Krediet |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | Aanvullende kosten |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | Correctie |
| `BMT5_DEAL_TYPE_BONUS` | 6 | Bonus |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | Aanvullende commissie |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | Dagelijkse commissie |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | Maandelijkse commissie |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | Dagelijkse agentcommissie |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | Maandelijkse agentcommissie |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | Rente |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | Geannuleerde buy-deal |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | Geannuleerde sell-deal |
| `BMT5_DEAL_DIVIDEND` | 15 | Dividend |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | Dividend met fiscaal krediet |
| `BMT5_DEAL_TAX` | 17 | Belasting |

**Gebruik:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Buy-/sell-deals filteren
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"Buy-deal: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"Saldo-operatie: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

Gedefinieerd in `mt5-term-api-account-helper.proto`. Wordt in `DealHistoryData` gebruikt om de reden van de deal aan te geven.

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | Deal handmatig geplaatst |
| `BMT5_DEAL_REASON_MOBILE` | 1 | Deal geplaatst vanaf mobiel |
| `BMT5_DEAL_REASON_WEB` | 2 | Deal geplaatst vanaf het web |
| `BMT5_DEAL_REASON_EXPERT` | 3 | Deal geplaatst door een expert |
| `BMT5_DEAL_REASON_SL` | 4 | Deal geplaatst vanwege Stop Loss |
| `BMT5_DEAL_REASON_TP` | 5 | Deal geplaatst vanwege Take Profit |
| `BMT5_DEAL_REASON_SO` | 6 | Deal geplaatst vanwege Stop Out |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | Deal vanwege rollover |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | Deal vanwege variation margin |
| `BMT5_DEAL_REASON_SPLIT` | 9 | Deal vanwege split |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | Deal vanwege corporate action |

**Gebruik:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# De reden van de deal controleren
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Stop Loss-deal: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"EA-deal: {item.history_deal.ticket}")
```

---

## 🧩 Opmerkingen & tips

* **Servertijd:** de parameters `from_dt` en `to_dt` gebruiken servertijd, niet UTC.
* **Paginering:** gebruik `page_number` en `items_per_page` voor grote datasets. Stel `items_per_page=0` in om alle resultaten op te halen.
* **Totaal aantal:** het veld `arrayTotal` toont het totale aantal records over alle pagina's.
* **Automatische herverbinding:** ingebouwde bescherming tegen tijdelijke gRPC-fouten.
* **Verbinding vereist:** roep eerst `connect_by_host_port()` of `connect_by_server_name()` aan.
* **Thread-veiligheid:** veilig om gelijktijdig aan te roepen vanuit meerdere asyncio-taken.
* **UUID-afhandeling:** de UUID van de terminalinstantie wordt automatisch door de server gegenereerd als die niet wordt opgegeven. 
  Voor expliciete controle (bijv. in streaming-scenario's) geef je `id_=uuid4()` door aan de constructor.
  
---

## 🔗 Gebruiksvoorbeelden

### 1) De historie van de afgelopen 7 dagen ophalen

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
        # Afgelopen 7 dagen
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"Totaal aantal records: {data.arrayTotal}")
        print(f"Teruggegeven: {len(data.history_data)} records")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Deal #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Historie ophalen met paginering

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Alle historierecords ophalen met paginering"""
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

        print(f"[OK] Pagina {page + 1}: {len(data.history_data)} records")

        all_records.extend(data.history_data)

        # Controleren of alle records zijn opgehaald
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] Totaal aantal opgehaalde records: {len(all_records)}")
    return all_records

# Gebruik:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) De totale winst over een periode berekenen

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """De totale winst over een tijdsperiode berekenen"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # Alles ophalen
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"Totale winst ({from_dt.date()} tot {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# Gebruik:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) De handelshistorie van vandaag ophalen

```python
async def get_today_history(account: MT5Account):
    """Alle trades van vandaag ophalen"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nHandelsactiviteit van vandaag:")
    print(f"Totaal aantal records: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# Gebruik:
await get_today_history(account)
```

### 5) Historie exporteren naar CSV

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """De orderhistorie exporteren naar een CSV-bestand"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Tijd', 'Symbool', 'Type', 'Volume',
            'Prijs', 'Winst', 'Commissie', 'Swap'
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

    print(f"[OK] {data.arrayTotal} records geëxporteerd naar {filename}")

# Gebruik:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) Winnende versus verliezende trades ophalen

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Winnende versus verliezende trades analyseren"""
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

    print(f"\nHandelsstatistieken:")
    print(f"  Totaal aantal trades: {total_trades}")
    print(f"  Winnend: {wins} ({win_rate:.1f}%)")
    print(f"  Verliezend: {losses}")
    print(f"  Winst van winnende trades: ${total_win_profit:.2f}")
    print(f"  Verlies van verliezende trades: ${total_loss_profit:.2f}")
    print(f"  Nettowinst: ${result['net_profit']:+.2f}")

    return result

# Gebruik:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## Veelvoorkomende patronen

### Historie van een specifiek symbool ophalen

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """De historie filteren op symbool"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### Dagelijkse winst berekenen

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """De winst per dag berekenen"""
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

## 📚 Zie ook

* [positions_history](./positions_history.md) - Historische gesloten posities ophalen
* [opened_orders](./opened_orders.md) - Momenteel open orders ophalen
* [positions_total](./positions_total.md) - Het aantal open posities ophalen

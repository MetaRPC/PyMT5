# Hämta orderhistorik

> **Begäran:** historiska orderdata inom ett angivet tidsintervall med stöd för paginering.

**API-information:**

* **Lågnivå-API:** `MT5Account.order_history(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.AccountHelper`
* **Proto-definition:** `OrderHistory` (definierad i `mt5-term-api-account-helper.proto`)
* **Enums i den här metoden:** 8 enums med totalt 66 konstanter (1 indata, 7 utdata)

### RPC

* **Tjänst:** `mt5_term_api.AccountHelper`
* **Metod:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **Lågnivåklient (genererad):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 Bara det väsentliga

* **Vad det är.** Hämta historiska order och affärer inom ett tidsintervall med sortering och paginering.
* **Varför du behöver det.** Analysera trading-historik, beräkna statistik, granska order.
* **När du ska använda det.** Använd detta för orderhistorik. Använd `positions_history()` för stängda positioner.

---

## 🎯 Syfte

Använd det för att hämta historiska trading-data:

* Hämta tidigare order och affärer inom ett datumintervall
* Analysera trading-prestanda
* Beräkna statistik för vinst/förlust
* Granska trading-aktivitet
* Exportera trading-historik
* Stöd för paginering av stora datamängder

---

## 📚 Handledning

För en detaljerad rad-för-rad-förklaring med exempel, se:
**-> [order_history - Hur det fungerar](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## Metodsignatur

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

**Begäranmeddelande:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**Svarsmeddelande:**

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

## 🔽 Indata

| Parameter       | Typ                                  | Beskrivning                                          |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (obligatorisk)            | Starttid för historikfrågan (servertid)              |
| `to_dt`         | `datetime` (obligatorisk)            | Sluttid för historikfrågan (servertid)               |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | Sorteringsläge (efter tid eller ticket-ID)     |
| `page_number`   | `int` (valfri)                       | Sidnummer för paginering (standard 0)                |
| `items_per_page`| `int` (valfri)                       | Element per sida (standard 0 = alla)                 |
| `deadline`      | `datetime` (valfri)                  | Tidsgräns för gRPC-anropet (UTC-datetime)            |
| `cancellation_event` | `asyncio.Event` (valfri)        | Händelse för att avbryta operationen                 |

**Användning:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hämta historik för de senaste 7 dagarna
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

| Fält            | Typ                     | Python-typ            | Beskrivning                              |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | Totalt antal poster (alla sidor)         |
| `pageNumber`    | `int32`                 | `int`                 | Aktuellt sidnummer                       |
| `itemsPerPage`  | `int32`                 | `int`                 | Element per sida                         |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | Lista med historiska order-/affärsposter |
| `next_page_token` | `string`              | `str`                 | Cursor för nästa sida (tom om sista)     |

**Varje HistoryData innehåller:**

| Fält            | Typ                | Beskrivning                                          |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | Index i resultatuppsättningen                        |
| `history_order` | `OrderHistoryData` | Orderdetaljer (om tillämpligt)                       |
| `history_deal`  | `DealHistoryData`  | Affärsdetaljer (om tillämpligt)                      |

**Fält i OrderHistoryData:**

- `ticket` (uint64) - Ordens ticket-nummer
- `setup_time` (Timestamp) - Tidpunkt då ordern skapades
- `done_time` (Timestamp) - Tidpunkt då ordern utfördes
- `state` (BMT5_ENUM_ORDER_STATE) - Orderns status
- `price_current` (double) - Aktuellt pris
- `price_open` (double) - Orderns öppningspris
- `stop_limit` (double) - Stop Limit-pris
- `stop_loss` (double) - Stop Loss-nivå
- `take_profit` (double) - Take Profit-nivå
- `volume_current` (double) - Aktuell volym
- `volume_initial` (double) - Initial volym
- `magic_number` (int64) - Expert Advisor-ID
- `type` (BMT5_ENUM_ORDER_TYPE) - Ordertyp
- `time_expiration` (Timestamp) - Orderns utgångstid
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - Fyllnadstyp
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - Orderns livslängd
- `position_id` (uint64) - Position-ticket
- `symbol` (string) - Symbolnamn
- `external_id` (string) - Externt ID
- `comment` (string) - Orderkommentar
- `account_login` (int64) - Kontoinloggning
- `setup_time_utc` (Timestamp) - Tidpunkt då ordern skapades (UTC)
- `done_time_utc` (Timestamp) - Tidpunkt då ordern utfördes (UTC)
- `time_expiration_utc` (Timestamp) - Orderns utgångstid (UTC)

**Fält i DealHistoryData:**

- `ticket` (uint64) - Affärens ticket-nummer
- `profit` (double) - Affärens vinst
- `commission` (double) - Kommission
- `fee` (double) - Ytterligare avgift
- `price` (double) - Affärens pris
- `stop_loss` (double) - Stop Loss-nivå vid affärstillfället
- `take_profit` (double) - Take Profit-nivå vid affärstillfället
- `swap` (double) - Swap
- `volume` (double) - Affärens volym
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - Entry-typ
- `time` (Timestamp) - Affärens tid
- `type` (BMT5_ENUM_DEAL_TYPE) - Affärstyp
- `reason` (BMT5_ENUM_DEAL_REASON) - Affärsorsak
- `position_id` (uint64) - Position-ID
- `comment` (string) - Affärskommentar
- `symbol` (string) - Symbolnamn
- `external_id` (string) - Externt ID
- `account_login` (int64) - Kontoinloggning
- `time_utc` (Timestamp) - Affärens tid (UTC)
- `order` (uint64) - Order-ticket som genererade affären
- `magic` (int64) - Expert Advisor magic number

---

## 🧱 Relaterade enums (från proto)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

Definierad i `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | Sortera efter öppningstid stigande |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | Sortera efter öppningstid fallande |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | Sortera efter stängningstid stigande |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | Sortera efter stängningstid fallande |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | Sortera efter ticket-ID stigande |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | Sortera efter ticket-ID fallande |

**Användning:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

Definierad i `mt5-term-api-account-helper.proto`. Används i `OrderHistoryData` för att ange orderstatus.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Order kontrollerad, men ännu inte accepterad av broker |
| `BMT5_ORDER_STATE_PLACED` | 1 | Order accepterad |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Order avbruten av klient |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Order delvis utförd |
| `BMT5_ORDER_STATE_FILLED` | 4 | Order fullständigt utförd |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Order avvisad |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Order utgången |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | Order registreras (läggs in i trading-systemet) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Order modifieras (ändrar dess parametrar) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Order tas bort (raderas från trading-systemet) |

**Användning:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kontrollera orderstatus i historiken
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"Order {item.history_order.ticket} utfördes")
```

### `BMT5_ENUM_ORDER_TYPE`

Definierad i `mt5-term-api-account-helper.proto`. Används i `OrderHistoryData` för att ange ordertyp.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Market Buy-order |
| `BMT5_ORDER_TYPE_SELL` | 1 | Market Sell-order |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Väntande Buy Limit-order |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Väntande Sell Limit-order |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Väntande Buy Stop-order |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Väntande Sell Stop-order |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Väntande Buy Stop Limit-order |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Väntande Sell Stop Limit-order |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Stängning med motsatt position |

**Användning:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtrera köporder
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"Köporder: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

Definierad i `mt5-term-api-account-helper.proto`. Används i `OrderHistoryData` för att ange orderns fyllnadstyp.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel |

**Användning:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kontrollera fyllnadstyp
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"FOK-order: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

Definierad i `mt5-term-api-account-helper.proto`. Används i `OrderHistoryData` för att ange orderns livslängd.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good till cancel |
| `BMT5_ORDER_TIME_DAY` | 1 | Good till current trade day |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good till specified date |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good till specified day |

**Användning:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kontrollera tidstyp
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"GTC-order: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

Definierad i `mt5-term-api-account-helper.proto`. Används i `DealHistoryData` för att ange affärens entry-typ.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | Inträde (öppning) |
| `BMT5_DEAL_ENTRY_OUT` | 1 | Utträde (stängning) |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | Positionsvändning |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | Stängning med motsatt position |

**Användning:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kontrollera affärens entry-typ
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"Inträdesaffär: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

Definierad i `mt5-term-api-account-helper.proto`. Används i `DealHistoryData` för att ange affärstyp.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | Köp |
| `BMT5_DEAL_TYPE_SELL` | 1 | Sälj |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | Saldo |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | Kredit |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | Ytterligare avgift |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | Korrigering |
| `BMT5_DEAL_TYPE_BONUS` | 6 | Bonus |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | Ytterligare kommission |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | Daglig kommission |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | Månatlig kommission |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | Daglig agentkommission |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | Månatlig agentkommission |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | Räntesats |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | Avbruten köpaffär |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | Avbruten säljaffär |
| `BMT5_DEAL_DIVIDEND` | 15 | Utdelning |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | Utdelning med skattegottgörelse |
| `BMT5_DEAL_TAX` | 17 | Skatt |

**Användning:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtrera köp-/säljaffärer
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"Köpaffär: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"Saldooperation: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

Definierad i `mt5-term-api-account-helper.proto`. Används i `DealHistoryData` för att ange affärsorsak.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | Affär utförd manuellt |
| `BMT5_DEAL_REASON_MOBILE` | 1 | Affär utförd från mobil |
| `BMT5_DEAL_REASON_WEB` | 2 | Affär utförd från webben |
| `BMT5_DEAL_REASON_EXPERT` | 3 | Affär utförd av expert |
| `BMT5_DEAL_REASON_SL` | 4 | Affär utförd på grund av Stop Loss |
| `BMT5_DEAL_REASON_TP` | 5 | Affär utförd på grund av Take Profit |
| `BMT5_DEAL_REASON_SO` | 6 | Affär utförd på grund av Stop Out |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | Affär på grund av rollover |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | Affär på grund av variationsmarginal |
| `BMT5_DEAL_REASON_SPLIT` | 9 | Affär på grund av split |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | Affär på grund av bolagshändelse |

**Användning:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kontrollera affärsorsak
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Stop Loss-affär: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"EA-affär: {item.history_deal.ticket}")
```

---

## 🧩 Anteckningar och tips

* **Servertid:** Parametrarna `from_dt` och `to_dt` använder servertid, inte UTC.
* **Paginering:** Använd `page_number` och `items_per_page` för stora datamängder. Sätt `items_per_page=0` för att hämta alla resultat.
* **Totalt antal:** Fältet `arrayTotal` visar det totala antalet poster över alla sidor.
* **Automatisk återanslutning:** Inbyggt skydd mot tillfälliga gRPC-fel.
* **Anslutning krävs:** Anropa `connect_by_host_port()` eller `connect_by_server_name()` först.
* **Trådsäkerhet:** Säker att anropa samtidigt från flera asyncio-tasks.
* **UUID-hantering:** Terminalinstansens UUID genereras automatiskt av servern om det inte anges. 
  För explicit kontroll (t.ex. i streaming-scenarier), skicka `id_=uuid4()` till konstruktorn.
  
---

## 🔗 Användningsexempel

### 1) Hämta historik för de senaste 7 dagarna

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
        # Senaste 7 dagarna
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"Totalt antal poster: {data.arrayTotal}")
        print(f"Returnerade: {len(data.history_data)} poster")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Affär #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Hämta historik med paginering

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Hämta alla historikposter med paginering"""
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

        print(f"[OK] Sida {page + 1}: {len(data.history_data)} poster")

        all_records.extend(data.history_data)

        # Kontrollera om vi fick alla poster
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] Totalt antal hämtade poster: {len(all_records)}")
    return all_records

# Användning:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) Beräkna total vinst för en period

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Beräkna total vinst för en tidsperiod"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # Hämta alla
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"Total vinst ({from_dt.date()} till {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# Användning:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) Hämta dagens trading-historik

```python
async def get_today_history(account: MT5Account):
    """Hämta alla affärer från idag"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nDagens trading-aktivitet:")
    print(f"Totalt antal poster: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# Användning:
await get_today_history(account)
```

### 5) Exportera historik till CSV

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """Exportera orderhistorik till en CSV-fil"""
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

    print(f"[OK] Exporterade {data.arrayTotal} poster till {filename}")

# Användning:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) Hämta vinnande kontra förlorande affärer

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analysera vinnande kontra förlorande affärer"""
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

    print(f"\nTrading-statistik:")
    print(f"  Totalt antal affärer: {total_trades}")
    print(f"  Vinster: {wins} ({win_rate:.1f}%)")
    print(f"  Förluster: {losses}")
    print(f"  Vinst från vinnare: ${total_win_profit:.2f}")
    print(f"  Förlust från förlorare: ${total_loss_profit:.2f}")
    print(f"  Nettovinst: ${result['net_profit']:+.2f}")

    return result

# Användning:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## Vanliga mönster

### Hämta historik för en specifik symbol

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Filtrera historiken efter symbol"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### Beräkna daglig vinst

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Beräkna vinst per dag"""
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

## 📚 Se även

* [positions_history](./positions_history.md) - Hämta historiska stängda positioner
* [opened_orders](./opened_orders.md) - Hämta för närvarande öppna order
* [positions_total](./positions_total.md) - Hämta antal öppna positioner

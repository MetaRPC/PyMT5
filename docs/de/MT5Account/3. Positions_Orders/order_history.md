# Historische Orders abrufen

> **Anfrage:** historische Orderdaten innerhalb eines angegebenen Zeitbereichs mit Paginierungsunterstützung.

**API-Informationen:**

* **Low-Level-API:** `MT5Account.order_history(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Dienst:** `mt5_term_api.AccountHelper`
* **Proto-Definition:** `OrderHistory` (definiert in `mt5-term-api-account-helper.proto`)
* **Enums in dieser Methode:** 8 Enums mit insgesamt 66 Konstanten (1 Eingabe, 7 Ausgabe)

### RPC

* **Dienst:** `mt5_term_api.AccountHelper`
* **Methode:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **Low-Level-Client (generiert):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 Nur das Wesentliche

* **Was es ist.** Historische Orders und Deals in einem Zeitbereich mit Sortierung und Paginierung abrufen.
* **Warum man es braucht.** Handelshistorie analysieren, Statistiken berechnen, Orders prüfen.
* **Wann man es verwendet.** Verwenden Sie dies für die Orderhistorie. Für geschlossene Positionen verwenden Sie `positions_history()`.

---

## 🎯 Zweck

Verwenden Sie es, um historische Handelsdaten abzurufen:

* Vergangene Orders und Deals in einem Datumsbereich abrufen
* Handelsleistung analysieren
* Gewinn-/Verluststatistiken berechnen
* Handelsaktivität prüfen
* Handelshistorie exportieren
* Paginierungsunterstützung für große Datenmengen

---

## 📚 Anleitung

Eine ausführliche Zeile-für-Zeile-Erklärung mit Beispielen finden Sie hier:
**-> [order_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## Methodensignatur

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

**Anfragenachricht:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**Antwortnachricht:**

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

## 🔽 Eingabe

| Parameter       | Typ                                  | Beschreibung                                         |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (erforderlich)            | Startzeit der Historienabfrage (Serverzeit)          |
| `to_dt`         | `datetime` (erforderlich)            | Endzeit der Historienabfrage (Serverzeit)            |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | Sortiermodus (nach Zeit oder Ticket-ID)        |
| `page_number`   | `int` (optional)                     | Seitennummer für die Paginierung (Standard 0)        |
| `items_per_page`| `int` (optional)                     | Elemente pro Seite (Standard 0 = alle)               |
| `deadline`      | `datetime` (optional)                | Deadline für den gRPC-Aufruf (UTC-datetime)          |
| `cancellation_event` | `asyncio.Event` (optional)      | Ereignis zum Abbrechen der Operation                 |

**Verwendung:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Historie der letzten 7 Tage abrufen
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

## ⬆️ Ausgabe - `OrdersHistoryData`

| Feld            | Typ                     | Python-Typ            | Beschreibung                             |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | Gesamtanzahl der Datensätze (alle Seiten)|
| `pageNumber`    | `int32`                 | `int`                 | Aktuelle Seitennummer                    |
| `itemsPerPage`  | `int32`                 | `int`                 | Elemente pro Seite                       |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | Liste historischer Order-/Deal-Datensätze|
| `next_page_token` | `string`              | `str`                 | Cursor für die nächste Seite (leer, wenn letzte) |

**Jedes HistoryData enthält:**

| Feld            | Typ                | Beschreibung                                         |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | Index im Ergebnissatz                                |
| `history_order` | `OrderHistoryData` | Orderdaten (falls zutreffend)                        |
| `history_deal`  | `DealHistoryData`  | Deal-Daten (falls zutreffend)                        |

**OrderHistoryData-Felder:**

- `ticket` (uint64) - Ticketnummer der Order
- `setup_time` (Timestamp) - Zeitpunkt der Orderplatzierung
- `done_time` (Timestamp) - Zeitpunkt der Orderausführung
- `state` (BMT5_ENUM_ORDER_STATE) - Orderstatus
- `price_current` (double) - Aktueller Kurs
- `price_open` (double) - Eröffnungskurs der Order
- `stop_limit` (double) - Stop-Limit-Kurs
- `stop_loss` (double) - Stop-Loss-Niveau
- `take_profit` (double) - Take-Profit-Niveau
- `volume_current` (double) - Aktuelles Volumen
- `volume_initial` (double) - Anfangsvolumen
- `magic_number` (int64) - ID des Expert Advisors
- `type` (BMT5_ENUM_ORDER_TYPE) - Ordertyp
- `time_expiration` (Timestamp) - Verfallszeit der Order
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - Ausführungstyp
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - Lebensdauer der Order
- `position_id` (uint64) - Positions-Ticket
- `symbol` (string) - Symbolname
- `external_id` (string) - Externe ID
- `comment` (string) - Order-Kommentar
- `account_login` (int64) - Konto-Login
- `setup_time_utc` (Timestamp) - Zeitpunkt der Orderplatzierung (UTC)
- `done_time_utc` (Timestamp) - Zeitpunkt der Orderausführung (UTC)
- `time_expiration_utc` (Timestamp) - Verfallszeit der Order (UTC)

**DealHistoryData-Felder:**

- `ticket` (uint64) - Ticketnummer des Deals
- `profit` (double) - Gewinn des Deals
- `commission` (double) - Kommission
- `fee` (double) - Zusätzliche Gebühr
- `price` (double) - Deal-Kurs
- `stop_loss` (double) - Stop-Loss-Niveau zum Zeitpunkt des Deals
- `take_profit` (double) - Take-Profit-Niveau zum Zeitpunkt des Deals
- `swap` (double) - Swap
- `volume` (double) - Deal-Volumen
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - Eintrittstyp
- `time` (Timestamp) - Deal-Zeitpunkt
- `type` (BMT5_ENUM_DEAL_TYPE) - Deal-Typ
- `reason` (BMT5_ENUM_DEAL_REASON) - Deal-Grund
- `position_id` (uint64) - Positions-ID
- `comment` (string) - Deal-Kommentar
- `symbol` (string) - Symbolname
- `external_id` (string) - Externe ID
- `account_login` (int64) - Konto-Login
- `time_utc` (Timestamp) - Deal-Zeitpunkt (UTC)
- `order` (uint64) - Ticket der Order, die den Deal erzeugt hat
- `magic` (int64) - Magic-Nummer des Expert Advisors

---

## 🧱 Zugehörige Enums (aus proto)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

Definiert in `mt5-term-api-account-helper.proto`.

| Constant | Value | Beschreibung |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | Sortierung nach Eröffnungszeit aufsteigend |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | Sortierung nach Eröffnungszeit absteigend |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | Sortierung nach Schließzeit aufsteigend |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | Sortierung nach Schließzeit absteigend |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | Sortierung nach Ticket-ID aufsteigend |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | Sortierung nach Ticket-ID absteigend |

**Verwendung:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

Definiert in `mt5-term-api-account-helper.proto`. Wird in `OrderHistoryData` verwendet, um den Orderstatus anzugeben.

| Constant | Value | Beschreibung |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Order geprüft, aber noch nicht vom Broker angenommen |
| `BMT5_ORDER_STATE_PLACED` | 1 | Order angenommen |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Order vom Client storniert |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Order teilweise ausgeführt |
| `BMT5_ORDER_STATE_FILLED` | 4 | Order vollständig ausgeführt |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Order abgelehnt |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Order verfallen |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | Order wird registriert (Platzierung im Handelssystem) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Order wird geändert (Änderung ihrer Parameter) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Order wird gelöscht (Löschung aus dem Handelssystem) |

**Verwendung:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Orderstatus in der Historie prüfen
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"Order {item.history_order.ticket} wurde ausgeführt")
```

### `BMT5_ENUM_ORDER_TYPE`

Definiert in `mt5-term-api-account-helper.proto`. Wird in `OrderHistoryData` verwendet, um den Ordertyp anzugeben.

| Constant | Value | Beschreibung |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Market-Order Buy |
| `BMT5_ORDER_TYPE_SELL` | 1 | Market-Order Sell |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Pending-Order Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Pending-Order Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Pending-Order Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Pending-Order Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Pending-Order Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Pending-Order Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Schließen durch Gegenposition |

**Verwendung:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Buy-Orders filtern
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"Buy-Order: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

Definiert in `mt5-term-api-account-helper.proto`. Wird in `OrderHistoryData` verwendet, um den Ausführungstyp der Order anzugeben.

| Constant | Value | Beschreibung |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel |

**Verwendung:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Ausführungstyp prüfen
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"FOK-Order: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

Definiert in `mt5-term-api-account-helper.proto`. Wird in `OrderHistoryData` verwendet, um die Lebensdauer der Order anzugeben.

| Constant | Value | Beschreibung |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Gültig bis Widerruf |
| `BMT5_ORDER_TIME_DAY` | 1 | Gültig bis zum Ende des aktuellen Handelstags |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Gültig bis zum angegebenen Datum |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Gültig bis zum angegebenen Tag |

**Verwendung:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Typ der Gültigkeitsdauer prüfen
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"GTC-Order: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

Definiert in `mt5-term-api-account-helper.proto`. Wird in `DealHistoryData` verwendet, um den Eintrittstyp des Deals anzugeben.

| Constant | Value | Beschreibung |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | Markteintritt |
| `BMT5_DEAL_ENTRY_OUT` | 1 | Marktaustritt |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | Umkehr |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | Schließen durch Gegenposition |

**Verwendung:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Eintrittstyp des Deals prüfen
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"Einstieg im Deal: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

Definiert in `mt5-term-api-account-helper.proto`. Wird in `DealHistoryData` verwendet, um den Deal-Typ anzugeben.

| Constant | Value | Beschreibung |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | Buy |
| `BMT5_DEAL_TYPE_SELL` | 1 | Sell |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | Kontostand |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | Kredit |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | Zusätzliche Belastung |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | Korrektur |
| `BMT5_DEAL_TYPE_BONUS` | 6 | Bonus |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | Zusätzliche Kommission |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | Tägliche Kommission |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | Monatliche Kommission |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | Tägliche Agenturkommission |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | Monatliche Agenturkommission |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | Zinssatz |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | Stornierter Kaufdeal |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | Stornierter Verkaufsdeal |
| `BMT5_DEAL_DIVIDEND` | 15 | Dividende |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | Frankierte Dividende |
| `BMT5_DEAL_TAX` | 17 | Steuer |

**Verwendung:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Buy-/Sell-Deals filtern
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"Buy-Deal: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"Kontostand-Operation: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

Definiert in `mt5-term-api-account-helper.proto`. Wird in `DealHistoryData` verwendet, um den Grund des Deals anzugeben.

| Constant | Value | Beschreibung |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | Deal manuell platziert |
| `BMT5_DEAL_REASON_MOBILE` | 1 | Deal vom Mobilgerät platziert |
| `BMT5_DEAL_REASON_WEB` | 2 | Deal aus dem Web platziert |
| `BMT5_DEAL_REASON_EXPERT` | 3 | Deal vom Expert platziert |
| `BMT5_DEAL_REASON_SL` | 4 | Deal aufgrund von Stop Loss platziert |
| `BMT5_DEAL_REASON_TP` | 5 | Deal aufgrund von Take Profit platziert |
| `BMT5_DEAL_REASON_SO` | 6 | Deal aufgrund von Stop Out platziert |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | Deal aufgrund von Rollover |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | Deal aufgrund von Variation Margin |
| `BMT5_DEAL_REASON_SPLIT` | 9 | Deal aufgrund eines Splits |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | Deal aufgrund einer Kapitalmaßnahme |

**Verwendung:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Grund des Deals prüfen
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Stop-Loss-Deal: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"EA-Deal: {item.history_deal.ticket}")
```

---

## 🧩 Hinweise & Tipps

* **Serverzeit:** Die Parameter `from_dt` und `to_dt` verwenden die Serverzeit, nicht UTC.
* **Paginierung:** Verwenden Sie `page_number` und `items_per_page` für große Datenmengen. Setzen Sie `items_per_page=0`, um alle Ergebnisse zu erhalten.
* **Gesamtanzahl:** Das Feld `arrayTotal` zeigt die Gesamtanzahl der Datensätze über alle Seiten hinweg.
* **Automatische Wiederverbindung:** Integrierter Schutz gegen vorübergehende gRPC-Fehler.
* **Verbindung erforderlich:** Rufen Sie zuerst `connect_by_host_port()` oder `connect_by_server_name()` auf.
* **Thread-Sicherheit:** Kann sicher gleichzeitig aus mehreren asyncio-Tasks aufgerufen werden.
* **UUID-Handhabung:** Die UUID der Terminal-Instanz wird vom Server automatisch generiert, falls nicht angegeben.
  Für explizite Kontrolle (z. B. in Streaming-Szenarien) übergeben Sie `id_=uuid4()` an den Konstruktor.
  
---

## 🔗 Anwendungsbeispiele

### 1) Historie der letzten 7 Tage abrufen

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
        # Letzte 7 Tage
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"Datensätze gesamt: {data.arrayTotal}")
        print(f"Zurückgegeben: {len(data.history_data)} Datensätze")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Deal #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Historie mit Paginierung abrufen

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Get all history records using pagination"""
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

        print(f"[OK] Seite {page + 1}: {len(data.history_data)} Datensätze")

        all_records.extend(data.history_data)

        # Prüfen, ob wir alle Datensätze erhalten haben
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] Datensätze gesamt abgerufen: {len(all_records)}")
    return all_records

# Verwendung:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) Gesamtgewinn für einen Zeitraum berechnen

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Calculate total profit for time period"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # Alle abrufen
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"Gesamtgewinn ({from_dt.date()} bis {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# Verwendung:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) Handelshistorie von heute abrufen

```python
async def get_today_history(account: MT5Account):
    """Get all trades from today"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nHeutige Handelsaktivität:")
    print(f"Datensätze gesamt: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# Verwendung:
await get_today_history(account)
```

### 5) Historie nach CSV exportieren

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """Export order history to CSV file"""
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

    print(f"[OK] {data.arrayTotal} Datensätze nach {filename} exportiert")

# Verwendung:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) Gewinn- und Verlusttrades ermitteln

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analyze winning vs losing trades"""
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
    print(f"  Trades gesamt: {total_trades}")
    print(f"  Treffer: {wins} ({win_rate:.1f}%)")
    print(f"  Verluste: {losses}")
    print(f"  Gewinnsumme: ${total_win_profit:.2f}")
    print(f"  Verlustsumme: ${total_loss_profit:.2f}")
    print(f"  Nettogewinn: ${result['net_profit']:+.2f}")

    return result

# Verwendung:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## Typische Muster

### Historie für ein bestimmtes Symbol abrufen

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Filter history by symbol"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### Tagesgewinn berechnen

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Calculate profit per day"""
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

## 📚 Siehe auch

* [positions_history](./positions_history.md) - Historische geschlossene Positionen abrufen
* [opened_orders](./opened_orders.md) - Aktuell offene Orders abrufen
* [positions_total](./positions_total.md) - Anzahl offener Positionen abrufen

# Aktuell offene Orders und Positionen abrufen

> **Anfrage:** vollständige Momentaufnahme aller aktuell offenen Orders und Positionen mit vollständigen Details.

**API-Informationen:**

* **Low-Level-API:** `MT5Account.opened_orders(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Service:** `mt5_term_api.AccountHelper`
* **Proto-Definition:** `OpenedOrders` (definiert in `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Methode:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **Low-Level-Client (generiert):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 Nur das Wesentliche

* **Worum es geht.** Umfassende Details aller Pending-Orders und offenen Positionen abrufen.
* **Wozu es dient.** Vollständige Übersicht über den aktuellen Handelszustand mit vollständigen Order-/Positionsdetails.
* **Wann verwenden.** Verwenden Sie dies für vollständige Details. Verwenden Sie `positions_total()` für reine Anzahlen und `opened_orders_tickets()` für ausschließlich Ticket-IDs.

---

## 🎯 Zweck

Verwenden Sie es, um detaillierte Informationen über aktuelle Orders und Positionen abzurufen:

* Alle Pending-Orders abrufen (Buy Limit, Sell Stop usw.)
* Alle offenen Positionen abrufen (Buy/Sell mit Gewinn/Verlust)
* Den aktuellen Handelszustand überwachen
* Logik zur Positionsverwaltung implementieren
* Aktuelle Orders/Positionen in der Oberfläche anzeigen
* Gesamtes Exposure berechnen

---

## 📚 Anleitung

Für eine detaillierte zeilenweise Erklärung mit Beispielen siehe:
**-> [opened_orders - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## Methoden-Signatur

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**Anfrage-Nachricht:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Antwort-Nachricht:**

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

## 🔽 Eingabe

| Parameter     | Typ                               | Beschreibung                                            |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | Sortiermodus für Orders (nach Zeit oder Ticket-ID) |
| `deadline`    | `datetime` (optional)             | Deadline für den gRPC-Aufruf (UTC datetime)            |
| `cancellation_event` | `asyncio.Event` (optional) | Event zum Abbrechen der Operation                 |

**Deadline-Optionen:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Mit Sortiermodus und Deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# Standard-Sortierung (nach Eröffnungszeit aufsteigend)
data = await account.opened_orders()
```

---

## ⬆️ Ausgabe - `OpenedOrdersData`

| Feld              | Typ                         | Python-Typ                | Beschreibung                             |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | Liste der Pending-Orders                 |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | Liste der offenen Positionen             |

**Rückgabewert:** Die Methode gibt ein `OpenedOrdersData`-Objekt zurück, bei dem beide Listen als Attribute zugänglich sind.

### `OpenedOrderInfo` (Element von `opened_orders`) — Pending-Order

| Feld                   | Typ                           | Beschreibung                                           |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | Nullbasierter Index in der Ergebnisliste               |
| `ticket`               | `uint64`                      | Order-Ticket (eindeutige ID)                           |
| `price_current`        | `double`                      | Aktueller Marktkurs                                    |
| `price_open`           | `double`                      | Angeforderter/Eröffnungskurs der Order                 |
| `stop_limit`           | `double`                      | Auslösekurs des Stop-Limit                             |
| `stop_loss`            | `double`                      | Stop-Loss-Kurs                                         |
| `take_profit`          | `double`                      | Take-Profit-Kurs                                       |
| `volume_current`       | `double`                      | Verbleibendes (nicht gefülltes) Volumen in Lot         |
| `volume_initial`       | `double`                      | Initiales Volumen in Lot                               |
| `magic_number`         | `int64`                       | Magic-Nummer des Expert Advisor                        |
| `reason`               | `int32`                       | Code des Order-Erstellungsgrunds                       |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | Order-Typ (buy/sell/limit/stop/…)                      |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | Order-Status (platziert/gefüllt/…)                     |
| `time_expiration`      | `Timestamp`                   | Verfallszeit (Serverzeit)                              |
| `time_setup`           | `Timestamp`                   | Platzierungszeit (Serverzeit)                          |
| `time_done`            | `Timestamp`                   | Ausführungs-/Stornierungszeit (Serverzeit)             |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| Füllpolitik                                            |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | Verfallspolitik                                        |
| `position_id`          | `int64`                       | ID der Position, zu der diese Order gehört             |
| `position_by_id`       | `int64`                       | ID der Gegenposition (für close-by)                    |
| `symbol`               | `string`                      | Handelssymbol                                          |
| `external_id`          | `string`                      | Externe ID auf Broker-Seite                            |
| `comment`              | `string`                      | Order-Kommentar                                        |
| `account_login`        | `int64`                       | Konto-Login (Eigentümer)                               |
| `time_expiration_utc`  | `Timestamp`                   | Verfallszeit (UTC)                                     |
| `time_setup_utc`       | `Timestamp`                   | Platzierungszeit (UTC)                                 |
| `time_done_utc`        | `Timestamp`                   | Ausführungs-/Stornierungszeit (UTC)                    |

### `PositionInfo` (Element von `position_infos`) — offene Position

| Feld                    | Typ                         | Beschreibung                                |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | Nullbasierter Index in der Ergebnisliste    |
| `ticket`                | `uint64`                    | Positions-Ticket (eindeutige ID)            |
| `open_time`             | `Timestamp`                 | Eröffnungszeit der Position (Serverzeit)    |
| `volume`                | `double`                    | Positionsvolumen in Lot                     |
| `price_open`            | `double`                    | Eröffnungskurs                              |
| `stop_loss`             | `double`                    | Stop-Loss-Kurs                              |
| `take_profit`           | `double`                    | Take-Profit-Kurs                            |
| `price_current`         | `double`                    | Aktueller Marktkurs                         |
| `swap`                  | `double`                    | Aufgelaufener Swap                          |
| `profit`                | `double`                    | Aktueller schwebender Gewinn/Verlust        |
| `last_update_time`      | `Timestamp`                 | Zeit der letzten Aktualisierung (Serverzeit)|
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | Positionstyp (buy/sell)                     |
| `magic_number`          | `int64`                     | Magic-Nummer des Expert Advisor             |
| `identifier`            | `int64`                     | Positions-Identifikator                     |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | Grund für die Eröffnung der Position        |
| `symbol`                | `string`                    | Handelssymbol                               |
| `comment`               | `string`                    | Positions-Kommentar                         |
| `external_id`           | `string`                    | Externe ID auf Broker-Seite                 |
| `position_commission`   | `double`                    | Kommission für die Position                 |
| `account_login`         | `int64`                     | Konto-Login (Eigentümer)                    |
| `open_time_utc`         | `Timestamp`                 | Eröffnungszeit der Position (UTC)           |
| `last_update_time_utc`  | `Timestamp`                 | Zeit der letzten Aktualisierung (UTC)       |

---

## 🧱 Zugehörige Enums (aus proto)

> **Hinweis:** Im Python-Code können Sie das Enum aus dem Modul account_helper_pb2 verwenden. Diese Methode verwendet **7 Enums** mit insgesamt **40 Konstanten**.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

Definiert in `mt5-term-api-account-helper.proto`.

| Constant | Value | Beschreibung |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | Sortierung nach Eröffnungszeit (älteste zuerst) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | Sortierung nach Eröffnungszeit (neueste zuerst) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | Sortierung nach Ticket-ID (aufsteigend) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | Sortierung nach Ticket-ID (absteigend) |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (für Feld `OpenedOrderInfo.type`)

Definiert in `mt5-term-api-account-helper.proto`.

| Constant | Value | Beschreibung |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Market-Buy-Order (Long-Position) |
| `BMT5_ORDER_TYPE_SELL` | 1 | Market-Sell-Order (Short-Position) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Buy-Limit-Pending-Order |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell-Limit-Pending-Order |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy-Stop-Pending-Order |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Sell-Stop-Pending-Order |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy-Stop-Limit-Order |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell-Stop-Limit-Order |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Order zum Schließen durch eine Gegenposition |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Order-Typ prüfen
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Buy Limit Order: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (für Feld `OpenedOrderInfo.state`)

Definiert in `mt5-term-api-account-helper.proto`.

| Constant | Value | Beschreibung |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Order geprüft, aber noch nicht vom Broker akzeptiert |
| `BMT5_ORDER_STATE_PLACED` | 1 | Order akzeptiert |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Order vom Kunden storniert |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Order teilweise ausgeführt |
| `BMT5_ORDER_STATE_FILLED` | 4 | Order vollständig ausgeführt |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Order abgelehnt |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Order abgelaufen |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | Order wird registriert (Platzierung im Handelssystem) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Order wird geändert (Änderung von Parametern) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Order wird gelöscht (Löschen aus dem Handelssystem) |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Order-Status prüfen
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"Order {order.ticket} ist aktiv")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (für Feld `OpenedOrderInfo.type_filling`)

Definiert in `mt5-term-api-account-helper.proto`.

| Constant | Value | Beschreibung |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - vollständig ausführen oder stornieren |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - verfügbares Volumen ausführen |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Ausführungsmodus Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - Order ins Orderbuch stellen |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Füll-Typ prüfen
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Order {order.ticket} nutzt Fill-or-Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (für Feld `OpenedOrderInfo.type_time`)

Definiert in `mt5-term-api-account-helper.proto`.

| Constant | Value | Beschreibung |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good Till Cancelled (gültig bis zur Stornierung) |
| `BMT5_ORDER_TIME_DAY` | 1 | Good Till Day (bis zum Ende des Tages) |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good Till Specified (bis zur angegebenen Zeit) |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good Till Specified day (bis zum Ende des angegebenen Tages) |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Zeit-Typ prüfen
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Order {order.ticket} ist GTC")
```

### `BMT5_ENUM_POSITION_TYPE` (für Feld `PositionInfo.type`)

Definiert in `mt5-term-api-account-helper.proto`.

| Constant | Value | Beschreibung |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | Buy-Position (Long) |
| `BMT5_POSITION_TYPE_SELL` | 1 | Sell-Position (Short) |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Positionstyp prüfen
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"Long-Position: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (für Feld `PositionInfo.reason`)

Definiert in `mt5-term-api-account-helper.proto`.

| Constant | Value | Beschreibung |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | Position manuell vom Kunden eröffnet |
| `BMT5_POSITION_REASON_MOBILE` | 1 | Position über die mobile Anwendung eröffnet |
| `BMT5_POSITION_REASON_WEB` | 2 | Position über die Web-Plattform eröffnet |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Position vom Expert Advisor eröffnet |
| `ORDER_REASON_SL` | 4 | Position durch Stop Loss geschlossen |
| `ORDER_REASON_TP` | 5 | Position durch Take Profit geschlossen |
| `ORDER_REASON_SO` | 6 | Position durch Stop Out geschlossen |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Positionsgrund prüfen
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Position {pos.ticket} von EA eröffnet")
```

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Alle `MT5Account`-Methoden verfügen über einen eingebauten Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Standard-Timeout:** Wenn `deadline` gleich `None` ist, wartet die Methode unbegrenzt (oder bis zum Server-Timeout).
* **Zwei separate Listen:** Orders und Positionen werden in separaten Listen zurückgegeben - prüfen Sie beide.
* **Verbindung erforderlich:** Sie müssen `connect_by_host_port()` oder `connect_by_server_name()` aufrufen, bevor Sie diese Methode verwenden.
* **Vollständige Details:** Diese Methode gibt vollständige Order-/Positionsinformationen zurück - verwenden Sie `opened_orders_tickets()` für eine leichtere Nutzlast.
* **Thread-Sicherheit:** Alle async-Methoden können sicher parallel aus mehreren asyncio-Tasks aufgerufen werden.
* **UUID-Behandlung:** Die UUID der Terminal-Instanz wird vom Server automatisch generiert, wenn sie nicht übergeben wird. Für explizite Kontrolle (z. B. in Streaming-Szenarien) übergeben Sie `id_=uuid4()` an den Konstruktor.

---

## 🔗 Anwendungsbeispiele

### 1) Alle offenen Orders und Positionen abrufen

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

        print(f"Ausstehende Orders: {len(data.opened_orders)}")
        print(f"Offene Positionen: {len(data.position_infos)}")

        # Positionen anzeigen
        for pos in data.position_infos:
            print(f"Position #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # Orders anzeigen
        for order in data.opened_orders:
            print(f"Order #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Orders und Positionen separat zählen

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """Get summary of opened orders and positions"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] Ausstehende Orders: {summary['orders_count']}")
    print(f"[OK] Offene Positionen: {summary['positions_count']}")
    print(f"[OK] Gesamt: {summary['total_count']}")

    return summary

# Verwendung:
summary = await get_opened_summary(account)
```

### 3) Gesamten schwebenden Gewinn/Verlust berechnen

```python
async def get_total_profit(account: MT5Account) -> float:
    """Calculate total floating profit/loss from all positions"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"Gesamter schwebender P/L: ${total_profit:+.2f}")
    return total_profit

# Verwendung:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] Konto im Verlust: ${profit:.2f}")
```

### 4) Positionen nach Symbol finden

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """Get all open positions for specific symbol"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] {len(positions)} Position(en) für {symbol} gefunden")
    return positions

# Verwendung:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) Positionen mit Details anzeigen

```python
async def display_positions(account: MT5Account):
    """Display all positions with formatted output"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] Keine offenen Positionen")
        return

    print(f"\n{'='*80}")
    print(f"OFFENE POSITIONEN ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Symbol':<10} {'Volume':<8} {'Price':<10} {'Current':<10} {'Profit':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'TOTAL:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# Verwendung:
await display_positions(account)
```

### 6) Neue Orders/Positionen überwachen

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """Monitor for changes in orders/positions"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # Alle aktuellen Tickets sammeln
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # Neue Elemente erkennen
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] Neu {item_type}: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] Geschlossen {item_type}: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Verwendung:
# await monitor_opened(account, interval=5.0)
```

### 7) Positionen sortiert nach Gewinn abrufen

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """Get positions with worst performance"""
    data = await account.opened_orders()

    # Nach Gewinn sortieren (schlechteste zuerst)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nSchlechteste {limit} Positionen:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# Verwendung:
worst = await get_worst_positions(account, limit=5)
```

### 8) Prüfen, ob für ein Symbol eine offene Position existiert

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """Check if symbol has open position"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] Position für {symbol} gefunden")
    else:
        print(f"[INFO] Keine Position für {symbol}")

    return has_pos

# Verwendung:
if not await has_position_for_symbol(account, "EURUSD"):
    print("Kann neue EURUSD-Position eröffnen")
```

---

## Gängige Muster

### Schnelle Positionssuche

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """Find specific position by ticket"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### Exposure nach Symbol berechnen

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """Calculate total volume per symbol"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 Siehe auch

* [positions_total](./positions_total.md) - Nur die Anzahl abrufen (schneller)
* [opened_orders_tickets](./opened_orders_tickets.md) - Nur Ticket-IDs abrufen
* [positions_history](./positions_history.md) - Historische geschlossene Positionen abrufen
* [order_history](./order_history.md) - Historische Orders abrufen

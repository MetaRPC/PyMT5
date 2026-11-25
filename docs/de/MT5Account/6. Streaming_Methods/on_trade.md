# Streaming von Handelsereignissen

> **Anfrage:** alle handelsbezogenen Ereignisse abonnieren: Orders, Deals, Positionen.

**API-Informationen:**

* **Python API:** `MT5Account.on_trade(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Service:** `mt5_term_api.SubscriptionService`
* **Proto-Definition:** `OnTrade` (definiert in `mt5-term-api-subscriptions.proto`)

### RPC

* **Service:** `mt5_term_api.SubscriptionService`
* **Methode:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **Low-Level-Client (generiert):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to all trade-related events: orders, deals, positions.

        Yields:
            OnTradeData: Trade event data.
        """
```

**Anfrage-Nachricht:**

```protobuf
message OnTradeRequest {
  // Keine Parameter - abonniert alle Handelsereignisse
}
```

## 💬 Nur das Wesentliche

* **Was es ist.** Echtzeit-Stream der gesamten Handelsaktivität auf dem Konto.
* **Warum man es braucht.** Deals überwachen, Positionsänderungen erkennen, Orderausführung verfolgen.
* **Ereignisgesteuert.** Updates werden sofort ausgelöst, wenn Handelsereignisse eintreten.

---

## 🎯 Zweck

Verwenden Sie es, um:

* Die gesamte Handelsaktivität in Echtzeit zu überwachen
* Das Öffnen oder Schließen von Positionen zu erkennen
* Den Lebenszyklus von Pending-Orders zu verfolgen
* Systeme zur Protokollierung von Handelsereignissen zu bauen
* Benachrichtigungen über Deals umzusetzen
* Den lokalen Zustand mit MT5 zu synchronisieren


---

## 🔽 Eingabe

| Parameter            | Typ                            | Beschreibung                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Ereignis zum Abbrechen des Streamings (optional) |

---

## ⬆️ Ausgabe - Asynchroner Generator

Gibt einen asynchronen Generator zurück, der `OnTradeData`-Objekte liefert.

**OnTradeData-Felder:**

| Feld                          | Typ                       | Beschreibung                         |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Ereignistyp                          |
| `event_data`                  | `OnTradeEventData`        | Detaillierte Ereignisinformationen   |
| `account_info`                | `OnEventAccountInfo`      | Aktueller Kontozustand               |
| `terminal_instance_guid_id`   | `str`                     | Kennung der Terminal-Instanz         |

**OnTradeEventData-Felder (alle repeated/Listen):**

| Feld                          | Typ                               | Beschreibung                         |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | Neu erstellte Pending-Orders         |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | Entfernte Pending-Orders             |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| Orders mit Zustandsänderungen        |
| `new_positions`               | `repeated OnTradePositionInfo`    | Neu geöffnete Positionen             |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | Geschlossene Positionen              |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | Geänderte Positionen                 |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| Neue historische Orders              |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| Entfernte historische Orders         |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| Aktualisierte historische Orders   |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | Neue Deals in der Historie           |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | Aus der Historie entfernte Deals     |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| In der Historie aktualisierte Deals |

**Struktur und Verwendung von ENUMs:**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - Event group type
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── Uses: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── Uses: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── Uses: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── Uses: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**Enum für den Ereignisgruppentyp (MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

Wird im Feld `OnTradeData.type` verwendet:

| Name           | Wert  | Beschreibung                         |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | Ereignis zum Ordergewinn             |
| `OrderUpdate`  | 1     | Ereignis zur Orderaktualisierung     |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**Enums, die in verschachtelten Strukturen verwendet werden:**

Die folgenden Enums werden von den verschachtelten Nachrichtentypen innerhalb von `OnTradeEventData` verwendet:

| Verschachtelte Struktur       | Verwendet in Feldern                              | Verwendete Enums                                                                                               |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

**Enum für den Positionstyp (SUB_ENUM_POSITION_TYPE):**

| Name                       | Wert  | Beschreibung                         |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Kaufposition                         |
| `SUB_POSITION_TYPE_SELL`   | 1     | Verkaufsposition                     |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Enum für den Positionsgrund (SUB_ENUM_POSITION_REASON):**

| Name                           | Wert  | Beschreibung                         |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Position aus dem Desktop-Terminal geöffnet |
| `SUB_POSITION_REASON_MOBILE`   | 1     | Position aus der mobilen App geöffnet |
| `SUB_POSITION_REASON_WEB`      | 2     | Position aus dem Web-Terminal geöffnet |
| `SUB_POSITION_REASON_EXPERT`   | 3     | Position von einem Expert Advisor geöffnet |
| `SUB_POSITION_REASON_SL`       | 4     | Position durch Stop Loss geschlossen |
| `SUB_POSITION_REASON_TP`       | 5     | Position durch Take Profit geschlossen |
| `SUB_POSITION_REASON_SO`       | 6     | Position durch Stop Out geschlossen  |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

**Enum für den Ordertyp (SUB_ENUM_ORDER_TYPE):**

| Name                              | Wert  | Beschreibung                         |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Market-Order zum Kauf                |
| `SUB_ORDER_TYPE_SELL`             | 1     | Market-Order zum Verkauf             |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Pending-Order buy limit              |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Pending-Order sell limit             |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Pending-Order buy stop               |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Pending-Order sell stop              |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Pending-Order buy stop limit         |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Pending-Order sell stop limit        |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Schließen durch Gegenposition        |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Enum für den Orderzustand (SUB_ENUM_ORDER_STATE):**

| Name                              | Wert  | Beschreibung                         |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Order geprüft, aber noch nicht angenommen |
| `SUB_ORDER_STATE_PLACED`          | 1     | Order angenommen                     |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Order vom Client storniert           |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Order teilweise ausgeführt           |
| `SUB_ORDER_STATE_FILLED`          | 4     | Order vollständig ausgeführt         |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Order abgelehnt                      |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Order abgelaufen                     |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Order wird registriert               |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Order wird geändert                  |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Order wird gelöscht                  |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**Enum für den Deal-Typ (SUB_ENUM_DEAL_TYPE):**

| Name                                  | Wert  | Beschreibung                         |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | Kauf-Deal                            |
| `SUB_DEAL_TYPE_SELL`                  | 1     | Verkaufs-Deal                        |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | Saldooperation                       |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | Kreditoperation                      |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | Zusätzliche Belastung                |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | Korrektur                            |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | Kommission                           |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum für die Gültigkeitsdauer der Order (SUB_ENUM_ORDER_TYPE_TIME):**

| Name                           | Wert  | Beschreibung                         |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Gültig bis zur Stornierung           |
| `SUB_ORDER_TIME_DAY`           | 1     | Gültig bis zum Ende des aktuellen Handelstages |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Gültig bis zum angegebenen Datum     |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Gültig bis zum angegebenen Tag       |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Enum für den Ausführungstyp der Order (SUB_ENUM_ORDER_TYPE_FILLING):**

| Name                         | Wert  | Beschreibung                         |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Fill or Kill                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | Immediate or Cancel                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Book or Cancel                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return                               |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Enum für den Ordergrund (SUB_ENUM_ORDER_REASON):**

| Name                         | Wert  | Beschreibung                         |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Order aus dem Desktop-Terminal platziert |
| `SUB_ORDER_REASON_MOBILE`    | 2     | Order aus der mobilen App platziert  |
| `SUB_ORDER_REASON_WEB`       | 3     | Order aus dem Web-Terminal platziert |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Order von einem Expert Advisor platziert |
| `SUB_ORDER_REASON_SL`        | 5     | Order durch Stop Loss ausgelöst      |
| `SUB_ORDER_REASON_TP`        | 6     | Order durch Take Profit ausgelöst    |
| `SUB_ORDER_REASON_SO`        | 7     | Order durch Stop Out ausgelöst       |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Enum für den Eintrittstyp des Deals (SUB_ENUM_DEAL_ENTRY):**

| Name                       | Wert  | Beschreibung                         |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Eintritt in den Markt                |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Austritt aus dem Markt               |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Umkehr                               |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Schließen durch Gegenposition        |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum für den Deal-Grund (SUB_ENUM_DEAL_REASON):**

| Name                                 | Wert  | Beschreibung                         |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | Deal aus dem Desktop-Terminal        |
| `SUB_DEAL_REASON_MOBILE`             | 1     | Deal aus der mobilen App             |
| `SUB_DEAL_REASON_WEB`                | 2     | Deal aus dem Web-Terminal            |
| `SUB_DEAL_REASON_EXPERT`             | 3     | Deal von einem Expert Advisor        |
| `SUB_DEAL_REASON_SL`                 | 4     | Deal durch Stop Loss                 |
| `SUB_DEAL_REASON_TP`                 | 5     | Deal durch Take Profit               |
| `SUB_DEAL_REASON_SO`                 | 6     | Deal durch Stop Out                  |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | Deal durch Rollover                  |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | Deal durch Variation Margin          |
| `SUB_DEAL_REASON_SPLIT`              | 9     | Deal durch Split                     |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | Deal durch Kapitalmaßnahme           |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 Anleitung

Eine ausführliche zeilenweise Erklärung mit Beispielen finden Sie hier:
**[OnTrade - Wie es funktioniert](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Alle Streaming-Methoden von `MT5Account` verfügen über einen eingebauten Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_stream_with_reconnect`.
* **Asynchroner Generator:** Die Methode gibt einen asynchronen Generator zurück - verwenden Sie `async for`, um Daten zu konsumieren.
* **Keine Parameter:** Dieser Stream abonniert automatisch ALLE Handelsereignisse.
* **Umfassend:** Verfolgt Orders, Positionen und Deals (sowohl aktive als auch historische).
* **Ereignisgesteuert:** Updates treffen sofort beim Eintreten von Ereignissen ein (nicht periodisch).
* **Mehrere Listen:** Jedes Update kann mehrere Ereignistypen gleichzeitig enthalten.
* **Ressourcenverwaltung:** Brechen Sie Streams nach Abschluss immer ab, um Ressourcen freizugeben.

---

## 🔗 Anwendungsbeispiele

### 1) Alle Handelsereignisse überwachen

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_trades():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Neue Positionen
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[NEW POSITION] #{pos.index}")

            # Geschlossene Positionen
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[CLOSED POSITION] #{pos.index}")

            # Aktualisierte Positionen
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[UPDATED POSITION] #{pos.index}")

            # Neue Pending-Orders
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[NEW ORDER] #{order.index}")

            # Entfernte Pending-Orders
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[REMOVED ORDER] #{order.index}")

            # Kontoinformationen
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ACCOUNT] Kontostand: ${acc.balance:.2f}, "
                      f"Equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("Stoppe Trade-Monitor...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) Logger für Handelsereignisse

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            # Neue Positionen protokollieren
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | Index: {pos.index}")

            # Geschlossene Positionen protokollieren
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | Index: {pos.index}")

            # Aktualisierte Positionen protokollieren
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | Index: {pos.index}")

            # Neue Pending-Orders protokollieren
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | Index: {order.index}")

            # Zustandsänderungen von Orders protokollieren
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Index: {order.index}")

            # Neue Deals protokollieren
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Ereignisse gesamt protokolliert: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nStoppe Logger. Ereignisse gesamt: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) Tracker für das Öffnen/Schließen von Positionen

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_position_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    active_positions = set()
    total_opened = 0
    total_closed = 0

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Neue Positionen verfolgen
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] Position #{pos.index}")
                print(f"   Aktiv: {len(active_positions)}, "
                      f"Gesamt eröffnet: {total_opened}")

            # Geschlossene Positionen verfolgen
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CLOSED] Position #{pos.index}")
                print(f"   Aktiv: {len(active_positions)}, "
                      f"Gesamt geschlossen: {total_closed}")

            # Aktuellen Zustand anzeigen
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] Aktueller Zustand:")
                print(f"   Aktive Positionen: {len(active_positions)}")
                print(f"   Gesamt eröffnet: {total_opened}")
                print(f"   Gesamt geschlossen: {total_closed}")
                print(f"   Trefferquote: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nStoppe Tracker...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) Echtzeit-Handelsbenachrichtigungen

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def trade_notifications():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Bei neuen Positionen benachrichtigen
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] {count} neue Position(en) eröffnet")

                if trade_data.account_info:
                    print(f"   Aktueller Kontostand: ${trade_data.account_info.balance:.2f}")
                    print(f"   Aktuelle Equity: ${trade_data.account_info.equity:.2f}")

            # Bei geschlossenen Positionen benachrichtigen
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] {count} Position(en) geschlossen")

                if trade_data.account_info:
                    print(f"   Aktueller Kontostand: ${trade_data.account_info.balance:.2f}")
                    print(f"   Gesamtgewinn: ${trade_data.account_info.profit:.2f}")

            # Bei Pending-Orders benachrichtigen
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] {count} ausstehende Order(s) erstellt")

            # Bei Orderausführung benachrichtigen
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] {count} ausstehende Order(s) ausgeführt/storniert")

    except KeyboardInterrupt:
        print("\nStoppe Benachrichtigungen...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) Sammler für Handelsstatistiken

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def collect_trade_statistics(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'positions_opened': 0,
        'positions_closed': 0,
        'positions_modified': 0,
        'orders_created': 0,
        'orders_removed': 0,
        'deals_executed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            event = trade_data.event_data

            stats['positions_opened'] += len(event.new_positions)
            stats['positions_closed'] += len(event.disappeared_positions)
            stats['positions_modified'] += len(event.updated_positions)
            stats['orders_created'] += len(event.new_orders)
            stats['orders_removed'] += len(event.disappeared_orders)
            stats['deals_executed'] += len(event.new_history_deals)

        await stop_task

        # Finale Statistik ausgeben
        print("\n" + "=" * 60)
        print("TRADE-STATISTIKBERICHT")
        print("=" * 60)
        print(f"Eröffnete Positionen:     {stats['positions_opened']:>6,}")
        print(f"Geschlossene Positionen:     {stats['positions_closed']:>6,}")
        print(f"Geänderte Positionen:   {stats['positions_modified']:>6,}")
        print(f"Erstellte Orders:       {stats['orders_created']:>6,}")
        print(f"Entfernte Orders:       {stats['orders_removed']:>6,}")
        print(f"Ausgeführte Deals:       {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Statistik über 5 Minuten sammeln
asyncio.run(collect_trade_statistics(300))
```

### 6) Echtzeit-Handelssynchronisierer

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> Positionsdaten
        self.orders = {}     # index -> Orderdaten

    async def sync_trades(self, account):
        """Synchronize local state with MT5 account"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Positionen synchronisieren
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] Position #{pos.index} hinzugefügt")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] Position #{pos.index} entfernt")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # Positionsdaten aktualisieren
                    print(f"[SYNC] Position #{pos.index} aktualisiert")

            # Orders synchronisieren
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] Order #{order.index} hinzugefügt")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] Order #{order.index} entfernt")

            # Aktuellen Zustand anzeigen
            print(f"\n[STATE] Lokaler Zustand: {len(self.positions)} Positionen, "
                  f"{len(self.orders)} Orders\n")

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    synchronizer = TradeSynchronizer()

    try:
        await synchronizer.sync_trades(account)
    except KeyboardInterrupt:
        print("\nStoppe Synchronisierer...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Siehe auch

* [OnTradeTransaction](./on_trade_transaction.md) - Detailliertere Transaktionsereignisse
* [OnPositionProfit](./on_position_profit.md) - Positionsgewinn-Updates streamen
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Momentaufnahme der aktuellen Positionen abrufen
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Historische Orders abrufen

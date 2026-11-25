# Streaming von Handelstransaktionsereignissen

> **Anfrage:** Handelstransaktionsereignisse in Echtzeit abonnieren (detaillierter Prüfpfad).

**API-Informationen:**

* **Python API:** `MT5Account.on_trade_transaction(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Service:** `mt5_term_api.SubscriptionService`
* **Proto-Definition:** `OnTradeTransaction` (definiert in `mt5-term-api-subscriptions.proto`)

### RPC

* **Service:** `mt5_term_api.SubscriptionService`
* **Methode:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **Low-Level-Client (generiert):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to real-time trade transaction events.

        Yields:
            OnTradeTransactionData: Trade transaction data.
        """
```

**Anfrage-Nachricht:**

```protobuf
message OnTradeTransactionRequest {
  // Keine Parameter - abonniert alle Handelstransaktionen
}
```

## 💬 Nur das Wesentliche

* **Was es ist.** Echtzeit-Stream detaillierter Handelstransaktionsereignisse (am umfassendsten).
* **Warum man es braucht.** Vollständiger Prüfpfad, detaillierte Transaktionsprotokollierung, Verifikation von Deals.
* **Ereignisgesteuert.** Updates werden sofort bei jedem Transaktionsereignis ausgelöst.

---

## 🎯 Zweck

Verwenden Sie es, um:

* Vollständige Prüfprotokolle für Deals zu erstellen
* Den detaillierten Lebenszyklus von Transaktionen zu verfolgen
* Zustandsänderungen von Orders detailliert zu überwachen
* Die Ausführung von Deals zu verifizieren
* Handelsoperationen zu debuggen
* Transaktionsbasierte Logik umzusetzen
* Detaillierte Handelsjournale zu erstellen

---

## 🔽 Eingabe

| Parameter            | Typ                            | Beschreibung                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Ereignis zum Abbrechen des Streamings (optional) |

---

## ⬆️ Ausgabe - Asynchroner Generator

Gibt einen asynchronen Generator zurück, der `OnTradeTransactionData`-Objekte liefert.

**OnTradeTransactionData-Felder:**

| Feld                          | Typ                       | Beschreibung                         |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Transaktionstyp                      |
| `trade_transaction`           | `MqlTradeTransaction`     | Detaillierte Transaktionsinformationen |
| `trade_request`               | `MqlTradeRequest`         | Ursprüngliche Handelsanfrage         |
| `trade_result`                | `MqlTradeResult`          | Ergebnis der Deal-Ausführung         |
| `account_info`                | `OnEventAccountInfo`      | Aktueller Kontozustand               |
| `terminal_instance_guid_id`   | `str`                     | Kennung der Terminal-Instanz         |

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
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**Enum für den Deal-Typ (SUB_ENUM_DEAL_TYPE):**

| Name                                      | Wert  | Beschreibung                         |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | Kauf-Deal                            |
| `SUB_DEAL_TYPE_SELL`                      | 1     | Verkaufs-Deal                        |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | Saldooperation                       |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | Kreditoperation                      |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | Zusätzliche Belastung                |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | Korrektur                            |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | Kommission                           |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | Tägliche Kommission                  |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | Monatliche Kommission                |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | Tägliche Agenturkommission           |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | Monatliche Agenturkommission         |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | Zinssatz                             |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | Stornierter Kauf-Deal                |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | Stornierter Verkaufs-Deal            |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum für den Eintritt des Deals (SUB_ENUM_DEAL_ENTRY):**

| Name                       | Wert  | Beschreibung                         |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Eintritt in die Position             |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Austritt aus der Position            |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Umkehr der Position                  |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Schließen durch Gegenposition        |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum für den Deal-Grund (SUB_ENUM_DEAL_REASON):**

| Name                                  | Wert  | Beschreibung                         |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | Deal aus dem Desktop-Terminal platziert |
| `SUB_DEAL_REASON_MOBILE`              | 1     | Deal aus der mobilen App platziert   |
| `SUB_DEAL_REASON_WEB`                 | 2     | Deal aus dem Web-Terminal platziert  |
| `SUB_DEAL_REASON_EXPERT`              | 3     | Deal von einem Expert Advisor platziert |
| `SUB_DEAL_REASON_SL`                  | 4     | Deal durch Auslösung des Stop Loss   |
| `SUB_DEAL_REASON_TP`                  | 5     | Deal durch Auslösung des Take Profit |
| `SUB_DEAL_REASON_SO`                  | 6     | Deal durch Stop Out                  |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | Deal durch Rollover                  |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | Deal durch Variation Margin          |
| `SUB_DEAL_REASON_SPLIT`               | 9     | Deal durch Split                     |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | Deal durch Kapitalmaßnahme           |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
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
| `SUB_POSITION_REASON_CLIENT`   | 0     | Position aus dem Desktop-Terminal    |
| `SUB_POSITION_REASON_MOBILE`   | 2     | Position aus der mobilen App         |
| `SUB_POSITION_REASON_WEB`      | 3     | Position aus dem Web-Terminal        |
| `SUB_POSITION_REASON_EXPERT`   | 4     | Position von einem Expert Advisor    |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**MqlTradeTransaction-Felder (Teilliste):**

| Feld                       | Typ      | Beschreibung                             |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | Ticketnummer des Deals                   |
| `order_ticket`             | `uint64` | Ticketnummer der Order                   |
| `symbol`                   | `string` | Handelssymbol                            |
| `type`                     | `enum`   | Transaktionstyp                          |
| `order_type`               | `enum`   | Ordertyp (market, limit, stop usw.)      |
| `order_state`              | `enum`   | Orderzustand (started, placed usw.)      |
| `deal_type`                | `enum`   | Deal-Typ (buy, sell)                     |
| `order_time_type`          | `enum`   | Gültigkeitsdauer der Order (GTC, DAY usw.) |
| `price`                    | `double` | Preis                                    |
| `price_stop_loss`          | `double` | Preis des Stop Loss                      |
| `price_take_profit`        | `double` | Preis des Take Profit                    |
| `volume`                   | `double` | Volumen                                  |
| `position_ticket`          | `uint64` | Ticket der Position                      |

**MqlTradeRequest-Felder:**

| Feld          | Typ      | Beschreibung                             |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | Typ der Handelsoperation                 |
| `magic`       | `uint64` | ID des Expert Advisor                    |
| `order`       | `uint64` | Ticket der Order                         |
| `symbol`      | `string` | Handelssymbol                            |
| `volume`      | `double` | Angefragtes Volumen                      |
| `price`       | `double` | Preis                                    |

**MqlTradeResult-Felder:**

| Feld                           | Typ      | Beschreibung                             |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | Interner Rückgabecode                    |
| `trade_return_code`            | `uint32` | Rückgabecode der Operation               |
| `deal_ticket`                  | `uint64` | Ticket des Deals                         |
| `order_ticket`                 | `uint64` | Ticket der Order                         |
| `deal_volume`                  | `double` | Volumen des Deals                        |
| `deal_price`                   | `double` | Preis des Deals                          |
| `current_bid`                  | `double` | Aktueller Bid-Preis                      |
| `current_ask`                  | `double` | Aktueller Ask-Preis                      |
| `broker_comment_to_operation`  | `string` | Kommentar des Brokers                    |
| `terminal_dispatch_request_id` | `uint32` | Anfrage-ID des Terminals                 |
| `return_code_external`         | `int32`  | Externer Rückgabecode (des Brokers)      |

---


## 📚 Anleitung

Eine ausführliche zeilenweise Erklärung mit Beispielen finden Sie hier:
**[OnTradeTransaction - Wie es funktioniert](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Alle Streaming-Methoden von `MT5Account` verfügen über einen eingebauten Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_stream_with_reconnect`.
* **Asynchroner Generator:** Die Methode gibt einen asynchronen Generator zurück - verwenden Sie `async for`, um Daten zu konsumieren.
* **Am detailliertesten:** Dies ist der umfassendste Transaktions-Stream - er enthält vollständige Anfrage-/Ergebnisdaten.
* **Keine Parameter:** Abonniert automatisch ALLE Handelstransaktionen.
* **Ereignisgesteuert:** Updates treffen sofort beim Eintreten von Transaktionen ein (nicht periodisch).
* **Vollständiger Lebenszyklus:** Verfolgt Platzierung, Änderung, Ausführung und Stornierung von Orders.
* **Enthält Fehlschläge:** Empfängt Ereignisse sowohl für erfolgreiche als auch für fehlgeschlagene Transaktionen.
* **Ressourcenintensiv:** Der detaillierteste Stream - verwenden Sie `on_trade`, wenn Sie diesen Detailgrad nicht benötigen.

---

## 🔗 Anwendungsbeispiele

### 1) Einfacher Transaktionsmonitor

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            print(f"\n[TRANSACTION EVENT]")
            print(f"   Typ: {tx.type}")
            print(f"   Symbol: {tx.symbol}")
            print(f"   Order: #{tx.order_ticket}")
            print(f"   Deal: #{tx.deal_ticket}")
            print(f"   Position: #{tx.position_ticket}")
            print(f"   Preis: {tx.price}")
            print(f"   Volumen: {tx.volume}")
            print(f"   Order-Status: {tx.order_state}")

            # Anfrage anzeigen, falls verfügbar
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   Anfrage:")
                print(f"     Symbol: {req.symbol}")
                print(f"     Volumen: {req.volume}")
                print(f"     Preis: {req.price}")

            # Ergebnis anzeigen, falls verfügbar
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   Ergebnis:")
                print(f"     Rückgabecode: {res.trade_return_code}")
                print(f"     Kommentar: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nStoppe Transaktions-Monitor...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) Vollständiges Transaktions-Prüfprotokoll

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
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
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("Timestamp,Type,Symbol,Order,Deal,Position,Price,Volume,State\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # In das Prüfprotokoll schreiben
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] Protokollierte Transaktion: "
                      f"Order #{tx.order_ticket}, Deal #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nStoppe Audit-Log...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) Tracker für den Lebenszyklus der Order

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # Ticket der Order -> Liste der Zustände

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # Zustandsänderungen der Order verfolgen
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Order #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Zustand: {state['state']}, "
                          f"Typ: {state['type']}, "
                          f"Preis: {state['price']}")

    except KeyboardInterrupt:
        print("\nStoppe Lifecycle-Tracker...")
        print(f"\n{len(order_states)} Orders verfolgt")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) Monitor für fehlgeschlagene Transaktionen

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # Auf fehlgeschlagene Transaktionen prüfen
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # Nicht DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[FAILED TRANSACTION #{failed_count}]")
                print(f"   Rückgabecode: {res.trade_return_code}")
                print(f"   Kommentar: {res.broker_comment_to_operation}")
                print(f"   Symbol: {tx.symbol}")
                print(f"   Order: #{tx.order_ticket}")
                print(f"   Angefordertes Volumen: {tx.volume}")
                print(f"   Preis: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   Ursprüngliche Anfrage:")
                    print(f"     Aktion: {req.action}")
                    print(f"     Symbol: {req.symbol}")
                    print(f"     Volumen: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nStoppe Monitor. Gesamt fehlgeschlagen: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) Sammler für Transaktionsstatistiken

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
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
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # Erfolg/Fehlschlag prüfen
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # Statistik ausgeben
        print("\n" + "=" * 70)
        print("TRANSAKTIONS-STATISTIKBERICHT")
        print("=" * 70)
        print(f"Transaktionen gesamt:  {stats['total_transactions']:>6,}")
        print(f"Erfolgreich:          {stats['successful']:>6,}")
        print(f"Fehlgeschlagen:              {stats['failed']:>6,}")

        print("\nNach Typ:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  Typ {tx_type}: {count:>6,}")

        print("\nNach Zustand:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  Zustand {state}: {count:>6,}")

        print("\nNach Symbol:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Statistik über 5 Minuten sammeln
asyncio.run(collect_transaction_stats(300))
```

### 6) Echtzeit-Handelsjournal

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # Journaleintrag erstellen
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # Ergebnisinformationen hinzufügen, falls verfügbar
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # Kontostand hinzufügen
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # Eintrag anzeigen
            print(f"\n{'=' * 70}")
            print(f"JOURNALEINTRAG #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"Zeit:       {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"Symbol:     {entry['symbol']}")
            print(f"Typ:       {entry['type']}")
            print(f"Order:      #{entry['order_ticket']}")
            print(f"Deal:       #{entry['deal_ticket']}")
            print(f"Position:   #{entry['position_ticket']}")
            print(f"Preis:      {entry['price']}")
            print(f"Volumen:     {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"Zustand:      {entry['order_state']}")

            if 'balance' in entry:
                print(f"Kontostand:    ${entry['balance']:.2f}")
                print(f"Equity:     ${entry['equity']:.2f}")

            # Journal periodisch speichern
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] {len(journal_entries)} Einträge im Journal")

    except KeyboardInterrupt:
        print(f"\n\nStoppe Journal. Einträge gesamt: {len(journal_entries)}")

        # Journal exportieren
        with open('trade_journal.txt', 'w') as f:
            f.write("TRADE JOURNAL\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Entry #{i}\n")
                f.write(f"  Time: {entry['timestamp']}\n")
                f.write(f"  Symbol: {entry['symbol']}\n")
                f.write(f"  Order: #{entry['order_ticket']}\n")
                f.write(f"  Price: {entry['price']}\n")
                f.write("\n")

        print(f"Journal nach trade_journal.txt exportiert")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 Siehe auch

* [OnTrade](./on_trade.md) - Einfacherer Stream von Handelsereignissen (weniger detailliert)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - Handelsorders senden
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - Order vor dem Senden prüfen
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Historische Orders abrufen

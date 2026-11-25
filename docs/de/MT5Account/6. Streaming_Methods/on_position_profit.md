# Echtzeit-Gewinn/Verlust von Positionen streamen

> **Anfrage:** Abonniere Echtzeit-Updates zu Gewinn/Verlust für offene Positionen.

**API-Informationen:**

* **Python-API:** `MT5Account.on_position_profit(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Dienst:** `mt5_term_api.SubscriptionService`
* **Proto-Definition:** `OnPositionProfit` (definiert in `mt5-term-api-subscriptions.proto`)

### RPC

* **Dienst:** `mt5_term_api.SubscriptionService`
* **Methode:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **Low-Level-Client (generiert):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 Das Wichtigste

* **Worum es geht.** Periodischer Stream von Gewinn/Verlust-Updates der Positionen.
* **Wozu es dient.** G/V überwachen, Stop-Loss-Logik umsetzen, Konto-Performance verfolgen.
* **Periodische Updates.** Updates werden in festgelegten Intervallen gesendet (z. B. alle 500 ms).

---

## 🎯 Zweck

Verwende es, um:

* den Echtzeit-Gewinn/Verlust offener Positionen zu überwachen
* dynamische Stop-Loss- und Take-Profit-Logik umzusetzen
* die Konto-Performance in Echtzeit zu verfolgen
* Gewinn/Verlust-Alarme einzurichten
* Echtzeit-G/V-Dashboards zu bauen
* Positionsänderungen sofort zu erkennen

---

## 📚 Tutorial

Eine ausführliche zeilenweise Erklärung mit Beispielen findest du hier:
**[OnPositionProfit - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_position_profit(
        self,
        interval_ms: int,
        ignore_empty: bool = True,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to real-time profit updates for open positions.

        Yields:
            OnPositionProfitData: Profit update data.
        """
```

**Anfrage-Nachricht:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Abfrageintervall in Millisekunden
  bool ignore_empty_data = 2;           // Frames ohne Änderungen überspringen (Standard: true)
}
```

---

## 🔽 Eingabe

| Parameter            | Typ                            | Beschreibung                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Intervall in Millisekunden für die Server-Abfrage |
| `ignore_empty`       | `bool`                         | Frames ohne Änderung überspringen (Standard: True) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event zum Abbrechen des Streams (optional)    |

---

## ⬆️ Ausgabe – Async-Generator

Gibt einen Async-Generator zurück, der `OnPositionProfitData`-Objekte liefert (yield).

**Felder von OnPositionProfitData:**

| Feld                          | Typ                                    | Beschreibung                         |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | Update-Typ                           |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| Neu eröffnete Positionen             |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| Positionen mit Gewinnänderungen      |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| Geschlossene Positionen              |
| `account_info`                | `OnEventAccountInfo`                   | Aktuelle Kontoinformationen          |
| `terminal_instance_guid_id`   | `str`                                  | Kennung der Terminal-Instanz         |

**Felder von OnPositionProfitPositionInfo:**

| Feld              | Typ      | Beschreibung                             |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | Position-Index in der Liste              |
| `ticket`          | `uint64` | Ticketnummer der Position                |
| `profit`          | `double` | Aktueller Gewinn/Verlust                 |
| `position_symbol` | `string` | Handelssymbol                            |

**Felder von OnEventAccountInfo:**

| Feld              | Typ      | Beschreibung                             |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | Kontostand                               |
| `equity`          | `double` | Konto-Equity                             |
| `profit`          | `double` | Gesamtgewinn                             |
| `margin`          | `double` | Verwendete Margin                        |
| `margin_free`     | `double` | Freie Margin                             |

**Positionstyp-Enum (SUB_ENUM_POSITION_TYPE):**

| Name                      | Wert  | Beschreibung                         |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | Buy-Position (long)                  |
| `SUB_POSITION_TYPE_SELL`  | 1     | Sell-Position (short)                |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# Enum-Werte abrufen
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Alle Streaming-Methoden von `MT5Account` sind gegen vorübergehende gRPC-Fehler geschützt und verbinden sich automatisch neu über `execute_stream_with_reconnect`.
* **Async-Generator:** Die Methode gibt einen Async-Generator zurück – nutze `async for`, um die Daten zu konsumieren.
* **Abfrageintervall:** Wähle das Intervall nach Bedarf – kürzere Intervalle = häufigere Updates, aber höhere Last.
* **Leere überspringen:** Setze `ignore_empty=True`, um Updates ohne Änderung zu überspringen (empfohlen).
* **Drei Listen:** Jedes Update enthält `new_positions`, `updated_positions` und `deleted_positions`.
* **Kontoinformationen:** Jedes Update enthält den aktuellen Kontostand, Equity und Margin.
* **Ressourcenverwaltung:** Beende Streams immer, wenn du fertig bist, um Ressourcen freizugeben.

---

## 🔗 Anwendungsbeispiele

### 1) G/V aller Positionen überwachen

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_positions_pnl():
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
        # Alle 500 ms abfragen, leere Updates überspringen
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Neue Positionen
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] Position #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Aktualisierte Positionen (Gewinn geändert)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] Position #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Geschlossene Positionen
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] Position #{pos.ticket} ({pos.position_symbol}): "
                          f"End-P&L={pos.profit:.2f}")

            # Konto-Übersicht
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] Kontostand={acc.balance:.2f}, "
                      f"Equity={acc.equity:.2f}, Gewinn={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("Stoppe Stream...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) Echtzeit-Dashboard für Gesamt-G/V

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def realtime_pnl_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Alle Positionen verfolgen
    positions = {}  # ticket -> (Symbol, Gewinn)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # Neue Positionen hinzufügen
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Bestehende Positionen aktualisieren
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Geschlossene Positionen entfernen
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # Gesamt-G/V berechnen
            total_profit = sum(profit for _, profit in positions.values())

            # Dashboard anzeigen
            print("\033[2J\033[H")  # Bildschirm leeren
            print("=" * 60)
            print(f"ECHTZEIT-P&L-DASHBOARD")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"Kontostand:  ${acc.balance:,.2f}")
                print(f"Equity:   ${acc.equity:,.2f}")
                print(f"Margin:   ${acc.margin:,.2f}")
                print(f"Frei:     ${acc.free_margin:,.2f}")
                print(f"Gewinn:   ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nOffene Positionen: {len(positions)}")
            print(f"Gesamt-P&L: ${total_profit:,.2f}\n")

            # Einzelne Positionen anzeigen
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nStoppe Dashboard...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) Automatischer Take-Profit bei Gewinnziel

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def auto_take_profit(target_profit: float = 100.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Aktualisierte Positionen auf das Gewinnziel prüfen
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] Gewinnziel erreicht für #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Position schließen
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # Alles schließen
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Erfolg
                        print(f"[SUCCESS] Position #{pos.ticket} geschlossen")
                    else:
                        print(f"[FAILED] #{pos.ticket} konnte nicht geschlossen werden: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nStoppe Auto-TP...")

    finally:
        await account.channel.close()

# Positionen schließen, wenn sie 100 $ Gewinn erreichen
asyncio.run(auto_take_profit(100.0))
```

### 4) Verlustgrenzen-Schutz

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def loss_limit_protection(max_loss: float = -50.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Auf übermäßige Verluste prüfen
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] Verlustlimit überschritten für #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Notfall-Schließung
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # Höheres Slippage im Notfall erlauben
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] Position #{pos.ticket} geschlossen")
                    else:
                        print(f"[FAILED] Konnte nicht geschlossen werden: {result.error.description}")

    except KeyboardInterrupt:
        print("\nStoppe Verlustschutz...")

    finally:
        await account.channel.close()

# Positionen schließen, wenn sie mehr als 50 $ verlieren
asyncio.run(loss_limit_protection(-50.0))
```

### 5) G/V-Statistik-Tracker

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_pnl_stats(duration_seconds: int = 300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Speicher für Statistiken
    stats = {}  # ticket -> {max_profit, max_loss, updates_count, symbol}

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # Neue Positionen hinzufügen
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # Statistik aktualisieren
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # Geschlossene Positionen markieren
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # Statistik ausgeben
        print("\n" + "=" * 70)
        print("P&L-STATISTIKBERICHT")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "CLOSED" if s.get('closed') else "OPEN"
            print(f"\nPosition #{ticket} ({s['symbol']}) - {status}")
            print(f"  Max. Gewinn:    ${s['max_profit']:>10,.2f}")
            print(f"  Max. Verlust:      ${s['max_loss']:>10,.2f}")
            print(f"  Aktualisierungen:       {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  End-P&L:     ${s['final_profit']:>10,.2f}")
            else:
                print(f"  Aktueller P&L:   ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Statistik 5 Minuten lang verfolgen
asyncio.run(track_pnl_stats(300))
```

### 6) Alarm für den Gesamtgewinn des Kontos

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def total_profit_alert(target: float = 500.0):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    alerted = False

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            if update.account_info:
                total_profit = update.account_info.profit

                # Prüfen, ob das Ziel erreicht ist
                if total_profit >= target and not alerted:
                    print(f"\n[TARGET REACHED]")
                    print(f"Gesamter Kontogewinn: ${total_profit:.2f}")
                    print(f"Kontostand: ${update.account_info.balance:.2f}")
                    print(f"Equity: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # Fortschritt anzeigen
                progress = (total_profit / target) * 100
                print(f"\rGewinn: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% des Ziels)", end="")

    except KeyboardInterrupt:
        print("\nStoppe Alarm...")

    finally:
        await account.channel.close()

# Alarm, wenn der Gesamtgewinn 500 $ erreicht
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 Siehe auch

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Vollständige Positionsdetails abrufen (Momentaufnahme)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - Positionen schließen
* [OnSymbolTick](./on_symbol_tick.md) - Kurs-Updates streamen
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Kontoinformationen abrufen (Momentaufnahme)

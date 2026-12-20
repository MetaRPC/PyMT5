# Stream van realtime winst/verlies van posities

> **Verzoek:** abonneren op realtime winst-/verliesupdates voor open posities.

**API-informatie:**

* **Python API:** `MT5Account.on_position_profit(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.SubscriptionService`
* **Proto-definitie:** `OnPositionProfit` (gedefinieerd in `mt5-term-api-subscriptions.proto`)

### RPC

* **Service:** `mt5_term_api.SubscriptionService`
* **Methode:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **Low-level client (gegenereerd):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 Alleen het essentiële

* **Wat het is.** Periodieke stream van winst-/verliesupdates van posities.
* **Waarom je het nodig hebt.** P&L monitoren, stop-loss-logica implementeren, accountprestaties volgen.
* **Periodieke updates.** Updates worden op opgegeven intervallen verzonden (bijv. elke 500 ms).

---

## 🎯 Doel

Gebruik het om:

* Realtime winst/verlies van open posities te monitoren
* Dynamische stop-loss- en take-profit-logica te implementeren
* Accountprestaties in realtime te volgen
* Winst-/verlieswaarschuwingen in te stellen
* Realtime P&L-dashboards te bouwen
* Positiewijzigingen onmiddellijk te detecteren

---

## 📚 Tutorial

Voor een gedetailleerde regel-voor-regel uitleg met voorbeelden, zie:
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
        Abonneert op realtime winstupdates voor open posities.

        Yields:
            OnPositionProfitData: winstupdate-gegevens.
        """
```

**Verzoekbericht:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
  bool ignore_empty_data = 2;           // Skip frames with no changes (default: true)
}
```

---

## 🔽 Invoer

| Parameter            | Type                           | Beschrijving                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Interval in milliseconden om de server te pollen |
| `ignore_empty`       | `bool`                         | Frames zonder wijziging overslaan (standaard True) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event om de streaming te annuleren (optioneel) |

---

## ⬆️ Uitvoer - Async generator

Geeft een async generator terug die `OnPositionProfitData`-objecten yield't.

**OnPositionProfitData-velden:**

| Veld                          | Type                                   | Beschrijving                         |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | Updatetype                           |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| Nieuw geopende posities              |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| Posities met winstwijzigingen        |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| Gesloten posities                    |
| `account_info`                | `OnEventAccountInfo`                   | Huidige accountinformatie            |
| `terminal_instance_guid_id`   | `str`                                  | Identifier van de terminalinstantie  |

**OnPositionProfitPositionInfo-velden:**

| Veld              | Type     | Beschrijving                             |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | Positie-index in de lijst                |
| `ticket`          | `uint64` | Ticketnummer van de positie              |
| `profit`          | `double` | Huidige winst/verlies                    |
| `position_symbol` | `string` | Handelssymbool                           |

**OnEventAccountInfo-velden:**

| Veld              | Type     | Beschrijving                             |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | Accountsaldo                             |
| `equity`          | `double` | Account-equity                           |
| `profit`          | `double` | Totale winst                             |
| `margin`          | `double` | Gebruikte marge                          |
| `margin_free`     | `double` | Vrije marge                              |

**Enum voor positietype (SUB_ENUM_POSITION_TYPE):**

| Naam                      | Waarde | Beschrijving                         |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | Buy-positie (long)                   |
| `SUB_POSITION_TYPE_SELL`  | 1     | Sell-positie (short)                 |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# De enum-waarden opvragen
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 Opmerkingen & tips

* **Automatische herverbinding:** alle streaming-methoden van `MT5Account` hebben ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_stream_with_reconnect`.
* **Async generator:** de methode geeft een async generator terug - gebruik `async for` om gegevens te consumeren.
* **Polling-interval:** kies het interval op basis van je behoeften - kortere intervallen = frequentere updates maar hogere belasting.
* **Ignore empty:** stel `ignore_empty=True` in om updates over te slaan wanneer er niets is veranderd (aanbevolen).
* **Drie lijsten:** elke update bevat `new_positions`, `updated_positions` en `deleted_positions`.
* **Accountinformatie:** elke update bevat het huidige accountsaldo, de equity en de marge.
* **Resourcebeheer:** annuleer streams altijd wanneer je klaar bent om resources vrij te geven.

---

## 🔗 Gebruiksvoorbeelden

### 1) De P&L van alle posities monitoren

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
        # Elke 500 ms pollen, lege updates overslaan
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Nieuwe posities
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] Positie #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Bijgewerkte posities (winst gewijzigd)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] Positie #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Gesloten posities
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] Positie #{pos.ticket} ({pos.position_symbol}): "
                          f"Eind-P&L={pos.profit:.2f}")

            # Accountoverzicht
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] Saldo={acc.balance:.2f}, "
                      f"Equity={acc.equity:.2f}, Winst={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("Stream stoppen...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) Realtime dashboard voor de totale P&L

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

    # Alle posities bijhouden
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # Nieuwe posities toevoegen
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Bestaande posities bijwerken
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Gesloten posities verwijderen
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # De totale P&L berekenen
            total_profit = sum(profit for _, profit in positions.values())

            # Het dashboard tonen
            print("\033[2J\033[H")  # Scherm wissen
            print("=" * 60)
            print(f"REALTIME P&L-DASHBOARD")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"Saldo:    ${acc.balance:,.2f}")
                print(f"Equity:   ${acc.equity:,.2f}")
                print(f"Marge:    ${acc.margin:,.2f}")
                print(f"Vrij:     ${acc.free_margin:,.2f}")
                print(f"Winst:    ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nOpen posities: {len(positions)}")
            print(f"Totale P&L: ${total_profit:,.2f}\n")

            # De individuele posities tonen
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nDashboard stoppen...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) Automatische stop-loss bij winstdoel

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
            # De bijgewerkte posities op het winstdoel controleren
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] Winst bereikt voor #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # De positie sluiten
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # Alles sluiten
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Succes
                        print(f"[SUCCESS] Positie #{pos.ticket} gesloten")
                    else:
                        print(f"[FAILED] Kon #{pos.ticket} niet sluiten: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nAuto TP stoppen...")

    finally:
        await account.channel.close()

# Posities sluiten wanneer ze $100 winst bereiken
asyncio.run(auto_take_profit(100.0))
```

### 4) Bescherming via verlieslimiet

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
            # Op buitensporige verliezen controleren
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] Verlieslimiet overschreden voor #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Noodsluiting
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # Hogere slippage toestaan bij nood
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] Positie #{pos.ticket} gesloten")
                    else:
                        print(f"[FAILED] Kon niet sluiten: {result.error.description}")

    except KeyboardInterrupt:
        print("\nVerliesbescherming stoppen...")

    finally:
        await account.channel.close()

# Posities sluiten wanneer ze meer dan $50 verliezen
asyncio.run(loss_limit_protection(-50.0))
```

### 5) P&L-statistiekenregistratie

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

    # Statistiekenopslag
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

            # Nieuwe posities toevoegen
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # Statistieken bijwerken
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # Verwijderde posities markeren
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # De statistieken afdrukken
        print("\n" + "=" * 70)
        print("P&L-STATISTIEKENRAPPORT")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "CLOSED" if s.get('closed') else "OPEN"
            print(f"\nPositie #{ticket} ({s['symbol']}) - {status}")
            print(f"  Max. winst:    ${s['max_profit']:>10,.2f}")
            print(f"  Max. verlies:  ${s['max_loss']:>10,.2f}")
            print(f"  Updates:       {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  Eind-P&L:      ${s['final_profit']:>10,.2f}")
            else:
                print(f"  Huidige P&L:   ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Statistieken 5 minuten lang bijhouden
asyncio.run(track_pnl_stats(300))
```

### 6) Waarschuwing voor totale accountwinst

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

                # Controleren of het doel is bereikt
                if total_profit >= target and not alerted:
                    print(f"\n[DOEL BEREIKT]")
                    print(f"Totale accountwinst: ${total_profit:.2f}")
                    print(f"Saldo: ${update.account_info.balance:.2f}")
                    print(f"Equity: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # De voortgang tonen
                progress = (total_profit / target) * 100
                print(f"\rWinst: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% van het doel)", end="")

    except KeyboardInterrupt:
        print("\nWaarschuwing stoppen...")

    finally:
        await account.channel.close()

# Waarschuwen wanneer de totale winst $500 bereikt
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 Zie ook

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Volledige positiedetails ophalen (momentopname)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - Posities sluiten
* [OnSymbolTick](./on_symbol_tick.md) - Prijsupdates streamen
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Accountinformatie ophalen (momentopname)

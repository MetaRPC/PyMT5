# Strömma positioners vinst/förlust i realtid

> **Begäran:** prenumerera på realtidsuppdateringar av vinst/förlust för öppna positioner.

**API-information:**

* **Python-API:** `MT5Account.on_position_profit(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.SubscriptionService`
* **Proto-definition:** `OnPositionProfit` (definierad i `mt5-term-api-subscriptions.proto`)

### RPC

* **Tjänst:** `mt5_term_api.SubscriptionService`
* **Metod:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **Klient på låg nivå (genererad):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 Bara det väsentliga

* **Vad det är.** Periodisk ström av uppdateringar av positioners vinst/förlust.
* **Varför du behöver det.** Övervaka P&L, implementera stop-loss-logik, följ kontots prestanda.
* **Periodiska uppdateringar.** Uppdateringar skickas vid angivna intervall (t.ex. var 500:e ms).

---

## 🎯 Syfte

Använd det för att:

* Övervaka vinst/förlust i realtid för öppna positioner
* Implementera dynamisk stop-loss- och take-profit-logik
* Följ kontots prestanda i realtid
* Ställ in varningar för vinst/förlust
* Bygg P&L-paneler i realtid
* Upptäck positionsändringar omedelbart

---

## 📚 Tutorial

För en detaljerad förklaring rad för rad med exempel, se:
**[OnPositionProfit - Hur det fungerar](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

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
        Prenumererar på realtidsuppdateringar av vinst för öppna positioner.

        Yields:
            OnPositionProfitData: data för vinstuppdatering.
        """
```

**Begäranmeddelande:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
  bool ignore_empty_data = 2;           // Skip frames with no changes (default: true)
}
```

---

## 🔽 Indata

| Parameter            | Typ                            | Beskrivning                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Intervall i millisekunder för att fråga servern |
| `ignore_empty`       | `bool`                         | Hoppa över frames utan ändring (standard: True) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Händelse för att avbryta strömning (valfri)   |

---

## ⬆️ Utdata - Asynkron generator

Returnerar en asynkron generator som producerar `OnPositionProfitData`-objekt.

**OnPositionProfitData-fält:**

| Fält                          | Typ                                    | Beskrivning                          |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | Uppdateringstyp                      |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| Nyligen öppnade positioner           |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| Positioner med vinständringar        |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| Stängda positioner                   |
| `account_info`                | `OnEventAccountInfo`                   | Aktuell kontoinformation             |
| `terminal_instance_guid_id`   | `str`                                  | Identifierare för terminalinstansen  |

**OnPositionProfitPositionInfo-fält:**

| Fält              | Typ      | Beskrivning                              |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | Positionens index i listan               |
| `ticket`          | `uint64` | Positionens ticketnummer                 |
| `profit`          | `double` | Aktuell vinst/förlust                    |
| `position_symbol` | `string` | Handelssymbol                            |

**OnEventAccountInfo-fält:**

| Fält              | Typ      | Beskrivning                              |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | Kontosaldo                               |
| `equity`          | `double` | Kontots equity                           |
| `profit`          | `double` | Total vinst                              |
| `margin`          | `double` | Använd marginal                          |
| `margin_free`     | `double` | Fri marginal                             |

**Enum för positionstyp (SUB_ENUM_POSITION_TYPE):**

| Namn                      | Värde | Beskrivning                          |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | Köpposition (lång)                   |
| `SUB_POSITION_TYPE_SELL`  | 1     | Säljposition (kort)                  |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# Åtkomst till enum-värden
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** alla strömmande `MT5Account`-metoder har inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_stream_with_reconnect`.
* **Asynkron generator:** metoden returnerar en asynkron generator - använd `async for` för att konsumera data.
* **Pollingintervall:** välj intervall efter dina behov - kortare intervall = tätare uppdateringar men högre belastning.
* **Ignorera tomma:** ange `ignore_empty=True` för att hoppa över uppdateringar när inget har ändrats (rekommenderas).
* **Tre listor:** varje uppdatering innehåller `new_positions`, `updated_positions` och `deleted_positions`.
* **Kontoinformation:** varje uppdatering inkluderar kontots aktuella saldo, equity och marginal.
* **Resurshantering:** avbryt alltid strömmar när du är klar för att frigöra resurser.

---

## 🔗 Användningsexempel

### 1) Övervaka P&L för alla positioner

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
        # Fråga var 500:e ms, hoppa över tomma uppdateringar
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Nya positioner
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] Position #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Uppdaterade positioner (vinst ändrad)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] Position #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Stängda positioner
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] Position #{pos.ticket} ({pos.position_symbol}): "
                          f"Slutlig P&L={pos.profit:.2f}")

            # Kontosammanfattning
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] Saldo={acc.balance:.2f}, "
                      f"Equity={acc.equity:.2f}, Vinst={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("Stoppar strömmen...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) P&L-panel för totalt resultat i realtid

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

    # Följ alla positioner
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # Lägg till nya positioner
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Uppdatera befintliga positioner
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Ta bort stängda positioner
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # Beräkna total P&L
            total_profit = sum(profit for _, profit in positions.values())

            # Visa panelen
            print("\033[2J\033[H")  # Rensa skärmen
            print("=" * 60)
            print(f"P&L-PANEL I REALTID")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"Saldo:  ${acc.balance:,.2f}")
                print(f"Equity:   ${acc.equity:,.2f}")
                print(f"Marginal:   ${acc.margin:,.2f}")
                print(f"Fri:     ${acc.free_margin:,.2f}")
                print(f"Vinst:   ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nÖppna positioner: {len(positions)}")
            print(f"Total P&L: ${total_profit:,.2f}\n")

            # Visa enskilda positioner
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nStoppar panelen...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) Automatisk stop-loss vid vinstmål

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
            # Kontrollera uppdaterade positioner mot vinstmål
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] Vinst uppnådd för #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Stäng positionen
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # Stäng allt
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Framgång
                        print(f"[SUCCESS] Position #{pos.ticket} stängd")
                    else:
                        print(f"[FAILED] Kunde inte stänga #{pos.ticket}: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nStoppar automatisk TP...")

    finally:
        await account.channel.close()

# Stäng positioner när de når $100 i vinst
asyncio.run(auto_take_profit(100.0))
```

### 4) Skydd med förlustgräns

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
            # Kontrollera efter orimliga förluster
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] Förlustgräns överskriden för #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Nödstängning
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # Tillåt högre slippage vid nödfall
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] Position #{pos.ticket} stängd")
                    else:
                        print(f"[FAILED] Kunde inte stänga: {result.error.description}")

    except KeyboardInterrupt:
        print("\nStoppar förlustskydd...")

    finally:
        await account.channel.close()

# Stäng positioner när de förlorar mer än $50
asyncio.run(loss_limit_protection(-50.0))
```

### 5) Spårare för P&L-statistik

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

    # Statistiklagring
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

            # Lägg till nya positioner
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # Uppdatera statistik
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # Markera borttagna positioner
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # Skriv ut statistik
        print("\n" + "=" * 70)
        print("P&L-STATISTIKRAPPORT")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "STÄNGD" if s.get('closed') else "ÖPPEN"
            print(f"\nPosition #{ticket} ({s['symbol']}) - {status}")
            print(f"  Max vinst:    ${s['max_profit']:>10,.2f}")
            print(f"  Max förlust:      ${s['max_loss']:>10,.2f}")
            print(f"  Uppdateringar:       {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  Slutlig P&L:     ${s['final_profit']:>10,.2f}")
            else:
                print(f"  Aktuell P&L:   ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Följ statistik i 5 minuter
asyncio.run(track_pnl_stats(300))
```

### 6) Varning för kontots totala vinst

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

                # Kontrollera om målet är uppnått
                if total_profit >= target and not alerted:
                    print(f"\n[MÅL UPPNÅTT]")
                    print(f"Kontots totala vinst: ${total_profit:.2f}")
                    print(f"Saldo: ${update.account_info.balance:.2f}")
                    print(f"Equity: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # Visa förlopp
                progress = (total_profit / target) * 100
                print(f"\rVinst: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% av målet)", end="")

    except KeyboardInterrupt:
        print("\nStoppar varning...")

    finally:
        await account.channel.close()

# Varna när total vinst når $500
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 Se även

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Hämta fullständiga positionsdetaljer (ögonblicksbild)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - Stäng positioner
* [OnSymbolTick](./on_symbol_tick.md) - Strömma prisuppdateringar
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Hämta kontoinformation (ögonblicksbild)

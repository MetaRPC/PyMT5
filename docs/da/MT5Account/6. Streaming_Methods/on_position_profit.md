# Stream realtids-positions-profit/tab

> **Anmodning:** abonner på realtids-profit/tab-opdateringer for åbne positioner.

**API-information:**

* **Python API:** `MT5Account.on_position_profit(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.SubscriptionService`
* **Proto-definition:** `OnPositionProfit` (defineret i `mt5-term-api-subscriptions.proto`)

### RPC

* **Service:** `mt5_term_api.SubscriptionService`
* **Metode:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **Lav-niveau-klient (genereret):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 Kun det væsentlige

* **Hvad det er.** Periodisk stream af positions-profit/tab-opdateringer.
* **Hvorfor du har brug for det.** Overvåg P&L, implementér stop-loss-logik, følg kontoens performance.
* **Periodiske opdateringer.** Opdateringer sendes med angivne intervaller (f.eks. hver 500 ms).

---

## 🎯 Formål

Brug det til at:

* Overvåge realtids-profit/tab for åbne positioner
* Implementere dynamisk stop-loss- og take-profit-logik
* Følge kontoens performance i realtid
* Opsætte profit/tab-alarmer
* Bygge realtids-P&L-dashboards
* Registrere positionsændringer øjeblikkeligt

---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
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
        Abonnerer på realtids-profit-opdateringer for åbne positioner.

        Yields:
            OnPositionProfitData: Profit-opdateringsdata.
        """
```

**Request message:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
  bool ignore_empty_data = 2;           // Skip frames with no changes (default: true)
}
```

---

## 🔽 Input

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Interval i millisekunder til at polle serveren|
| `ignore_empty`       | `bool`                         | Spring frames uden ændring over (default: True)|
| `cancellation_event` | `Optional[asyncio.Event]`      | Event til at annullere streaming (valgfri)    |

---

## ⬆️ Output - Async Generator

Returnerer en async generator, der yielder `OnPositionProfitData`-objekter.

**OnPositionProfitData-felter:**

| Felt                          | Type                                   | Beskrivelse                          |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | Opdateringstype                      |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| Nyligt åbnede positioner             |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| Positioner med profit-ændringer      |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| Lukkede positioner                   |
| `account_info`                | `OnEventAccountInfo`                   | Aktuel kontoinformation              |
| `terminal_instance_guid_id`   | `str`                                  | Terminal-instans-identifikator       |

**OnPositionProfitPositionInfo-felter:**

| Felt              | Type     | Beskrivelse                              |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | Positionsindeks i listen                 |
| `ticket`          | `uint64` | Positions-ticket-nummer                  |
| `profit`          | `double` | Aktuel profit/tab                        |
| `position_symbol` | `string` | Handelssymbol                            |

**OnEventAccountInfo-felter:**

| Felt              | Type     | Beskrivelse                              |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | Kontosaldo                               |
| `equity`          | `double` | Kontoens egenkapital                     |
| `profit`          | `double` | Total profit                             |
| `margin`          | `double` | Brugt margin                             |
| `margin_free`     | `double` | Fri margin                               |

**Position type enum (SUB_ENUM_POSITION_TYPE):**

| Name                      | Value | Beskrivelse                          |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | Buy-position (long)                  |
| `SUB_POSITION_TYPE_SELL`  | 1     | Sell-position (short)                |

**Anvendelse:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# Tilgå enum-værdier
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 Noter & tips

* **Automatisk genopkobling:** Alle `MT5Account`-streaming-metoder har indbygget beskyttelse mod forbigående gRPC-errors med automatisk genopkobling via `execute_stream_with_reconnect`.
* **Async generator:** Metoden returnerer en async generator - brug `async for` til at forbruge data.
* **Polling-interval:** Vælg interval efter dine behov - kortere intervaller = hyppigere opdateringer, men højere belastning.
* **Ignore empty:** Sæt `ignore_empty=True` for at springe opdateringer over, når intet er ændret (anbefales).
* **Tre lister:** Hver opdatering indeholder `new_positions`, `updated_positions` og `deleted_positions`.
* **Kontoinfo:** Hver opdatering inkluderer aktuel kontosaldo, egenkapital og margin.
* **Resource-håndtering:** Annuller altid streams, når du er færdig, for at frigøre resources.

---

## 🔗 Anvendelseseksempler

### 1) Overvåg P&L for alle positioner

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
        # Poll hver 500 ms, spring tomme opdateringer over
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Nye positioner
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NY] Position #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Opdaterede positioner (profit ændret)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[OPDATERING] Position #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Lukkede positioner
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[LUKKET] Position #{pos.ticket} ({pos.position_symbol}): "
                          f"Endelig P&L={pos.profit:.2f}")

            # Kontooversigt
            if update.account_info:
                acc = update.account_info
                print(f"[KONTO] Saldo={acc.balance:.2f}, "
                      f"Egenkapital={acc.equity:.2f}, Profit={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("Stopper stream...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) Realtids-dashboard over total P&L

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

    # Følg alle positioner
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # Tilføj nye positioner
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Opdatér eksisterende positioner
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Fjern lukkede positioner
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # Beregn total P&L
            total_profit = sum(profit for _, profit in positions.values())

            # Vis dashboard
            print("\033[2J\033[H")  # Ryd skærm
            print("=" * 60)
            print(f"REALTIDS-P&L-DASHBOARD")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"Saldo:    ${acc.balance:,.2f}")
                print(f"Egenkapital: ${acc.equity:,.2f}")
                print(f"Margin:   ${acc.margin:,.2f}")
                print(f"Fri:      ${acc.free_margin:,.2f}")
                print(f"Profit:   ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nÅbne positioner: {len(positions)}")
            print(f"Total P&L: ${total_profit:,.2f}\n")

            # Vis individuelle positioner
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nStopper dashboard...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) Automatisk stop-loss ved profitmål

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
            # Tjek opdaterede positioner for profitmål
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[MÅL] Profit nået for #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Luk position
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # Luk alt
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Succes
                        print(f"[SUCCES] Position #{pos.ticket} lukket")
                    else:
                        print(f"[MISLYKKET] Kunne ikke lukke #{pos.ticket}: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nStopper auto TP...")

    finally:
        await account.channel.close()

# Luk positioner, når de når $100 i profit
asyncio.run(auto_take_profit(100.0))
```

### 4) Beskyttelse mod tabsgrænse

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
            # Tjek for overdrevne tab
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[ADVARSEL] Tabsgrænse overskredet for #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Nødlukning
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # Tillad højere slippage ved nødsituation
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[NØD] Position #{pos.ticket} lukket")
                    else:
                        print(f"[MISLYKKET] Kunne ikke lukke: {result.error.description}")

    except KeyboardInterrupt:
        print("\nStopper tabsbeskyttelse...")

    finally:
        await account.channel.close()

# Luk positioner, når de taber mere end $50
asyncio.run(loss_limit_protection(-50.0))
```

### 5) Tracker for P&L-statistik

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

    # Opbevaring af statistik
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

            # Tilføj nye positioner
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # Opdatér statistik
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # Markér slettede positioner
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # Udskriv statistik
        print("\n" + "=" * 70)
        print("RAPPORT OVER P&L-STATISTIK")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "LUKKET" if s.get('closed') else "ÅBEN"
            print(f"\nPosition #{ticket} ({s['symbol']}) - {status}")
            print(f"  Maks. profit:  ${s['max_profit']:>10,.2f}")
            print(f"  Maks. tab:     ${s['max_loss']:>10,.2f}")
            print(f"  Opdateringer:  {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  Endelig P&L:   ${s['final_profit']:>10,.2f}")
            else:
                print(f"  Aktuel P&L:    ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Følg statistik i 5 minutter
asyncio.run(track_pnl_stats(300))
```

### 6) Alarm ved total kontoprofit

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

                # Tjek om målet er nået
                if total_profit >= target and not alerted:
                    print(f"\n[MÅL NÅET]")
                    print(f"Total kontoprofit: ${total_profit:.2f}")
                    print(f"Saldo: ${update.account_info.balance:.2f}")
                    print(f"Egenkapital: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # Vis fremskridt
                progress = (total_profit / target) * 100
                print(f"\rProfit: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% af mål)", end="")

    except KeyboardInterrupt:
        print("\nStopper alarm...")

    finally:
        await account.channel.close()

# Alarmér, når total profit når $500
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 Se også

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Hent fulde positionsdetaljer (øjebliksbillede)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - Luk positioner
* [OnSymbolTick](./on_symbol_tick.md) - Stream prisopdateringer
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Hent kontoinfo (øjebliksbillede)

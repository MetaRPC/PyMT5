# Stream sanntids gevinst/tap for posisjoner

> **Forespørsel:** abonner på sanntidsoppdateringer av gevinst/tap for åpne posisjoner.

**API-informasjon:**

* **Python API:** `MT5Account.on_position_profit(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.SubscriptionService`
* **Proto-definisjon:** `OnPositionProfit` (definert i `mt5-term-api-subscriptions.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.SubscriptionService`
* **Metode:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **Lavnivåklient (generert):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 Det viktigste

* **Hva det er.** Periodisk stream av oppdateringer for gevinst/tap på posisjoner.
* **Hvorfor du trenger det.** Overvåk P&L, lag stop-loss-logikk, følg kontoytelse.
* **Periodiske oppdateringer.** Oppdateringer sendes med angitt intervall (f.eks. hvert 500 ms).

---

## 🎯 Formål

Bruk den til å:

* Overvåke sanntids gevinst/tap for åpne posisjoner
* Lage dynamisk stop-loss- og take-profit-logikk
* Følge kontoytelse i sanntid
* Sette opp varsler for gevinst/tap
* Bygge sanntids P&L-dashbord
* Oppdage posisjonsendringer med en gang

---

## 📚 Veiledning

For en detaljert linje-for-linje-forklaring med eksempler, se:
**[OnPositionProfit - Slik virker det](../HOW_IT_WORK/6.%20Streaming_Methods_HOW/on_position_profit_HOW.md)**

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
        Abonnerer på sanntidsoppdateringer av resultat for åpne posisjoner.

        Gir:
            OnPositionProfitData: Data for resultatoppdatering.
        """
```

**Forespørselsmelding:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Avspørringsintervall i millisekunder
  bool ignore_empty_data = 2;           // Hopp over rammer uten endringer (standard: true)
}
```

---

## 🔽 Inndata

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Intervall i millisekunder for å spørre serveren |
| `ignore_empty`       | `bool`                         | Hopp over rammer uten endring (standard: True) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Hendelse for å avbryte strømming (valgfritt)  |

---

## ⬆️ Utdata - async-generator

Returnerer en async-generator som gir `OnPositionProfitData`-objekter.

**Felt i OnPositionProfitData:**

| Felt                          | Type                                   | Beskrivelse                          |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | Oppdateringstype                     |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| Nylig åpnede posisjoner              |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| Posisjoner med endret resultat       |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| Lukkede posisjoner                   |
| `account_info`                | `OnEventAccountInfo`                   | Gjeldende kontoinformasjon           |
| `terminal_instance_guid_id`   | `str`                                  | Identifikator for terminalinstans    |

**Felt i OnPositionProfitPositionInfo:**

| Felt              | Type     | Beskrivelse                              |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | Posisjonsindeks i listen                 |
| `ticket`          | `uint64` | Posisjonens ticket-nummer                |
| `profit`          | `double` | Gjeldende gevinst/tap                    |
| `position_symbol` | `string` | Handelssymbol                            |

**Felt i OnEventAccountInfo:**

| Felt              | Type     | Beskrivelse                              |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | Kontosaldo                               |
| `equity`          | `double` | Kontoens egenkapital                     |
| `profit`          | `double` | Totalt resultat                          |
| `margin`          | `double` | Brukt margin                             |
| `margin_free`     | `double` | Fri margin                               |

**Enum for posisjonstype (SUB_ENUM_POSITION_TYPE):**

| Navn                      | Verdi | Beskrivelse                          |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | Kjøpsposisjon (long)                 |
| `SUB_POSITION_TYPE_SELL`  | 1     | Salgsposisjon (short)                |

**Bruk:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# Hent enum-verdier
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Alle strømmemetoder i `MT5Account` har innebygd beskyttelse mot forbigående gRPC-feil, med automatisk ny tilkobling via `execute_stream_with_reconnect`.
* **Async-generator:** Metoden returnerer en async-generator - bruk `async for` for å konsumere data.
* **Avspørringsintervall:** Velg intervall etter behov - kortere intervall = hyppigere oppdateringer, men høyere last.
* **Ignorer tomme:** Sett `ignore_empty=True` for å hoppe over oppdateringer når ingenting er endret (anbefalt).
* **Tre lister:** Hver oppdatering inneholder `new_positions`, `updated_positions` og `deleted_positions`.
* **Kontoinfo:** Hver oppdatering inkluderer gjeldende saldo, egenkapital og margin.
* **Ressursstyring:** Avbryt alltid streamer når du er ferdig, slik at ressurser frigjøres.

---

## 🔗 Brukseksempler

### 1) Overvåk P&L for alle posisjoner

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
        # Spør hvert 500 ms, hopp over tomme oppdateringer
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Nye posisjoner
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] Posisjon #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Oppdaterte posisjoner (resultatet er endret)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] Posisjon #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Lukkede posisjoner
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] Posisjon #{pos.ticket} ({pos.position_symbol}): "
                          f"Endelig P&L={pos.profit:.2f}")

            # Kontosammendrag
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] Saldo={acc.balance:.2f}, "
                      f"Egenkapital={acc.equity:.2f}, Resultat={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("Stopper stream...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) Sanntids dashbord for total P&L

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

    # Følg alle posisjoner
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # Legg til nye posisjoner
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Oppdater eksisterende posisjoner
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Fjern lukkede posisjoner
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # Beregn total P&L
            total_profit = sum(profit for _, profit in positions.values())

            # Vis dashbord
            print("\033[2J\033[H")  # Tøm skjermen
            print("=" * 60)
            print(f"SANNTIDS P&L-DASHBORD")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"Saldo:  ${acc.balance:,.2f}")
                print(f"Egenkapital:   ${acc.equity:,.2f}")
                print(f"Margin:   ${acc.margin:,.2f}")
                print(f"Fri:     ${acc.free_margin:,.2f}")
                print(f"Resultat:   ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nÅpne posisjoner: {len(positions)}")
            print(f"Total P&L: ${total_profit:,.2f}\n")

            # Vis enkeltposisjoner
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nStopper dashbord...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) Automatisk take-profit ved resultatmål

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
            # Sjekk oppdaterte posisjoner mot resultatmålet
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] Resultatmål nådd for #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Lukk posisjonen
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # Lukk alt
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Suksess
                        print(f"[SUCCESS] Posisjon #{pos.ticket} lukket")
                    else:
                        print(f"[FAILED] Kunne ikke lukke #{pos.ticket}: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nStopper automatisk TP...")

    finally:
        await account.channel.close()

# Lukk posisjoner når de når $100 i gevinst
asyncio.run(auto_take_profit(100.0))
```

### 4) Beskyttelse mot tapsgrense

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
            # Sjekk etter for store tap
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] Tapsgrensen er overskredet for #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Nødlukking
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # Tillat høyere slippage ved nød
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] Posisjon #{pos.ticket} lukket")
                    else:
                        print(f"[FAILED] Kunne ikke lukke: {result.error.description}")

    except KeyboardInterrupt:
        print("\nStopper tapsbeskyttelse...")

    finally:
        await account.channel.close()

# Lukk posisjoner når de taper mer enn $50
asyncio.run(loss_limit_protection(-50.0))
```

### 5) Sporing av P&L-statistikk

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

    # Lagring av statistikk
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

            # Legg til nye posisjoner
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # Oppdater statistikk
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # Merk slettede posisjoner
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # Skriv ut statistikk
        print("\n" + "=" * 70)
        print("RAPPORT FOR P&L-STATISTIKK")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "LUKKET" if s.get('closed') else "ÅPEN"
            print(f"\nPosisjon #{ticket} ({s['symbol']}) - {status}")
            print(f"  Maks gevinst:    ${s['max_profit']:>10,.2f}")
            print(f"  Maks tap:      ${s['max_loss']:>10,.2f}")
            print(f"  Oppdateringer:       {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  Endelig P&L:     ${s['final_profit']:>10,.2f}")
            else:
                print(f"  Gjeldende P&L:   ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Følg statistikk i 5 minutter
asyncio.run(track_pnl_stats(300))
```

### 6) Varsel for totalt kontoresultat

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

                # Sjekk om målet er nådd
                if total_profit >= target and not alerted:
                    print(f"\n[TARGET REACHED]")
                    print(f"Totalt kontoresultat: ${total_profit:.2f}")
                    print(f"Saldo: ${update.account_info.balance:.2f}")
                    print(f"Egenkapital: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # Vis fremdrift
                progress = (total_profit / target) * 100
                print(f"\rResultat: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% av målet)", end="")

    except KeyboardInterrupt:
        print("\nStopper varsel...")

    finally:
        await account.channel.close()

# Varsle når totalt resultat når $500
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 Se også

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Hent full posisjonsdetaljer (øyeblikksbilde)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - Lukk posisjoner
* [OnSymbolTick](./on_symbol_tick.md) - Stream prisoppdateringer
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Hent kontoinfo (øyeblikksbilde)

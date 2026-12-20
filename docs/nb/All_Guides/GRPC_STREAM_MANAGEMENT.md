# Guide til gRPC-strøm og abonnementsstyring

> **Komplett guide** til sanntidsabonnement i PyMT5

Dette dokumentet dekker:

- ✅ **Hvordan du abonnerer riktig** på markedsdatastrømmer
- ✅ **Hvordan du stopper abonnement** uten ressurslekkasjer
- ✅ **Vanlige mønstre** fra enkle til avanserte
- ✅ **Arkitektur** og innebygde sikkerhetsmekanismer
- ✅ **Feilsøking** og beste praksis

---

## Innhold

1. [Hurtigstart – enkelt abonnement](#hurtigstart-enkelt-abonnement)
2. [Tilgjengelige strømmemetoder](#tilgjengelige-strmmemetoder)
3. [Komplette mønstre (enkle → avanserte)](#komplette-mnstre-enkle-avanserte)
4. [Problem: hvorfor strømmer trenger styring](#problem-hvorfor-strmmer-trenger-styring)
5. [Løsninger og beste praksis](#lsninger-og-beste-praksis)
6. [Avanserte eksempler med enums](#avanserte-eksempler-med-enums)
7. [Flere samtidige strømmer](#flere-samtidige-strmmer)
8. [Arkitektur og sikkerhet](#arkitekturmerknader)
9. [Feilsøking](#feilsking-og-async-oppgavelekkasjer)

---

## Hurtigstart – enkelt abonnement

### 1️⃣ Enkleste mønster (automatisk timeout)

**Bruk asyncio.wait_for** – stopper automatisk når tiden er ute:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Sett opp tilkoblingen
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ Stream i 10 sekunder – stopper automatisk!
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("Strømmen er ferdig")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved frakobling: {e}")

asyncio.run(main())
```

**Når du bør bruke det:** Raske eksempler, testing, korte overvåkingsøkter

---

### 2️⃣ Mønster med manuell styring

**For full kontroll** – du bestemmer når det skal stoppe:

```python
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

    # ✅ Opprett avbrytelseshendelse
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Pris: {tick.bid:.5f}")

    # Start overvåking i bakgrunnen
    monitor_task = asyncio.create_task(monitor_prices())

    # ... gjør annet arbeid ...

    # Stopp når det trengs
    await asyncio.sleep(5)
    cancel_event.set()  # Signaliser at strømmen skal stoppe
    await asyncio.sleep(0.5)  # Gi strømmen tid til å rydde opp

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Advarsel ved frakobling: {e}")

asyncio.run(main())
```

**Når du bør bruke det:** Langvarig overvåking, bakgrunnstjenester, produksjonsapplikasjoner

---

## Tilgjengelige strømmemetoder

### MT5Account (lavnivåstrømmer)

Alle strømmemetoder returnerer **async-generatorer** som gir dataobjekter.

| Metode | Beskrivelse | Returnerer (async-generator) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | Sanntids pristick for symboler | `OnSymbolTickData` |
| `on_trade()` | Handelshendelser (ordrer utført, endret osv.) | `OnTradeData` |
| `on_position_profit()` | Oppdateringer av posisjons-P&L | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | Ticket for ordrer/posisjoner | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | Lavnivå handelstransaksjonshendelser | `OnTradeTransactionData` |

**Alle støtter parameteren `cancellation_event` for kontrollert stopp!**

**Dokumentasjon:**

- [Oversikt over strømmemetoder](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**Eksempler:**

- `examples/1_lowlevel/03_streaming_methods.py` – lavnivå strømmeeksempler

- `examples/2_service/05_service_streaming.py` – strømmeeksempler på mellomnivå

---

## Komplette mønstre (enkle → avanserte)

### Mønster 1: Raskt eksempel (5–10 sekunder)

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def quick_stream_example():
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
        # ✅ Automatisk timeout – perfekt for testing
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"Tick #{count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved frakobling: {e}")

asyncio.run(quick_stream_example())
# Stopper automatisk etter 5 tick eller 10 sekunder ✅
```

---

### Mønster 2: Hendelsesbegrenset strømming

```python
async def event_limited_streaming():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()
    max_events = 100
    count = 0

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            tick = tick_data.symbol_tick
            print(f"[{count}] {tick.symbol}: {tick.bid:.5f}")

            if count >= max_events:
                print(f"Maks antall hendelser ({max_events}) nådd – stopper")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Vent på kontrollert opprydding
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved frakobling: {e}")

asyncio.run(event_limited_streaming())
```

---

### Mønster 3: Stopp etter betingelse

```python
async def condition_based_stop():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    try:
        # ✅ Stopp når en bestemt betingelse er oppfylt
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Pris: {tick.bid:.5f}")

            # Stopp hvis prisen krysser terskelen
            if tick.bid > 1.10000:
                print("Målprisen er nådd!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved frakobling: {e}")

asyncio.run(condition_based_stop())
```

---

### Mønster 4: Bakgrunnstjeneste med manuell styring

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """Start overvåking i bakgrunnen"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """Intern overvåkingsløkke"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """Behandle hver tick"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # Din logikk her...

    async def stop(self):
        """Stopp overvåkingen kontrollert"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Gi tid til opprydding
            await self.task

# Bruk:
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

    monitor = PriceMonitor(account)
    await monitor.start(["EURUSD", "GBPUSD"])

    print("Overvåker... Trykk Ctrl+C for å stoppe")
    await asyncio.sleep(30)  # Overvåk i 30 sekunder

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Advarsel ved frakobling: {e}")

asyncio.run(main())
```

---

## Problem: hvorfor strømmer trenger styring

Når du arbeider med gRPC-strøm i PyMT5, er det avgjørende å forstå strømmens livssyklus:

**Strømabonnement** (`on_symbol_tick`, `on_trade` osv.) er **aktive async-oppgaver med nettverkstilkoblinger** som fortsetter å kjøre til de stoppes eksplisitt.

---

## Forklaring av problemet

### Hva som skjer uten riktig opprydding

```python
# ❌ DÅRLIG: Strømmen fortsetter å kjøre i det uendelige
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ PROBLEM: Strømmen kjører fortsatt i bakgrunnen!
                   # ❌ PROBLEM: gRPC-tilkoblingen er ikke lukket!

    # ❌ Strømmen fortsetter å bruke ressurser
    # ❌ Nettverkstilkoblingen forblir åpen
    # ❌ Minnet hoper seg gradvis opp
```

**Resultat:**

- Async-oppgaven i bakgrunnen fortsetter å bruke ressurser
- MT5-terminalen fortsetter å sende oppdateringer
- **Async-oppgavelekkasje** – oppgaver hoper seg opp i hendelsesløkken
- Nettverkstilkoblingen forblir åpen
- Flere forlatte strømmer = **alvorlig ressurslekkasje**

---

## Løsninger og beste praksis

## Løsning 1: Bruk alltid cancellation_event ✅

### Mønster 1: Opprett cancellation_event tidlig

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ KRITISK: Opprett avbrytelseshendelse
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ Send til strømmen
        ):
            tick = tick_data.symbol_tick
            print(f"Pris: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ RIKTIG: Signaliser at den skal stoppe
                break

    finally:
        # ✅ KRITISK: Gi strømmen tid til å rydde opp
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved frakobling: {e}")

asyncio.run(proper_cancellation())
```

### Mønster 2: Timeout med asyncio.wait_for

```python
async def timeout_pattern():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async def stream_with_limit():
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                print(f"Pris: {tick_data.symbol_tick.bid:.5f}")

        # ✅ Stopper automatisk etter 30 sekunder
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Strømmen nådde timeout")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved frakobling: {e}")

asyncio.run(timeout_pattern())
```

---

## Løsning 2: Rydd alltid opp i finally-blokken ✅

**KRITISK:** Koble alltid fra og vent på at strømmen rydder opp

### ✅ RIKTIG – riktig opprydding

```python
async def proper_cleanup():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Behandle data...
            pass

    finally:
        # ✅ KRITISK: Riktig oppryddingsrekkefølge
        # Steg 1: Signaliser at alle strømmer skal stoppe
        cancel_event.set()

        # Steg 2: Vent på kontrollert opprydding (0,5–1,0 sekunder)
        await asyncio.sleep(0.5)

        # Steg 3: Lukk gRPC-kanalen
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved frakobling: {e}")

asyncio.run(proper_cleanup())
```

---

## Vanlige strømmefeil

### ❌ Feil 1: Ingen avbrytelseshendelse

```python
# ❌ FEIL: Ingen måte å stoppe strømmen kontrollert på
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # Hvis du vil stoppe – DU KAN IKKE stoppe kontrollert!
```

**Løsning:**
```python
# ✅ RIKTIG: Kan stoppe kontrollert når som helst
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # Nå kan du kalle cancel_event.set() for å stoppe
```

---

### ❌ Feil 2: Break uten opprydding

```python
# ❌ FEIL: Break rydder ikke opp ressurser
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Strømmen kjører fortsatt!

    # ❌ Ingen opprydding – ressurser lekker!
```

**Løsning:**
```python
# ✅ RIKTIG: Riktig opprydding i finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            if some_condition:
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # ✅ Tid til opprydding
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved frakobling: {e}")
```

---

### ❌ Feil 3: Ingen disconnect

```python
# ❌ FEIL: Kanalen lukkes aldri
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # Behandle...
        pass

    # ❌ Glemte å koble fra – tilkoblingslekkasje!
```

**Løsning:**
```python
# ✅ RIKTIG: Koble alltid fra i finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Behandle...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ KRITISK: lukker gRPC-kanalen
```

---

## Avanserte eksempler med enums

### Eksempel 1: Filtrer handelshendelser etter type

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    Overvåk handelshendelser og filtrer etter type med protobuf-enums.
    Viser hvordan du arbeider med SUB_ENUM_TRADE_TRANSACTION_TYPE.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Bruker protobuf-enums til filtrering
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("Overvåker handelstransaksjoner (filtrert etter type)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ Filtrer etter transaksjonstype med enums
                if tx.type == ORDER_ADD:
                    print(f"[NY ORDRE] Ticket={tx.order_ticket}, Symbol={tx.symbol}, "
                          f"Pris={tx.price:.5f}, Volum={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ORDRE SLETTET] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[NY HANDEL] Handel={tx.deal_ticket}, Ordre={tx.order_ticket}, "
                          f"Symbol={tx.symbol}, Pris={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved frakobling: {e}")

asyncio.run(filter_trade_events())
```

---

### Eksempel 2: Sorter og filtrer posisjoner etter gevinst

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    Overvåk posisjonsgevinst og sorter etter P&L.
    Viser avansert databehandling med strømming.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("Overvåker posisjoner (sortert etter gevinst)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ Samle alle oppdaterte posisjoner
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ Sorter etter gevinst (synkende – vinnerne først)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[OPPDATERING] Totalt antall posisjoner: {len(positions_sorted)}")
            print(f"{'Symbol':<10} {'Ticket':<10} {'Gevinst':<12} {'Status':<10}")
            print("-" * 60)

            # ✅ Vis de 5 beste vinnerne og de 5 største taperne
            for pos in positions_sorted[:5]:  # Topp 5 vinnere
                status = "✅ GEVINST" if pos.profit > 0 else "❌ TAP"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... midtposisjoner utelatt ...")

            for pos in positions_sorted[-5:]:  # Topp 5 tapere
                status = "✅ GEVINST" if pos.profit > 0 else "❌ TAP"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ Beregn statistikk
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"Total P&L: {total_profit:+.2f} | Vinnere: {winners} | Tapere: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved frakobling: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### Eksempel 3: Filtrer ordrer etter tilstand og type

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    Overvåk handelshendelser og filtrer ordrer etter tilstand og type.
    Viser kompleks filtrering med flere enums.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Definer enum-verdier for filtrering
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Overvåker ventende ordrer (filtrert etter tilstand)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ Behandle nye ordrer – filtrer bare ventende limit-ordrer
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[NY VENTENDE] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ Behandle ordrer med endret tilstand – vis bare utfylte eller kansellerte
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[UTFYLT] Ordre #{current.ticket} ble utfylt: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[KANSELLERT] Ordre #{current.ticket} ble kansellert: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved frakobling: {e}")

asyncio.run(filter_orders_by_state())
```

---

### Eksempel 4: Samle tick fra flere symboler og sorter

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    Samle tick fra flere symboler og sorter etter spread.
    Viser avansert databehandling med flere symboler.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Spor siste tick for hvert symbol
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"Overvåker {len(symbols)} symboler, sorterer etter spread...")
        print("-" * 80)

        update_interval = 5  # Skriv ut sorterte resultater hver 5. tick
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ Oppdater siste tick for symbolet
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ Hver N. tick: vis sortert sammendrag
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Tick-sammendrag (sortert etter spread):")
                print("-" * 80)
                print(f"{'Rang':<6} {'Symbol':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # ✅ Beregn spreads og sorter
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # Sorter etter spread (stigende – trangest først)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ Vis sorterte resultater
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # For par med 4 sifre
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"Totalt mottatte tick: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved frakobling: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## Flere samtidige strømmer

### Eksempel: Kjør flere strømmer samtidig

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    Kjør flere strømmemetoder samtidig.
    Viser riktig styring av flere strømmer.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ Én avbrytelseshendelse for ALLE strømmer
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Overvåk tick-data"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[TICK ERROR] {e}")

    async def stream_trades():
        """Overvåk handelshendelser"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] Hendelse mottatt: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE ERROR] {e}")

    async def stream_profits():
        """Overvåk posisjonsgevinst"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] {total_positions} posisjoner oppdatert")
        except Exception as e:
            print(f"[PROFIT ERROR] {e}")

    async def auto_stop(duration: float):
        """Stopp automatisk etter varigheten"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] Stopper automatisk etter {duration} sekunder...")
        cancel_event.set()

    try:
        print("Starter flere samtidige strømmer...")
        print("-" * 60)

        # ✅ Kjør alle strømmer samtidig
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Stopp alle etter 30 sekunder
        )

    finally:
        # ✅ Sørg for at avbrytelseshendelsen er satt
        cancel_event.set()

        # ✅ Vent til alle strømmer har ryddet opp
        await asyncio.sleep(0.5)

        # ✅ Koble fra (lukker kanalen)
        try:
            await account.disconnect()
            print("[DONE] Alle strømmer stoppet kontrollert")
        except Exception as e:
            print(f"⚠️  Advarsel ved frakobling: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## Arkitekturmerknader

### Hvordan Python-strømming virker i MT5Account

**🔑 Kritisk forståelse:**

**ALLE strømmemetoder** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) bruker internt **samme skjulte mekanisme**: `execute_stream_with_reconnect`.

Derfor:
- While-løkkens oppførsel gjelder **ALLE** strømmeoperasjoner
- Mekanismen med `cancellation_event` kreves for **ALLE** strømmemetoder
- Reglene for ressursopprydding er **identiske** for alle strømmeoperasjoner

**Brukere ser ikke dette direkte** – når du kaller `account.on_symbol_tick()`, kaller den internt `execute_stream_with_reconnect`, som inneholder den uendelige løkken for ny tilkobling.

**Dataflyt:**

```
Brukerkode (async for-løkke)
    ↓
Async-generator (gir data)
    ↓
execute_stream_with_reconnect (async-oppgave i bakgrunnen)
    ↓
gRPC ClientStream
    ↓
Nettverk (til MT5-terminalen)
```

**Forplantning av avbrytelse:**
```
Brukerkode → cancellation_event → async-generator → gRPC-kall → Nettverk
```

**Når du setter cancellation_event:**

1. Brukeren kaller `cancel_event.set()` i koden sin
2. While-løkken sjekker betingelsen ved neste iterasjon:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # Etter .set() → begge betingelser False → løkken STOPPER
   ```
3. Gjeldende iterasjon fullføres (async for gir siste data)
4. `finally`-blokken kjøres → `stream.cancel()` lukker gRPC-strømmen ✅
5. Løkken brytes (ingen nye strømmer opprettes)
6. Nettverkstilkoblingen lukkes
7. Ressurser frigjøres ✅

**Nøkkelinnsikt:** While-løkken sjekker `cancellation_event.is_set()` **ved hver iterasjon**. Et kall til `.set()` får løkken til å avslutte etter at gjeldende strøm er ferdig.

### Oppryddingsmekanisme i MT5Account

⚠️ **Viktig:** Denne mekanismen er **intern for ALLE strømmemetoder**. Når du kaller en strømmemetode (`on_symbol_tick`, `on_trade` osv.), bruker du i praksis `execute_stream_with_reconnect` bak kulissene.

Metoden `execute_stream_with_reconnect` har innebygd logikk for ny tilkobling med automatisk strømopprydding:

```python
# I MT5Account (ekte struktur)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ KRITISK: Uendelig løkke for ny tilkobling
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # Gi data til brukeren
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Nettverksfeil → prøv ny tilkobling
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ Lukker ALLTID gjeldende gRPC-strøm

        # Logikk for ny tilkobling
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ Løkken fortsetter → oppretter NY strøm
        else:
            break  # Avslutt bare her
```

**Hva dette betyr:**

✅ **Hva den GJØR:**
- Lukker gjeldende gRPC-strøm automatisk (i `finally`-blokken)
- Håndterer nettverksfeil med automatisk ny tilkobling
- Rydder opp ressurser for hver enkelt strøm

⚠️ **Hva den IKKE gjør:**
- **Stopper løkken for ny tilkobling** uten `cancellation_event`
- **Hindrer at nye strømmer** opprettes

**Kritisk forståelse:**

```python
# ❌ UTEN cancellation_event:
async for tick in account.on_symbol_tick(["EURUSD"]):  # Ingen cancellation_event!
    if count >= 10:
        break  # Brukeren bryter → gjeldende strøm lukkes ✅
                # MEN while-løkken fortsetter → oppretter NY strøm ❌
                # → LEKKASJE: foreldreløs strøm fortsetter å kjøre

# ✅ MED cancellation_event:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # Stopper while-løkken ✅
        break               # Gjeldende strøm lukkes ✅
                            # → RENT: ingen nye strømmer opprettes
```

**Kort sagt:**

- ✅ `stream.cancel()` rydder opp **gjeldende** strøm
- ❌ **Bare** `cancellation_event.set()` stopper **while-løkken for ny tilkobling**
- 🔑 **Slik virker det**: `while cancellation_event is None or not cancellation_event.is_set()` sjekkes ved hver iterasjon
- 🔴 **Uten cancellation_event** → while-betingelsen er alltid True → løkken kjører i det uendelige → **LEKKASJE**
- 🔴 **Med cancellation_event, men uten .set()** → while-betingelsen forblir True → løkken kjører i det uendelige → **LEKKASJE**
- ✅ **Med cancellation_event.set()** → while-betingelsen blir False → løkken stopper → **RENT**
- ✅ **Du MÅ kalle `disconnect()`** for å frigjøre gRPC-tilkoblingen (den lukker kanalen)

---

## Anbefalinger

### ✅ GJØR:

1. **Bruk alltid `cancellation_event`** med strømmemetoder
2. **Kall alltid `cancel_event.set()`** før du avslutter
3. **Bruk alltid `try/finally`-blokker** for opprydding
4. **Vent alltid 0,5–1,0 sekunder** etter at du har satt cancellation_event
5. **Koble alltid fra** i finally-blokken: `await account.disconnect()`
6. **Bruk `asyncio.wait_for()`** for automatisk timeout
7. **Bruk `asyncio.gather()`** for å kjøre flere strømmer samtidig

### ❌ IKKE GJØR:

1. **Start aldri strømming uten cancellation_event**
2. **Bryt aldri ut av løkken uten å sette cancellation_event**
3. **Glem aldri finally-blokken** med oppryddingskode
4. **Hopp aldri over ventetiden** etter avbrytelse
5. **La aldri kanalen stå åpen** etter strømming
6. **Ignorer aldri unntak** fra strømmer

---

## Feilsøking og async-oppgavelekkasjer

### Sjekke oppgavelekkasjer

```python
import asyncio

async def check_task_leaks():
    # Før strømming
    before = len(asyncio.all_tasks())
    print(f"Oppgaver før: {before}")

    # Strømmekoden din her...
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        count = 0
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            if count >= 5:
                break

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved frakobling: {e}")

    # Etter strømming (vent litt på opprydding)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"Oppgaver etter: {after}")
    print(f"Lekkede oppgaver: {after - before}")
    # Bør være 0–1 hvis oppryddingen er riktig

asyncio.run(check_task_leaks())
```

### Feilsøke ventende oppgaver

```python
import asyncio

async def debug_pending_tasks():
    # Hent alle oppgaver
    tasks = asyncio.all_tasks()

    print(f"Totalt ventende oppgaver: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Oppgave {i}: {task.get_name()}")
        print(f"  Korutine: {task.get_coro()}")
        print(f"  Ferdig: {task.done()}")
        if not task.done():
            print(f"  ⚠️  KJØRER FORTSATT!")
        print()
```

### Vanlige lekkasjemønstre

1. **Ikke bruke cancellation_event:**
   ```python
   # ❌ Lekkasje: strømmen stopper aldri
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # Glemte parameteren cancellation_event
       pass
   ```

2. **Ikke sette cancellation_event:**
   ```python
   # ❌ Lekkasje: strømmen fortsetter å kjøre etter break
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # Glemte cancel_event.set()
   ```

3. **Ikke lukke kanalen:**
   ```python
   # ❌ Lekkasje: tilkoblingen forblir åpen
   cancel_event.set()
   await asyncio.sleep(0.5)
   # Glemte await account.disconnect()
   ```

---

## Se også

* **[Oversikt over strømmemetoder](../MT5Account/MT5Account.Master.Overview.md)** – Komplett dokumentasjon for strømmemetoder
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** – Referanse for tick-strømming
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** – Referanse for handelshendelser
* **[Python asyncio-dokumentasjon](https://docs.python.org/3/library/asyncio.html)** – Offisiell asyncio-guide
* **[gRPC Python](https://grpc.io/docs/languages/python/)** – Offisiell gRPC Python-guide

---

**Husk:** Strømmer er kraftige verktøy for sanntids markedsdata, men de krever riktig livssyklusstyring. Mestre cancellation_event, rydd alltid opp i finally-blokker, og strømmekoden din blir robust og uten lekkasjer. God strømming! 🚀

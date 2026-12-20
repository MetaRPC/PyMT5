# Gestionarea fluxurilor și a abonamentelor gRPC

> Ghid de utilizare a abonamentelor la date în timp real în PyMT5.

În acest ghid găsești:

- ✅ Cum te abonezi la fluxurile de date de piață.
- ✅ Cum oprești abonamentele și eliberezi resursele.
- ✅ Exemple de la abonamente simple până la fluxuri simultane.
- ✅ Arhitectura fluxurilor și mecanismele de gestionare a conexiunii.
- ✅ Depanarea problemelor frecvente.

---

## Cuprins

1. [Pornire rapidă: un abonament simplu](#quick-start-simple-subscription)
2. [Metode de streaming disponibile](#available-streaming-methods)
3. [Exemple de la simplu la avansat](#complete-patterns-simple-advanced)
4. [De ce trebuie gestionate fluxurile](#problem-why-streams-need-management)
5. [Soluții și bune practici](#solutions-and-best-practices)
6. [Exemple avansate cu enumerări](#advanced-examples-with-enums)
7. [Mai multe fluxuri simultane](#multiple-concurrent-streams)
8. [Arhitectură și gestionarea resurselor](#architecture-notes)
9. [Depanare](#troubleshooting-and-async-task-leaks)

---

## Pornire rapidă: un abonament simplu { #quick-start-simple-subscription }

### 1️⃣ Abonament cu limită de timp

Folosește `asyncio.wait_for` pentru a opri automat monitorizarea după intervalul ales.

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Configurează conexiunea
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ Oprește automat fluxul după 10 secunde
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}: preț de vânzare (Bid)={tick.bid:.5f}, preț de cumpărare (Ask)={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("Fluxul s-a încheiat")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertisment la deconectare: {e}")

asyncio.run(main())
```

**Când să folosești această variantă:** în exemple scurte, teste și sesiuni scurte de monitorizare.

---

### 2️⃣ Oprire manuală

Folosește un semnal de anulare dacă vrei să alegi când se oprește fluxul.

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

    # ✅ Creează un eveniment de anulare
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Preț: {tick.bid:.5f}")

    # Pornește monitorizarea în fundal
    monitor_task = asyncio.create_task(monitor_prices())

    # ... execută alte operațiuni ...

    # Oprește monitorizarea când ai terminat
    await asyncio.sleep(5)
    cancel_event.set()  # Semnalează fluxului că trebuie să se oprească
    await asyncio.sleep(0.5)  # Lasă fluxului timp să elibereze resursele

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Avertisment la deconectare: {e}")

asyncio.run(main())
```

**Când să folosești această variantă:** la monitorizarea de lungă durată, în servicii de fundal sau în aplicații de producție.

---

## Metode de streaming disponibile { #available-streaming-methods }

### MT5Account (fluxuri de nivel jos)

Toate metodele de streaming returnează **generatoare asincrone** care furnizează obiecte de date.

| Metodă | Descriere | Tipul datelor furnizate de generator |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | Cotații în timp real pentru instrumente | `OnSymbolTickData` |
| `on_trade()` | Evenimente de tranzacționare, cum ar fi executarea sau modificarea ordinelor | `OnTradeData` |
| `on_position_profit()` | Actualizări ale profitului și pierderii pentru poziții | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | Identificatorii ordinelor și ai pozițiilor | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | Evenimente de tranzacționare la nivel jos | `OnTradeTransactionData` |

**Toate metodele acceptă parametrul `cancellation_event` pentru oprirea controlată a fluxului.**

**Documentație:**

- [Prezentarea metodelor de streaming](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**Exemple:**

- `examples/1_lowlevel/03_streaming_methods.py` — fluxuri de nivel jos.

- `examples/2_service/05_service_streaming.py` — fluxuri la nivelul MT5Service.

---

## Exemple de la simplu la avansat { #complete-patterns-simple-advanced }

### Exemplul 1: Monitorizare scurtă (5–10 secunde)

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
        # ✅ Limita de timp oprește automat monitorizarea, util în teste
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"Cotația nr. {count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertisment la deconectare: {e}")

asyncio.run(quick_stream_example())
# Se oprește automat după 5 cotații sau 10 secunde ✅
```

---

### Exemplul 2: Oprire după un număr de evenimente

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
                print(f"Limita de {max_events} evenimente a fost atinsă. Oprire.")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Așteaptă eliberarea resurselor
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertisment la deconectare: {e}")

asyncio.run(event_limited_streaming())
```

---

### Exemplul 3: Oprire la îndeplinirea unei condiții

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
        # ✅ Oprește fluxul când se îndeplinește condiția
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Preț: {tick.bid:.5f}")

            # Oprește fluxul dacă prețul trece de prag
            if tick.bid > 1.10000:
                print("Prețul țintă a fost atins")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertisment la deconectare: {e}")

asyncio.run(condition_based_stop())
```

---

### Exemplul 4: Serviciu de fundal cu oprire manuală

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """Pornește monitorizarea în fundal."""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """Bucla internă de monitorizare."""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """Prelucrează fiecare cotație."""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # Adaugă aici logica aplicației

    async def stop(self):
        """Oprește monitorizarea și eliberează resursele."""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Lasă fluxului timp să elibereze resursele
            await self.task

# Exemplu de utilizare:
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

    print("Monitorizare în curs. Apasă Ctrl+C pentru a opri.")
    await asyncio.sleep(30)  # Monitorizează timp de 30 de secunde

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Avertisment la deconectare: {e}")

asyncio.run(main())
```

---

## De ce trebuie gestionate fluxurile { #problem-why-streams-need-management }

Când folosești streaming gRPC în PyMT5, trebuie să gestionezi durata de viață a fiecărui abonament.

Abonamentele, cum ar fi `on_symbol_tick` și `on_trade`, implică sarcini asincrone și conexiuni de rețea care pot rămâne active până când le oprești explicit.

---

## Cum rămân resursele ocupate

### Ce se întâmplă dacă ieși din buclă fără să închei abonamentul

```python
# ❌ Incomplet: fluxul poate rămâne activ
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Cotație: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ Fluxul poate rămâne activ în fundal
                   # ❌ Conexiunea gRPC rămâne deschisă

    # ❌ Fluxul continuă să consume resurse
    # ❌ Conexiunea de rețea rămâne deschisă
    # ❌ Consumul de memorie poate crește treptat
```

**Consecințe:**

- Sarcina asincronă din fundal continuă să consume resurse.
- Terminalul MT5 continuă să trimită actualizări.
- Sarcinile asincrone neîncheiate se pot acumula în bucla de evenimente.
- Conexiunea de rețea rămâne deschisă.
- Resursele ocupate se acumulează dacă lași mai multe fluxuri active.

---

## Soluții și bune practici { #solutions-and-best-practices }

## Soluția 1: Folosește `cancellation_event` ✅

### Exemplul 1: Creează evenimentul înainte de a porni fluxul

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ Creează evenimentul de anulare
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ Transmite evenimentul fluxului
        ):
            tick = tick_data.symbol_tick
            print(f"Preț: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ Semnalează oprirea fluxului
                break

    finally:
        # ✅ Așteaptă eliberarea resurselor
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertisment la deconectare: {e}")

asyncio.run(proper_cancellation())
```

### Exemplul 2: Limită de timp cu asyncio.wait_for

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
                print(f"Preț: {tick_data.symbol_tick.bid:.5f}")

        # ✅ Oprește automat fluxul după 30 de secunde
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Timpul alocat fluxului a expirat")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertisment la deconectare: {e}")

asyncio.run(timeout_pattern())
```

---

## Soluția 2: Eliberează resursele în blocul finally ✅

Așteaptă eliberarea resurselor fluxului, apoi închide conexiunea.

### ✅ Exemplu de eliberare corectă a resurselor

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
            # Prelucrează datele
            pass

    finally:
        # ✅ Urmează acești pași la oprire
        # Pasul 1: Semnalează oprirea tuturor fluxurilor
        cancel_event.set()

        # Pasul 2: Așteaptă eliberarea resurselor (0,5–1,0 secunde)
        await asyncio.sleep(0.5)

        # Pasul 3: Închide canalul gRPC
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertisment la deconectare: {e}")

asyncio.run(proper_cleanup())
```

---

## Greșeli frecvente

### ❌ Greșeala 1: Abonament fără eveniment de anulare

```python
# ❌ Fluxul nu are un semnal de oprire controlată
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # Acest exemplu nu oferă o cale de oprire controlată
```

**Soluție:**
```python
# ✅ Fluxul poate primi oricând semnalul de oprire
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # Apelează cancel_event.set() când vrei să oprești fluxul
```

---

### ❌ Greșeala 2: Ieșirea din buclă fără eliberarea resurselor

```python
# ❌ Ieșirea cu break poate lăsa resurse ocupate
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Fluxul poate rămâne activ

    # ❌ Resursele pot rămâne ocupate
```

**Soluție:**
```python
# ✅ Eliberează resursele în finally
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
        await asyncio.sleep(0.5)  # ✅ Așteaptă eliberarea resurselor
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertisment la deconectare: {e}")
```

---

### ❌ Greșeala 3: Conexiune lăsată deschisă

```python
# ❌ Canalul rămâne deschis
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # Prelucrează datele
        pass

    # ❌ Fără deconectare, canalul rămâne deschis
```

**Soluție:**
```python
# ✅ Închide întotdeauna conexiunea în finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Prelucrează datele
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ Închide canalul gRPC
```

---

## Exemple avansate cu enumerări { #advanced-examples-with-enums }

### Exemplul 1: Filtrarea evenimentelor de tranzacționare după tip

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    Monitorizează evenimentele de tranzacționare și le filtrează după tip.
    Pentru filtrare, folosește enumerarea Protobuf SUB_ENUM_TRADE_TRANSACTION_TYPE.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Folosește enumerări Protobuf pentru filtrare
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("Monitorizez tranzacțiile și le filtrez după tip...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ Filtrează tranzacțiile după tip, folosind enumerările
                if tx.type == ORDER_ADD:
                    print(f"[ORDIN NOU] Nr.={tx.order_ticket}, instrument={tx.symbol}, "
                          f"preț={tx.price:.5f}, volum={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ORDIN ȘTERS] Nr.={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[EXECUȚIE NOUĂ] Execuție={tx.deal_ticket}, ordin={tx.order_ticket}, "
                          f"instrument={tx.symbol}, preț={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertisment la deconectare: {e}")

asyncio.run(filter_trade_events())
```

---

### Exemplul 2: Sortarea și filtrarea pozițiilor după profit

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    Monitorizează pozițiile și le sortează după profit sau pierdere.
    Exemplul prelucrează și sortează datele primite prin flux.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("Monitorizez pozițiile și le sortez după profit...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ Colectează toate pozițiile actualizate
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ Sortează descrescător după profit
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[ACTUALIZARE] Total poziții: {len(positions_sorted)}")
            print(f"{'Simbol':<10} {'Nr.':<10} {'Profit':<12} {'Stare':<10}")
            print("-" * 60)

            # ✅ Afișează primele și ultimele cinci poziții din clasament
            for pos in positions_sorted[:5]:  # Primele cinci după profit
                status = "✅ PROFIT" if pos.profit > 0 else "❌ PIERDERE"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... pozițiile din mijloc au fost omise ...")

            for pos in positions_sorted[-5:]:  # Ultimele cinci după profit
                status = "✅ PROFIT" if pos.profit > 0 else "❌ PIERDERE"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ Calculează statisticile
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"Rezultat total: {total_profit:+.2f} | Pe profit: {winners} | Pe pierdere: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertisment la deconectare: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### Exemplul 3: Filtrarea ordinelor după stare și tip

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    Monitorizează tranzacțiile și filtrează ordinele după stare și tip.
    Exemplul combină filtre bazate pe mai multe enumerări.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Alege valorile enumerărilor folosite la filtrare
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Monitorizez ordinele în așteptare și le filtrez după stare...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ Dintre ordinele noi, afișează doar ordinele Limit în așteptare
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[ORDIN NOU ÎN AȘTEPTARE] {order_type_str} nr. {order.ticket}: "
                          f"{order.symbol} la {order.price_open:.5f} "
                          f"volum={order.volume_initial:.2f}, SL={order.stop_loss:.5f}")

            # ✅ La schimbarea stării, afișează doar ordinele executate sau anulate
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[EXECUTAT] Ordinul nr. {current.ticket}: "
                          f"{current.symbol} la {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[ANULAT] Ordinul nr. {current.ticket}: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertisment la deconectare: {e}")

asyncio.run(filter_orders_by_state())
```

---

### Exemplul 4: Gruparea și sortarea cotațiilor pentru mai multe instrumente

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    Grupează cotațiile mai multor instrumente și le sortează după spread.
    Exemplul păstrează cea mai recentă cotație a fiecărui instrument.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Reține ultima cotație pentru fiecare instrument
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"Monitorizez {len(symbols)} instrumente și le sortez după spread...")
        print("-" * 80)

        update_interval = 5  # Afișează rezultatele sortate la fiecare 5 cotații
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ Actualizează ultima cotație pentru instrumentul curent
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ Afișează sinteza sortată la fiecare N cotații
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Cotații în ordinea spread-ului:")
                print("-" * 80)
                print(f"{'Loc':<6} {'Simbol':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Cotații':<8}")
                print("-" * 80)

                # ✅ Calculează spread-urile
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # Sortează crescător după spread
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ Afișează rezultatele sortate
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # Pentru perechi la care un pip reprezintă 0,0001
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"Total cotații primite: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertisment la deconectare: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## Mai multe fluxuri simultane { #multiple-concurrent-streams }

### Exemplu: Rularea simultană a mai multor fluxuri

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    Rulează simultan mai multe tipuri de fluxuri.
    Exemplul folosește un singur semnal de oprire pentru toate fluxurile.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ Folosește același eveniment de anulare pentru toate fluxurile
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Monitorizează cotațiile."""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[COTAȚIE] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[EROARE COTAȚII] {e}")

    async def stream_trades():
        """Monitorizează evenimentele de tranzacționare."""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRANZACȚII] Eveniment primit: {trade_data.type}")
        except Exception as e:
            print(f"[EROARE TRANZACȚII] {e}")

    async def stream_profits():
        """Monitorizează profitul pozițiilor."""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] Poziții actualizate: {total_positions}")
        except Exception as e:
            print(f"[EROARE PROFIT] {e}")

    async def auto_stop(duration: float):
        """Oprește fluxurile după intervalul stabilit."""
        await asyncio.sleep(duration)
        print(f"\n[STOP] Oprire automată după {duration} secunde...")
        cancel_event.set()

    try:
        print("Pornesc mai multe fluxuri simultan...")
        print("-" * 60)

        # ✅ Rulează toate fluxurile simultan
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Oprește toate fluxurile după 30 de secunde
        )

    finally:
        # ✅ Setează evenimentul de anulare și la ieșire
        cancel_event.set()

        # ✅ Așteaptă eliberarea resurselor tuturor fluxurilor
        await asyncio.sleep(0.5)

        # ✅ Deconectează-te pentru a închide canalul
        try:
            await account.disconnect()
            print("[GATA] Toate fluxurile au fost oprite")
        except Exception as e:
            print(f"⚠️  Avertisment la deconectare: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## Arhitectura fluxurilor { #architecture-notes }

### Cum funcționează fluxurile Python în MT5Account

**Mecanismul comun:**

Toate metodele de streaming (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction` și `on_positions_and_pending_orders_tickets`) folosesc intern metoda `execute_stream_with_reconnect`.

De aceea, pentru toate fluxurile:
- se aplică aceeași logică a buclei de reconectare;
- poți folosi `cancellation_event` pentru anularea controlată;
- resursele se eliberează în același mod.

Când apelezi `account.on_symbol_tick()`, metoda pornește intern `execute_stream_with_reconnect`, care include bucla de reconectare.

**Traseul datelor:**

```
Codul aplicației (buclă async for)
    ↓
Generator asincron (furnizează datele)
    ↓
execute_stream_with_reconnect (sarcină asincronă în fundal)
    ↓
Fluxul clientului gRPC
    ↓
Rețea (către terminalul MT5)
```

**Cum se propagă anularea:**
```
Codul aplicației → cancellation_event → generator asincron → apel gRPC → rețea
```

**Când setezi `cancellation_event`:**

1. Codul aplicației apelează `cancel_event.set()`.
2. Bucla `while` verifică din nou condiția la următoarea iterație:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # După .set(), condiția devine falsă și bucla se oprește
   ```
3. Iterația curentă se încheie, iar `async for` furnizează ultimele date.
4. Blocul `finally` apelează `stream.cancel()` pentru a închide fluxul gRPC. ✅
5. Bucla se oprește, fără a deschide un flux nou.
6. Conexiunea folosită de flux se închide.
7. Resursele fluxului sunt eliberate. ✅

Bucla verifică `cancellation_event.is_set()` la fiecare iterație. După `.set()`, se oprește când fluxul curent se încheie.

### Cum eliberează MT5Account resursele

⚠️ Toate metodele de streaming folosesc intern acest mecanism. Apeluri precum `on_symbol_tick` și `on_trade` trec prin `execute_stream_with_reconnect`.

Metoda `execute_stream_with_reconnect` gestionează reconectarea și eliberarea resurselor fiecărui flux.

```python
# Structura metodei interne, în MT5Account
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ Bucla de reconectare depinde de semnalul de anulare
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # Furnizează datele aplicației
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Eroare de rețea: încearcă reconectarea
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ Închide fluxul gRPC curent

        # Logica de reconectare
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ Următoarea iterație creează un flux nou
        else:
            break  # Ieși din buclă
```

**Efectele mecanismului:**

✅ **Pentru fiecare flux:**
- Închide fluxul gRPC curent în blocul `finally`.
- Încearcă să restabilească legătura după erori de rețea.
- Eliberează resursele fluxului curent.

⚠️ **La nivelul buclei de reconectare:**
- Oprirea controlată a buclei se semnalează prin `cancellation_event`.
- Dacă trebuie să se reconecteze, bucla poate deschide un flux nou.

**Comportamentul la ieșire:**

```python
# ❌ Fără cancellation_event:
async for tick in account.on_symbol_tick(["EURUSD"]):  # Nu s-a transmis cancellation_event
    if count >= 10:
        break  # Aplicația iese din buclă, iar fluxul curent se poate închide
                # Bucla de reconectare poate deschide un flux nou
                # Resursele pot rămâne ocupate de un flux fără consumator

# ✅ Cu cancellation_event:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # Semnalează oprirea buclei
        break               # Ieși din fluxul curent
                            # Bucla nu va deschide un flux nou
```

**Pe scurt:**

- ✅ `stream.cancel()` eliberează resursele fluxului curent.
- ✅ Semnalează oprirea buclei de reconectare cu `cancellation_event.set()`.
- 🔑 Condiția `while cancellation_event is None or not cancellation_event.is_set()` este verificată la fiecare iterație.
- 🔴 Fără `cancellation_event`, condiția buclei rămâne adevărată și reconectările pot continua.
- 🔴 Dacă transmiți evenimentul fără să-l setezi, condiția buclei rămâne adevărată.
- ✅ După `cancellation_event.set()`, condiția devine falsă la următoarea verificare.
- ✅ Apelează `disconnect()` la final pentru a închide canalul gRPC.

---

## Recomandări

### ✅ Ce să faci

1. Transmite `cancellation_event` metodelor de streaming.
2. Apelează `cancel_event.set()` înainte de a ieși.
3. Folosește blocuri `try/finally` pentru eliberarea resurselor.
4. Lasă 0,5–1,0 secunde pentru eliberarea resurselor după setarea evenimentului.
5. Închide conexiunea în `finally` cu `await account.disconnect()`.
6. Folosește `asyncio.wait_for()` pentru limite de timp.
7. Folosește `asyncio.gather()` pentru a rula mai multe fluxuri simultan.

### ❌ Ce să eviți

1. Pornirea fluxului fără `cancellation_event`.
2. Ieșirea din buclă înainte de a seta evenimentul.
3. Omiterea blocului `finally` care eliberează resursele.
4. Închiderea imediat după anulare, fără timp pentru eliberarea resurselor.
5. Lăsarea canalului deschis după oprirea fluxurilor.
6. Ignorarea excepțiilor din fluxuri.

---

## Depanarea fluxurilor și a sarcinilor asincrone rămase active { #troubleshooting-and-async-task-leaks }

### Cum verifici dacă au rămas sarcini active

```python
import asyncio

async def check_task_leaks():
    # Înainte de a porni fluxul
    before = len(asyncio.all_tasks())
    print(f"Sarcini înainte de pornire: {before}")

    # Rulează aici codul de streaming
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
            print(f"⚠️  Avertisment la deconectare: {e}")

    # După oprirea fluxului, așteaptă puțin eliberarea resurselor
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"Sarcini după oprire: {after}")
    print(f"Sarcini rămase în plus: {after - before}")
    # Diferența ar trebui să fie 0 sau 1 dacă resursele au fost eliberate

asyncio.run(check_task_leaks())
```

### Inspectarea sarcinilor neîncheiate

```python
import asyncio

async def debug_pending_tasks():
    # Colectează toate sarcinile
    tasks = asyncio.all_tasks()

    print(f"Total sarcini în așteptare: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Sarcina {i}: {task.get_name()}")
        print(f"  Corutină: {task.get_coro()}")
        print(f"  Finalizată: {task.done()}")
        if not task.done():
            print(f"  ⚠️  Încă rulează")
        print()
```

### Cauze frecvente ale resurselor rămase ocupate

1. **Pornirea fluxului fără `cancellation_event`:**
   ```python
   # ❌ Fluxul poate rămâne activ
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # Parametrul cancellation_event lipsește
       pass
   ```

2. **Omiterea semnalului de anulare:**
   ```python
   # ❌ Fluxul poate continua după ieșirea cu break
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # Lipsește apelul cancel_event.set()
   ```

3. **Canal lăsat deschis:**
   ```python
   # ❌ Conexiunea rămâne deschisă
   cancel_event.set()
   await asyncio.sleep(0.5)
   # Lipsește apelul await account.disconnect()
   ```

---

## Vezi și

* **[Prezentarea metodelor de streaming](../MT5Account/MT5Account.Master.Overview.md)** — documentația completă a metodelor de streaming.
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** — referință pentru fluxurile de cotații.
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** — referință pentru evenimentele de tranzacționare.
* **[Documentația Python asyncio](https://docs.python.org/3/library/asyncio.html)** — ghidul oficial asyncio.
* **[gRPC pentru Python](https://grpc.io/docs/languages/python/)** — ghidul oficial gRPC.

---

Pentru a elibera resursele după monitorizarea în timp real, semnalează oprirea cu `cancellation_event` și închide conexiunea în blocul `finally`.

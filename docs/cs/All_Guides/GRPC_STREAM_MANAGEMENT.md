# Průvodce streamováním gRPC a správou odběrů

> **Kompletní průvodce** prací s odběry v reálném čase v PyMT5

Tento dokument popisuje:

- ✅ **Jak se správně přihlásit k odběru** streamů tržních dat
- ✅ **Jak zastavit odběry** bez úniku prostředků
- ✅ **Běžné vzory** od jednoduchých po pokročilé
- ✅ **Architektura** a vestavěné bezpečnostní mechanismy
- ✅ **Řešení problémů** a osvědčené postupy

---

## Obsah

1. [Rychlý start – jednoduchý odběr](#quick-start-simple-subscription)
2. [Dostupné metody streamování](#available-streaming-methods)
3. [Kompletní vzory (od jednoduchých po pokročilé)](#complete-patterns-simple-advanced)
4. [Problém: proč streamy potřebují správu](#problem-why-streams-need-management)
5. [Řešení a osvědčené postupy](#solutions-and-best-practices)
6. [Pokročilé příklady s enumy](#advanced-examples-with-enums)
7. [Více souběžných streamů](#multiple-concurrent-streams)
8. [Architektura a bezpečnost](#architecture-notes)
9. [Řešení problémů](#troubleshooting-and-async-task-leaks)

---

## Rychlý start – jednoduchý odběr

### 1️⃣ Nejjednodušší vzor (automatický timeout)

**Použijte asyncio.wait_for** – automaticky se zastaví po uplynutí času:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Nastavení připojení
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ Stream po dobu 10 sekund – zastaví se automaticky!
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
        print("Stream dokončen")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Varování při odpojení: {e}")

asyncio.run(main())
```

**Kdy použít:** rychlé příklady, testování, krátké monitorovací relace

---

### 2️⃣ Vzor s ručním řízením

**Pro plnou kontrolu** – vy rozhodujete, kdy zastavit:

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

    # ✅ Vytvoření události pro zrušení
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Cena: {tick.bid:.5f}")

    # Spuštění monitorování na pozadí
    monitor_task = asyncio.create_task(monitor_prices())

    # ... dělejte jinou práci ...

    # Zastavení podle potřeby
    await asyncio.sleep(5)
    cancel_event.set()  # Signál, aby se stream zastavil
    await asyncio.sleep(0.5)  # Dejte streamu čas na úklid

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Varování při odpojení: {e}")

asyncio.run(main())
```

**Kdy použít:** dlouhodobé monitorování, služby na pozadí, produkční aplikace

---

## Dostupné metody streamování

### MT5Account (nízkoúrovňové streamy)

Všechny metody streamování vracejí **asynchronní generátory**, které poskytují datové objekty.

| Metoda | Popis | Vrací (asynchronní generátor) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | Cenové ticky symbolů v reálném čase | `OnSymbolTickData` |
| `on_trade()` | Obchodní události (provedené pokyny, úpravy atd.) | `OnTradeData` |
| `on_position_profit()` | Aktualizace P&L pozic | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | Tickety pokynů/pozic | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | Nízkoúrovňové události obchodních transakcí | `OnTradeTransactionData` |

**Všechny podporují parametr `cancellation_event` pro elegantní zastavení!**

**Dokumentace:**

- [Streaming Methods Overview](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**Příklady:**

- `examples/1_lowlevel/03_streaming_methods.py` – nízkoúrovňové příklady streamování

- `examples/2_service/05_service_streaming.py` – středně úrovňové příklady streamování

---

## Kompletní vzory (od jednoduchých po pokročilé)

### Vzor 1: Rychlý příklad (5–10 sekund)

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
        # ✅ Automatický timeout – ideální pro testování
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
            print(f"⚠️  Varování při odpojení: {e}")

asyncio.run(quick_stream_example())
# Automaticky se zastaví po 5 ticích nebo 10 sekundách ✅
```

---

### Vzor 2: Streamování omezené počtem událostí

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
                print(f"Dosažen maximální počet událostí ({max_events}) – zastavuji")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Počkejte na elegantní úklid
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Varování při odpojení: {e}")

asyncio.run(event_limited_streaming())
```

---

### Vzor 3: Zastavení na základě podmínky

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
        # ✅ Zastavení při splnění konkrétní podmínky
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Cena: {tick.bid:.5f}")

            # Zastavit, pokud cena překročí práh
            if tick.bid > 1.10000:
                print("Cílová cena dosažena!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Varování při odpojení: {e}")

asyncio.run(condition_based_stop())
```

---

### Vzor 4: Služba na pozadí s ručním řízením

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """Spuštění monitorování na pozadí"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """Interní smyčka monitorování"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """Zpracování každého ticku"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # Sem přijde vaše logika...

    async def stop(self):
        """Elegantní zastavení monitorování"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Dejte čas na úklid
            await self.task

# Použití:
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

    print("Monitoruji... Pro zastavení stiskněte Ctrl+C")
    await asyncio.sleep(30)  # Monitorování po dobu 30 sekund

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Varování při odpojení: {e}")

asyncio.run(main())
```

---

## Problém: proč streamy potřebují správu

Při práci se streamováním gRPC v PyMT5 je zásadní pochopit životní cyklus streamu:

**Odběry streamů** (`on_symbol_tick`, `on_trade` atd.) jsou **aktivní asynchronní úlohy se síťovými připojeními**, které běží dál, dokud nejsou výslovně zastaveny.

---

## Vysvětlení problému

### Co se stane bez správného úklidu

```python
# ❌ ŠPATNĚ: Stream běží donekonečna
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ PROBLÉM: Stream stále běží na pozadí!
                   # ❌ PROBLÉM: Připojení gRPC není uzavřeno!

    # ❌ Stream dál spotřebovává prostředky
    # ❌ Síťové připojení zůstává otevřené
    # ❌ Paměť se postupně hromadí
```

**Výsledek:**

- Asynchronní úloha na pozadí dál spotřebovává prostředky
- Terminál MT5 dál odesílá aktualizace
- **Únik asynchronních úloh** – úlohy se hromadí ve smyčce událostí
- Síťové připojení zůstává otevřené
- Více opuštěných streamů = **vážný únik prostředků**

---

## Řešení a osvědčené postupy

## Řešení 1: Vždy používejte cancellation_event ✅

### Vzor 1: Vytvořte cancellation_event včas

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ ZÁSADNÍ: Vytvořte událost pro zrušení
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ Předejte streamu
        ):
            tick = tick_data.symbol_tick
            print(f"Cena: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ SPRÁVNĚ: Signál k zastavení
                break

    finally:
        # ✅ ZÁSADNÍ: Dejte streamu čas na úklid
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Varování při odpojení: {e}")

asyncio.run(proper_cancellation())
```

### Vzor 2: Timeout pomocí asyncio.wait_for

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
                print(f"Cena: {tick_data.symbol_tick.bid:.5f}")

        # ✅ Automaticky se zastaví po 30 sekundách
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Stream dosáhl timeoutu")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Varování při odpojení: {e}")

asyncio.run(timeout_pattern())
```

---

## Řešení 2: Vždy provádějte úklid v bloku finally ✅

**ZÁSADNÍ:** Vždy se odpojte a počkejte na úklid streamu

### ✅ SPRÁVNĚ – řádný úklid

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
            # Zpracování dat...
            pass

    finally:
        # ✅ ZÁSADNÍ: Správná posloupnost úklidu
        # Krok 1: Dejte všem streamům signál k zastavení
        cancel_event.set()

        # Krok 2: Počkejte na elegantní úklid (0,5–1,0 sekundy)
        await asyncio.sleep(0.5)

        # Krok 3: Uzavřete kanál gRPC
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Varování při odpojení: {e}")

asyncio.run(proper_cleanup())
```

---

## Běžné chyby při streamování

### ❌ Chyba 1: Žádná událost pro zrušení

```python
# ❌ ŠPATNĚ: Žádný způsob, jak stream elegantně zastavit
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # Pokud chcete zastavit – NEMŮŽETE zastavit elegantně!
```

**Oprava:**
```python
# ✅ SPRÁVNĚ: Lze kdykoli elegantně zastavit
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # Nyní lze zavolat cancel_event.set() pro zastavení
```

---

### ❌ Chyba 2: Break bez úklidu

```python
# ❌ ŠPATNĚ: Break neuklidí prostředky
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Stream stále běží!

    # ❌ Žádný úklid – únik prostředků!
```

**Oprava:**
```python
# ✅ SPRÁVNĚ: Řádný úklid v bloku finally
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
        await asyncio.sleep(0.5)  # ✅ Čas na úklid
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Varování při odpojení: {e}")
```

---

### ❌ Chyba 3: Žádné odpojení

```python
# ❌ ŠPATNĚ: Kanál nikdy neuzavřen
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # Zpracování...
        pass

    # ❌ Zapomenuté odpojení – únik připojení!
```

**Oprava:**
```python
# ✅ SPRÁVNĚ: V bloku finally se vždy odpojte
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Zpracování...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ ZÁSADNÍ: uzavře kanál gRPC
```

---

## Pokročilé příklady s enumy

### Příklad 1: Filtrování obchodních událostí podle typu

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    Monitorování obchodních událostí a filtrování podle typu pomocí enumů protobuf.
    Ukazuje, jak pracovat se SUB_ENUM_TRADE_TRANSACTION_TYPE.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Použití enumů protobuf k filtrování
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("Monitoruji obchodní transakce (filtrováno podle typu)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ Filtrování podle typu transakce pomocí enumů
                if tx.type == ORDER_ADD:
                    print(f"[NOVÝ POKYN] Ticket={tx.order_ticket}, Symbol={tx.symbol}, "
                          f"Price={tx.price:.5f}, Volume={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[POKYN SMAZÁN] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[NOVÝ OBCHOD] Deal={tx.deal_ticket}, Order={tx.order_ticket}, "
                          f"Symbol={tx.symbol}, Price={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Varování při odpojení: {e}")

asyncio.run(filter_trade_events())
```

---

### Příklad 2: Řazení a filtrování pozic podle zisku

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    Monitorování zisků pozic a řazení podle P&L.
    Ukazuje pokročilé zpracování dat se streamováním.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("Monitoruji pozice (seřazeno podle zisku)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ Shromáždění všech aktualizovaných pozic
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ Seřazení podle zisku (sestupně – vítězové první)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[AKTUALIZACE] Celkem pozic: {len(positions_sorted)}")
            print(f"{'Symbol':<10} {'Ticket':<10} {'Profit':<12} {'Status':<10}")
            print("-" * 60)

            # ✅ Zobrazení 5 největších vítězů a 5 největších poražených
            for pos in positions_sorted[:5]:  # 5 největších vítězů
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... prostřední pozice vynechány ...")

            for pos in positions_sorted[-5:]:  # 5 největších poražených
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ Výpočet statistik
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"Celkové P&L: {total_profit:+.2f} | Vítězové: {winners} | Poražení: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Varování při odpojení: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### Příklad 3: Filtrování pokynů podle stavu a typu

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    Monitorování obchodních událostí a filtrování pokynů podle stavu a typu.
    Ukazuje komplexní filtrování pomocí více enumů.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Definice hodnot enumů pro filtrování
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Monitoruji čekající pokyny (filtrováno podle stavu)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ Zpracování nových pokynů – filtrovat pouze čekající limit pokyny
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[NOVÝ ČEKAJÍCÍ] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ Zpracování pokynů se změnou stavu – zobrazit pouze provedené nebo zrušené
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[PROVEDENO] Pokyn #{current.ticket} byl proveden: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[ZRUŠENO] Pokyn #{current.ticket} byl zrušen: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Varování při odpojení: {e}")

asyncio.run(filter_orders_by_state())
```

---

### Příklad 4: Agregace ticků z více symbolů s řazením

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    Agregace ticků z více symbolů a řazení podle spreadu.
    Ukazuje pokročilé zpracování dat s více symboly.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Sledování posledního ticku pro každý symbol
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"Monitoruji {len(symbols)} symbolů, řadím podle spreadu...")
        print("-" * 80)

        update_interval = 5  # Vypsat seřazené výsledky každých 5 ticků
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ Aktualizace posledního ticku pro symbol
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ Každých N ticků zobrazit seřazený přehled
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Přehled ticků (seřazeno podle spreadu):")
                print("-" * 80)
                print(f"{'Rank':<6} {'Symbol':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # ✅ Výpočet spreadů a seřazení
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # Seřadit podle spreadu (vzestupně – nejužší první)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ Zobrazení seřazených výsledků
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # Pro 4místné páry
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"Celkem přijatých ticků: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Varování při odpojení: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## Více souběžných streamů

### Příklad: Spuštění více streamů současně

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    Souběžné spuštění více metod streamování.
    Ukazuje správnou správu více streamů.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ Jediná událost pro zrušení VŠECH streamů
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Monitorování dat ticků"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[CHYBA TICK] {e}")

    async def stream_trades():
        """Monitorování obchodních událostí"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] Přijata událost: {trade_data.type}")
        except Exception as e:
            print(f"[CHYBA TRADE] {e}")

    async def stream_profits():
        """Monitorování zisků pozic"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] Aktualizováno pozic: {total_positions}")
        except Exception as e:
            print(f"[CHYBA PROFIT] {e}")

    async def auto_stop(duration: float):
        """Automatické zastavení po uplynutí doby"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] Automatické zastavení po {duration} sekundách...")
        cancel_event.set()

    try:
        print("Spouštím více souběžných streamů...")
        print("-" * 60)

        # ✅ Souběžné spuštění všech streamů
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Zastavit vše po 30 sekundách
        )

    finally:
        # ✅ Zajistěte, že je událost pro zrušení nastavena
        cancel_event.set()

        # ✅ Počkejte, až se všechny streamy uklidí
        await asyncio.sleep(0.5)

        # ✅ Odpojení (uzavře kanál)
        try:
            await account.disconnect()
            print("[DONE] Všechny streamy elegantně zastaveny")
        except Exception as e:
            print(f"⚠️  Varování při odpojení: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## Poznámky k architektuře

### Jak funguje streamování v Pythonu v MT5Account

**🔑 Zásadní pochopení:**

**VŠECHNY metody streamování** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) interně používají **stejný skrytý mechanismus**: `execute_stream_with_reconnect`.

Proto:
- Chování smyčky while platí pro **VŠECHNY** operace streamování
- Mechanismus `cancellation_event` je vyžadován pro **VŠECHNY** metody streamování
- Pravidla úklidu prostředků jsou **identická** pro všechny operace streamování

**Uživatelé toto přímo nevidí** – když zavoláte `account.on_symbol_tick()`, interně se volá `execute_stream_with_reconnect`, který obsahuje nekonečnou smyčku opětovného připojování.

**Tok dat:**

```
Uživatelský kód (smyčka async for)
    ↓
Asynchronní generátor (poskytuje data)
    ↓
execute_stream_with_reconnect (asynchronní úloha na pozadí)
    ↓
gRPC ClientStream
    ↓
Síť (do terminálu MT5)
```

**Šíření zrušení:**
```
Uživatelský kód → cancellation_event → asynchronní generátor → volání gRPC → Síť
```

**Když nastavíte cancellation_event:**

1. Uživatel ve svém kódu zavolá `cancel_event.set()`
2. Smyčka while při další iteraci zkontroluje podmínku:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # Po .set() → obě podmínky False → smyčka SE ZASTAVÍ
   ```
3. Aktuální iterace doběhne (async for poskytne poslední data)
4. Vykoná se blok `finally` → `stream.cancel()` uzavře stream gRPC ✅
5. Smyčka se přeruší (žádné nové streamy se nevytvářejí)
6. Síťové připojení se uzavře
7. Prostředky se uvolní ✅

**Klíčový poznatek:** Smyčka while kontroluje `cancellation_event.is_set()` **při každé iteraci**. Volání `.set()` způsobí, že smyčka skončí po doběhnutí aktuálního streamu.

### Mechanismus úklidu v MT5Account

⚠️ **Důležité:** Tento mechanismus je **interní pro VŠECHNY metody streamování**. Když zavoláte jakoukoli metodu streamování (`on_symbol_tick`, `on_trade` atd.), ve skutečnosti na pozadí používáte `execute_stream_with_reconnect`.

Metoda `execute_stream_with_reconnect` má vestavěnou logiku opětovného připojování s automatickým úklidem streamu:

```python
# V MT5Account (reálná struktura)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ ZÁSADNÍ: Nekonečná smyčka opětovného připojování
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # Poskytnutí dat uživateli
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Chyba sítě → zkusit reconnect
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ VŽDY uzavře aktuální stream gRPC

        # Logika opětovného připojování
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ Smyčka pokračuje → vytvoří NOVÝ stream
        else:
            break  # Výstup pouze zde
```

**Co to znamená:**

✅ **Co to DĚLÁ:**
- Automaticky uzavírá aktuální stream gRPC (v bloku `finally`)
- Zpracovává chyby sítě s automatickým opětovným připojením
- Uklízí prostředky pro každý jednotlivý stream

⚠️ **Co to NEDĚLÁ:**
- **Nezastaví smyčku opětovného připojování** bez `cancellation_event`
- **Nezabrání** vytváření nových streamů

**Zásadní pochopení:**

```python
# ❌ BEZ cancellation_event:
async for tick in account.on_symbol_tick(["EURUSD"]):  # Žádný cancellation_event!
    if count >= 10:
        break  # Uživatel přeruší → aktuální stream se uzavře ✅
                # ALE smyčka while pokračuje → vytvoří NOVÝ stream ❌
                # → ÚNIK: osiřelý stream běží dál

# ✅ S cancellation_event:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # Zastaví smyčku while ✅
        break               # Aktuální stream se uzavře ✅
                            # → ČISTÉ: žádné nové streamy se nevytvářejí
```

**Shrnutí:**

- ✅ `stream.cancel()` uklidí **aktuální** stream
- ❌ **Pouze** `cancellation_event.set()` zastaví **smyčku while** opětovného připojování
- 🔑 **Jak to funguje**: `while cancellation_event is None or not cancellation_event.is_set()` kontroluje při každé iteraci
- 🔴 **Bez cancellation_event** → podmínka while je vždy True → smyčka běží donekonečna → **ÚNIK**
- 🔴 **S cancellation_event, ale bez .set()** → podmínka while zůstává True → smyčka běží donekonečna → **ÚNIK**
- ✅ **S cancellation_event.set()** → podmínka while se změní na False → smyčka se zastaví → **ČISTÉ**
- ✅ **MUSÍTE zavolat `disconnect()`** pro uvolnění připojení gRPC (uzavře kanál)

---

## Doporučení

### ✅ DĚLEJTE:

1. **Vždy používejte `cancellation_event`** s metodami streamování
2. **Vždy volejte `cancel_event.set()`** před ukončením
3. **Vždy používejte bloky `try/finally`** k úklidu
4. **Vždy počkejte 0,5–1,0 sekundy** po nastavení cancellation_event
5. **Vždy se odpojte** v bloku finally: `await account.disconnect()`
6. **Používejte `asyncio.wait_for()`** pro automatické timeouty
7. **Používejte `asyncio.gather()`** ke souběžnému spuštění více streamů

### ❌ NEDĚLEJTE:

1. **Nikdy nezačínejte streamování bez cancellation_event**
2. **Nikdy nepřerušujte smyčku bez nastavení cancellation_event**
3. **Nikdy nezapomínejte na blok finally** s úklidovým kódem
4. **Nikdy nevynechávejte čekací dobu** po zrušení
5. **Nikdy nenechávejte kanál otevřený** po streamování
6. **Nikdy neignorujte výjimky** ze streamů

---

## Řešení problémů a úniky asynchronních úloh

### Kontrola úniku úloh

```python
import asyncio

async def check_task_leaks():
    # Před streamováním
    before = len(asyncio.all_tasks())
    print(f"Úloh před: {before}")

    # Sem přijde váš streamovací kód...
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
            print(f"⚠️  Varování při odpojení: {e}")

    # Po streamování (chvíli počkejte na úklid)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"Úloh po: {after}")
    print(f"Uniklé úlohy: {after - before}")
    # Při správném úklidu by mělo být 0–1

asyncio.run(check_task_leaks())
```

### Ladění čekajících úloh

```python
import asyncio

async def debug_pending_tasks():
    # Získání všech úloh
    tasks = asyncio.all_tasks()

    print(f"Celkem čekajících úloh: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Úloha {i}: {task.get_name()}")
        print(f"  Coro: {task.get_coro()}")
        print(f"  Hotovo: {task.done()}")
        if not task.done():
            print(f"  ⚠️  STÁLE BĚŽÍ!")
        print()
```

### Běžné vzory úniků

1. **Nepoužití cancellation_event:**
   ```python
   # ❌ Únik: stream se nikdy nezastaví
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # Zapomenutý parametr cancellation_event
       pass
   ```

2. **Nenastavení cancellation_event:**
   ```python
   # ❌ Únik: stream běží dál po break
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # Zapomenuté cancel_event.set()
   ```

3. **Neuzavření kanálu:**
   ```python
   # ❌ Únik: připojení zůstává otevřené
   cancel_event.set()
   await asyncio.sleep(0.5)
   # Zapomenuté await account.disconnect()
   ```

---

## Viz také

* **[Streaming Methods Overview](../MT5Account/MT5Account.Master.Overview.md)** – kompletní dokumentace metod streamování
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** – reference streamování ticků
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** – reference obchodních událostí
* **[Python asyncio documentation](https://docs.python.org/3/library/asyncio.html)** – oficiální průvodce asyncio
* **[gRPC Python](https://grpc.io/docs/languages/python/)** – oficiální průvodce gRPC pro Python

---

**Pamatujte:** Streamy jsou mocné nástroje pro tržní data v reálném čase, ale vyžadují správnou správu životního cyklu. Zvládněte cancellation_event, vždy uklízejte v blocích finally a váš streamovací kód bude robustní a bez úniků. Šťastné streamování! 🚀

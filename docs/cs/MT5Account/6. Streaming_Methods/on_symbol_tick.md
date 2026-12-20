# Streamování ticků symbolů v reálném čase

> **Požadavek:** přihlásit se k odběru tick dat v reálném čase pro zadané symboly.

**Informace o API:**

* **Python API:** `MT5Account.on_symbol_tick(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC služba:** `mt5_term_api.SubscriptionService`
* **Definice proto:** `OnSymbolTick` (definováno v `mt5-term-api-subscriptions.proto`)

### RPC

* **Služba:** `mt5_term_api.SubscriptionService`
* **Metoda:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **Nízkoúrovňový klient (generovaný):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 Jen to podstatné

* **Co to je.** Stream cenových ticků v reálném čase pro zadané symboly.
* **Proč to potřebujete.** Monitorování živých cen, implementace strategií založených na ticích, sledování pohybů trhu.
* **Vysoká frekvence.** Během aktivního obchodování může generovat mnoho aktualizací za sekundu.

---

## 🎯 Účel

Použijte to k:

* Monitorování změn cen symbolů v reálném čase
* Implementaci obchodních strategií založených na ticích
* Sledování bid/ask spreadů v reálném čase
* Sestavení živých cenových dashboardů
* Okamžité detekci cenových pohybů
* Sběru tick dat pro analýzu


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_symbol_tick(
        self,
        symbols: list[str],
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to real-time tick data for specified symbols.

        Yields:
            OnSymbolTickData: Async stream of tick data responses.
        """
```

**Zpráva požadavku:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // List of symbols to subscribe to
}
```

---

## 🔽 Vstup

| Parametr             | Typ                            | Popis                                         |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | Názvy symbolů k odběru (např. ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Událost pro zrušení streamování (volitelné)   |

---

## ⬆️ Výstup - Async Generator

Vrací async generátor, který poskytuje objekty `OnSymbolTickData`.

**Pole OnSymbolTickData:**

| Pole                          | Typ                       | Popis                                |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | Tick data (viz níže)                 |
| `terminal_instance_guid_id`   | `str`                     | Identifikátor instance terminálu     |

**Pole MrpcSubscriptionMqlTick:**

| Pole          | Typ                           | Popis                                    |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | Název symbolu                            |
| `time`        | `google.protobuf.Timestamp`   | Čas poslední aktualizace ceny            |
| `time_msc`    | `int64`                       | Čas poslední aktualizace ceny (milisekundy) |
| `bid`         | `float64`| Aktuální cena Bid                        |
| `ask`         | `float64`| Aktuální cena Ask                        |
| `last`        | `float64`| Cena posledního obchodu (Last)           |
| `volume`      | `uint64` | Objem pro aktuální cenu Last             |
| `volume_real` | `float64`| Objem pro aktuální cenu Last (reálný)    |
| `flags`       | `uint32` | Tick flagy (indikace buy/sell)           |


---

## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**[OnSymbolTick - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Všechny streamovací metody `MT5Account` mají vestavěnou ochranu proti přechodným gRPC chybám s automatickým opětovným připojením přes `execute_stream_with_reconnect`.
* **Async generator:** Metoda vrací async generátor - k získávání dat použijte `async for`.
* **Více symbolů:** V jednom streamu se můžete přihlásit k odběru více symbolů.
* **Zrušení:** Předejte `asyncio.Event` a zavolejte `event.set()` pro elegantní zastavení streamu.
* **Vysoká frekvence:** Tick streamy mohou mít velmi vysokou frekvenci - zajistěte, aby vaše zpracování bylo efektivní.
* **Správa zdrojů:** Streamy po dokončení vždy zrušte, abyste uvolnili zdroje.
* **Zpracování chyb:** Chyby jsou vyvolávány jako výjimky - pro zpracování chyb obalte kód do try/except.
* **Zpracování UUID:** UUID instance terminálu je serverem automaticky vygenerováno, pokud není dodáno.
  Pro explicitní kontrolu (např. ve scénářích streamování) předejte konstruktoru `id_=uuid4()`.

---

## 🔗 Příklady použití

### 1) Monitorování živých ticků pro EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_ticks():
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
        # Přihlásit se k odběru ticků EURUSD
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("Zastavuji tick stream...")

    finally:
        await account.channel.close()

# Spustit
asyncio.run(monitor_ticks())
```

### 2) Monitorování více symbolů se zrušením

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Vytvořit událost zrušení
    cancel_event = asyncio.Event()

    # Zastavit po 30 sekundách
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nZastavuji stream...")

    try:
        # Spustit úlohu automatického zrušení
        cancel_task = asyncio.create_task(auto_cancel())

        # Přihlásit se k odběru více symbolů
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # pro 4místné páry

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) Sledování statistik bid-ask spreadu

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Úložiště statistik
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # Zastavit po 60 sekundách
        stop_task = asyncio.create_task(stop_after_duration(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        await stop_task

        # Vypsat statistiky
        print("\n=== Statistiky spreadu ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  Přijaté ticky: {len(spread_list)}")
            print(f"  Průměrný spread: {avg_spread * 10000:.1f} pips")
            print(f"  Min spread: {min_spread * 10000:.1f} pips")
            print(f"  Max spread: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) Systém cenových upozornění

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def price_alert_system():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Nastavit cenová upozornění
    alerts = {
        "EURUSD": {"above": 1.1000, "below": 1.0900},
        "GBPUSD": {"above": 1.2700, "below": 1.2500},
    }

    triggered = set()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=list(alerts.keys())
        ):
            tick = tick_data.symbol_tick
            symbol = tick.symbol

            if symbol not in alerts:
                continue

            # Zkontrolovat horní práh
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[UPOZORNĚNÍ] {symbol} bid {tick.bid:.5f} "
                          f"je NAD {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # Zkontrolovat dolní práh
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[UPOZORNĚNÍ] {symbol} bid {tick.bid:.5f} "
                          f"je POD {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # Zastavit, pokud se spustila všechna upozornění
            if len(triggered) == len(alerts) * 2:
                print("\nVšechna upozornění spuštěna. Zastavuji...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) Zapisovač ticků do CSV v reálném čase

```python
import asyncio
import csv
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticks_to_csv():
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

    # Zastavit po 5 minutách
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # Otevřít CSV soubor
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # Zapsat do CSV
                writer.writerow([
                    datetime.fromtimestamp(tick.time_msc / 1000).isoformat(),
                    tick.symbol,
                    tick.bid,
                    tick.ask,
                    tick.last,
                    tick.volume_real
                ])

                tick_count += 1

                if tick_count % 100 == 0:
                    print(f"Zaznamenáno {tick_count} ticků...")
                    csvfile.flush()  # Zapsat na disk

        await stop_task
        print(f"\nCelkem zaznamenáno ticků: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) Souběžné monitorování ticků pomocí úloh

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """Zpracovat ticky EURUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Omezit výstup

async def process_gbpusd_ticks(account):
    """Zpracovat ticky GBPUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Omezit výstup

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

    try:
        # Spustit více streamů souběžně
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nZastavuji streamy...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Viz také

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Získat snímek aktuálního ticku (jednorázově)
* [OnTrade](./on_trade.md) - Streamovat obchodní události
* [OnPositionProfit](./on_position_profit.md) - Streamovat aktualizace zisku pozic

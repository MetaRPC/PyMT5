# Fluxul de cotații în timp real

> Abonează-te la cotațiile în timp real pentru instrumentele specificate.

**Date despre API:**

* **API Python:** `MT5Account.on_symbol_tick(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.SubscriptionService`
* **Definiție Protobuf:** `OnSymbolTick` (definit în `mt5-term-api-subscriptions.proto`)

### RPC

* **Serviciu:** `mt5_term_api.SubscriptionService`
* **Metodă:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **Client generat de nivel jos:** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 Pe scurt

* **Ce face.** Transmite în timp real cotațiile instrumentelor alese.
* **De ce e utilă.** Poți urmări prețurile și evoluția pieței sau implementa strategii bazate pe cotații individuale.
* **Frecvență.** Când piața este activă, poți primi multe actualizări pe secundă.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* urmări variațiile prețurilor în timp real;
* implementa strategii bazate pe cotații individuale;
* calcula spread-ul pe baza prețurilor Bid și Ask;
* afișa prețurile într-un tablou de bord;
* detecta imediat variațiile de preț;
* colecta cotații pentru analiză.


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
        Activează fluxul de cotații în timp real pentru instrumentele specificate.

        Valori furnizate:
            OnSymbolTickData: Datele furnizate asincron pentru fiecare cotație.
        """
```

**Mesajul cererii:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // Lista instrumentelor pentru abonament
}
```

---

## 🔽 Parametri

| Parametru            | Tip                            | Descriere                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols` | `list[str]` | Numele instrumentelor pentru abonament, de exemplu `["EURUSD", "GBPUSD"]` |
| `cancellation_event` | `Optional[asyncio.Event]`      | Eveniment de oprire a fluxului (opțional)          |

---

## ⬆️ Rezultat - Generator asincron

Metoda returnează un generator asincron care furnizează obiecte `OnSymbolTickData`.

**Câmpurile obiectului OnSymbolTickData:**

| Câmp                          | Tip                       | Descriere                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick` | `MrpcSubscriptionMqlTick` | Datele cotației, descrise mai jos |
| `terminal_instance_guid_id` | `str` | Identificatorul instanței terminalului |

**Câmpurile obiectului MrpcSubscriptionMqlTick:**

| Câmp          | Tip                           | Descriere                              |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol` | `str` | Numele instrumentului |
| `time` | `google.protobuf.Timestamp` | Ora ultimei actualizări de preț |
| `time_msc` | `int64` | Ora ultimei actualizări de preț, în milisecunde |
| `bid` | `float64` | Prețul Bid curent |
| `ask` | `float64` | Prețul Ask curent |
| `last` | `float64` | Prețul ultimei execuții (Last) |
| `volume` | `uint64` | Volumul corespunzător prețului Last |
| `volume_real` | `float64` | Volumul real corespunzător prețului Last |
| `flags` | `uint32` | Mască de biți cu indicatorii cotației, inclusiv cumpărare și vânzare |


---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**[OnSymbolTick— cum funcționează](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_stream_with_reconnect` poate restabili conexiunea după erori gRPC temporare.
* **Generator asincron:** Parcurge datele cu `async for`.
* **Mai multe instrumente:** Te poți abona la mai multe instrumente în același flux.
* **Anulare:** Transmite un `asyncio.Event` și apelează `event.set()` pentru a semnala oprirea fluxului.
* **Frecvență ridicată:** Prelucrează rapid actualizările pentru a ține pasul cu fluxul.
* **Resurse:** Oprește fluxul când ai terminat.
* **Erori:** Tratează excepțiile din flux într-un bloc `try/except`.
* **UUID:** Serverul generează identificatorul instanței terminalului dacă nu îl transmiți.
  Pentru a-l stabili explicit, transmite `id_=uuid4()` constructorului.

---

## 🔗 Exemple de utilizare

### 1) Urmărește cotațiile EURUSD în timp real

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
        # Activează abonamentul la cotațiile EURUSD
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("Opresc fluxul de cotații...")

    finally:
        await account.channel.close()

# Rulează exemplul
asyncio.run(monitor_ticks())
```

### 2) Urmărește mai multe instrumente cu posibilitatea de anulare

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

    # Creează evenimentul de anulare
    cancel_event = asyncio.Event()

    # Oprește fluxul după 30 de secunde
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nOpresc fluxul...")

    try:
        # Pornește sarcina de oprire automată
        cancel_task = asyncio.create_task(auto_cancel())

        # Abonează-te la mai multe instrumente
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # Pentru perechi la care un pip reprezintă 0,0001

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) Calculează statistici pentru spread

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

    # Păstrează valorile pentru statistici
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # Oprește după 60 de secunde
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

        # Afișează statisticile
        print("\n=== Statistici pentru spread ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  Cotații primite: {len(spread_list)}")
            print(f"  Spread mediu: {avg_spread * 10000:.1f} pips")
            print(f"  Spread minim: {min_spread * 10000:.1f} pips")
            print(f"  Spread maxim: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) Configurează alerte de preț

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

    # Configurează pragurile de alertă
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

            # Verifică dacă prețul a depășit pragul superior
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERTĂ] Pentru {symbol}, prețul Bid de {tick.bid:.5f} "
                          f"este peste pragul de {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # Verifică dacă prețul a coborât sub pragul inferior
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERTĂ] Pentru {symbol}, prețul Bid de {tick.bid:.5f} "
                          f"este sub pragul de {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # Oprește fluxul după declanșarea tuturor alertelor
            if len(triggered) == len(alerts) * 2:
                print("\nToate alertele s-au declanșat. Opresc fluxul...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) Înregistrează cotațiile în timp real într-un fișier CSV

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

    # Oprește după cinci minute
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # Deschide fișierul CSV
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Marcaj de timp', 'Simbol', 'Bid', 'Ask', 'Ultima execuție', 'Volum'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # Scrie cotația în fișierul CSV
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
                    print(f"Am înregistrat {tick_count} cotații...")
                    csvfile.flush()  # Scrie datele din buffer în fișier

        await stop_task
        print(f"\nNumăr total de cotații înregistrate: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) Urmărește fluxurile de cotații simultan

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """Prelucrează cotațiile EURUSD."""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Limitează frecvența afișării

async def process_gbpusd_ticks(account):
    """Prelucrează cotațiile GBPUSD."""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Limitează frecvența afișării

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
        # Rulează fluxurile simultan
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nOpresc fluxurile...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Vezi și

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) — citește ultima cotație printr-un singur apel.
* [OnTrade](./on_trade.md) — urmărește evenimentele de tranzacționare.
* [OnPositionProfit](./on_position_profit.md) — urmărește actualizările profitului pozițiilor.

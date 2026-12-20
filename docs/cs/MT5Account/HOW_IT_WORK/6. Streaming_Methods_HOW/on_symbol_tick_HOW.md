## on_symbol_tick — Jak to funguje

---

## 📌 Přehled

`on_symbol_tick()` je nízkoúrovňová streamovací metoda určená k příjmu **surových tick dat v reálném čase** pro jeden nebo více symbolů.

Metoda poskytuje přístup ke každému tržnímu ticku (bid / ask), ale **neprovádí žádné výpočty ani neudržuje stav**. Veškeré odvozené metriky, analytiku a obchodní logiku implementuje výhradně uživatel.

V tomto příkladu se stream ticků používá ke **sběru statistik bid-ask spreadu** za pevně stanovené časové období.

---

## Signatura metody

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

Klíčové vlastnosti:

* asynchronní streamovací metoda (`async for`)
* vrací stream aktualizací ticků
* nemá vestavěný mechanismus zastavení
* dobu života plně řídí uživatel

---

## 🧩 Příklad kódu — Sledování statistik bid-ask spreadu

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

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== Statistiky spreadu ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  Přijato ticků: {len(values)}")
            print(f"  Průměrný spread: {avg_spread * 10000:.1f} pipů")
            print(f"  Min spread: {min(values) * 10000:.1f} pipů")
            print(f"  Max spread: {max(values) * 10000:.1f} pipů")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Příprava úložiště dat

```python
spreads = defaultdict(list)
```

Vytvoří se struktura pro akumulaci uživatelských dat:

* klíč — název obchodního symbolu
* hodnota — seznam zaznamenaných hodnot spreadu

Metoda `on_symbol_tick()` **neagreguje ani neukládá historii**, takže se všechny statistiky sbírají ručně.

---

### 2️⃣ Řízení doby života streamu

```python
cancel_event = asyncio.Event()
```

Stream nemá vestavěný mechanismus ukončení.

Dobu života streamu plně řídí uživatel pomocí `cancellation_event`.

---

### 3️⃣ Ukončení pomocí asynchronního časovače

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

Pomocná korutina:

* běží paralelně se zpracováním ticků
* čeká po zadaný časový interval
* správně ukončí stream bez výjimek

---

### 4️⃣ Přihlášení ke streamu ticků

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

V této fázi:

* se vytvoří odběr pro zadané symboly
* server začne posílat aktualizace ticků
* každá iterace smyčky odpovídá jednomu tržnímu ticku

Metoda vrací **stream událostí**, nikoli tržní stav.

---

### 5️⃣ Zpracování ticku na straně uživatele

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

Zde se provádí veškerá byznys logika:

* výpočet odvozených hodnot
* agregace dat
* příprava analytiky

API v tomto procesu vystupuje výhradně jako zdroj dat.

---

### 6️⃣ Ukončení streamu a následné zpracování

Poté, co je nastaveno `cancel_event`:

* se stream dat správně ukončí
* uživatelský kód přejde k analýze
* provedou se všechny potřebné výpočty

---

### 7️⃣ Následné zpracování a výpis statistik

```python
print("\n=== Statistiky spreadu ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  Přijato ticků: {len(values)}")
    print(f"  Průměrný spread: {avg_spread * 10000:.1f} pipů")
    print(f"  Min spread: {min(values) * 10000:.1f} pipů")
    print(f"  Max spread: {max(values) * 10000:.1f} pipů")
```

V této fázi je stream již dokončen a kód pracuje **výhradně s nahromaděnými daty**.

Zde se provádí následující:

* iterace přes všechny symboly, pro které byly přijaty ticky
* analýza shromážděných hodnot spreadu
* výpočet agregovaných metrik

---

#### Počet přijatých ticků

```python
len(values)
```

Ukazuje:

* kolik tržních událostí bylo přijato
* skutečnou hustotu streamu
* nepřímé posouzení likvidity symbolu za vybrané období

---

#### Průměrný spread

```python
avg_spread = sum(values) / len(values)
```

Průměrná hodnota se počítá **po dokončení streamu**:

* API neposkytuje hotové agregáty
* výpočty se provádějí na straně uživatele
* vzorec lze upravit pro libovolné požadavky

Převod na pipy:

```python
avg_spread * 10000
```

— jde o uživatelskou konvenci, nikoli součást API.

---

#### Minimální a maximální spread

```python
min(values)
max(values)
```

Umožňuje:

* posoudit rozsah kolísání spreadu
* identifikovat extrémní hodnoty
* porovnat chování různých symbolů

---

## Finální model odpovědnosti

**`on_symbol_tick()`**:

* dodává surové tržní události
* neinterpretuje data
* neřídí dobu života
* neukládá historii

**Uživatelský kód**:

* řídí odběr
* určuje délku zpracování
* počítá metriky
* buduje analytiku nebo strategie

---

## Shrnutí

Tento příklad ilustruje vzor streamování surových dat:

**přihlásit se → přijímat surové ticky → akumulovat data → počítat statistiky**

Klíčové body:

* `on_symbol_tick()` dodává surové tržní ticky (bid/ask), nikoli odvozené metriky
* každý tick je atomická tržní událost
* uživatelský kód je odpovědný za:
  * ukládání historie ticků
  * výpočet odvozených hodnot (spread, průměry, min/max)
  * určení doby života streamu
  * následné zpracování nahromaděných dat

API vystupuje čistě jako zdroj dat, zatímco veškerá analytika, agregace a interpretace zůstávají plně na straně uživatele.

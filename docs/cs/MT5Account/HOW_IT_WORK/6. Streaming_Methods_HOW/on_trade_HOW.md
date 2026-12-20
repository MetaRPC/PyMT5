## on_trade — Jak to funguje

---

## 📌 Přehled

`on_trade()` je nízkoúrovňová streamovací metoda pro přihlášení ke **všem obchodním událostem účtu** v reálném čase.

Poskytuje jednotný stream změn týkajících se:

* pozic
* pokynů
* obchodů

Metoda neodděluje události do různých streamů a neprovádí byznys logiku. Pouze **zaznamenává fakt změny obchodního stavu** a interpretaci a reakci ponechává plně na straně uživatele.

V tomto příkladu se `on_trade()` používá jako **univerzální obchodní logger**, který sleduje a zobrazuje všechny typy obchodních událostí.

---

## Signatura metody

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

Klíčové vlastnosti:

* asynchronní streamovací metoda (`async for`)
* vrací stream obchodních událostí účtu
* kombinuje pozice, pokyny a obchody
* nemá vestavěný timeout
* lze ji zastavit pomocí `cancellation_event` nebo externího přerušení

---

## 🧩 Příklad kódu — Logger obchodních událostí

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | Index: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | Index: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | Index: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | Index: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Index: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Celkem zalogováno událostí: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nZastavuji logger. Celkem událostí: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Přihlášení k obchodním událostem

```python
async for trade_data in account.on_trade():
```

Vytvoří se odběr streamu obchodních změn:

* server posílá aktualizace o jakékoli obchodní události
* stream běží nepřetržitě
* každá iterace je **dávka změn**, nikoli jedna událost

---

### 2️⃣ Kontejner událostí `event_data`

```python
event = trade_data.event_data
```

`event_data` obsahuje seznamy změn seskupené podle typů:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

Každý seznam může být prázdný nebo obsahovat více prvků.

---

### 3️⃣ Zpracování událostí jako seznamů

```python
for pos in event.new_positions:
```

Jediná obchodní aktualizace může zahrnovat **více událostí stejného typu**.

Proto:

* zpracování se vždy provádí pomocí smyček
* nelze předpokládat jeden objekt na aktualizaci
* kód je odolný vůči vysoké obchodní aktivitě

---

### 4️⃣ Logování faktů o událostech

Pro každou detekovanou událost:

* se zaznamená lokální čas
* se inkrementuje počítadlo událostí
* se zobrazí typ události a její index

Příklad logu:

```
[2026-02-05 12:01:22] NEW_POSITION | Index: 123456
```

---

### 5️⃣ Počítadlo událostí

```python
event_count += 1
```

Počítadlo se používá pro:

* monitorování aktivity streamu
* ladicí statistiky
* periodický výpis stavu loggeru

```python
if event_count % 10 == 0:
```

Každých 10 událostí se zobrazí průběžné shrnutí.

---

### 6️⃣ Ukončení streamu

V tomto příkladu je stream považován za nekonečný:

* ukončení se provádí ručně (`Ctrl+C`)
* `KeyboardInterrupt` je explicitně zachycen
* připojení se správně uzavře

---

## Finální model odpovědnosti

**`on_trade()`**:

* dodává obchodní události
* kombinuje pozice, pokyny a obchody
* neinterpretuje změny
* nečiní obchodní rozhodnutí

**Uživatelský kód**:

* vybírá, které události zpracovat
* implementuje logiku reakce nebo logování
* řídí dobu života streamu

---

## Shrnutí

Tento příklad ilustruje vzor streamování jednotných obchodních událostí:

**přihlásit se → přijímat obchodní události → klasifikovat podle typu → zpracovat každou kategorii**

Klíčové body:

* `on_trade()` dodává jednotný stream veškeré obchodní aktivity (pozice, pokyny, obchody)
* každá aktualizace může obsahovat více typů událostí současně
* uživatelský kód je odpovědný za:
  * iteraci přes seznamy událostí (`new_positions`, `disappeared_positions` atd.)
  * klasifikaci typů událostí
  * implementaci byznys logiky pro každý typ události
  * logování nebo reakci na změny

API vystupuje jako komplexní zdroj obchodních událostí, který kombinuje pozice, pokyny a obchody do jediného streamu, zatímco veškeré zpracování událostí a byznys logika zůstávají plně na straně uživatele.

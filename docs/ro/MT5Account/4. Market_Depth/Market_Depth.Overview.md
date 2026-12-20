# MT5Account: adâncimea pieței

> Activează și gestionează abonamentele la datele privind adâncimea pieței (DOM). Consultă registrul de ordine pentru a analiza lichiditatea și a urmări nivelurile Bid și Ask.

## 📁 Metode disponibile

### Operațiuni cu registrul de ordine

* **[market_book_add](./market_book_add.md)** — activează abonamentul la registrul unui instrument.
* **[market_book_get](./market_book_get.md)** — citește starea curentă a registrului.
* **[market_book_release](./market_book_release.md)** — închide abonamentul.

---

## 📚 Tutoriale pas cu pas

Toate metodele de mai jos sunt asincrone. Tutorialele explică exemplele în detaliu.

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** — exemple de abonare.
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** — exemple de analiză a registrului.
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** — exemple de eliberare a resurselor.

---

## 🧭 Pe scurt

* **market_book_add** — abonează-te la datele de piață de nivel 2 pentru instrument.
* **market_book_get** — citește nivelurile Bid și Ask din registru.
* **market_book_release** — închide abonamentul și eliberează resursele.

> Abonează-te o singură dată cu `market_book_add`, citește periodic registrul cu `market_book_get` și închide abonamentul cu `market_book_release`.

---

## Alegerea metodei

| Dacă ai nevoie să | Metodă | Rezultat | Parametru principal |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| Activezi abonamentul la registru | `market_book_add` | `MarketBookAddData` | `symbol` |
| Citești starea curentă a registrului | `market_book_get` | `MarketBookGetData` | `symbol` |
| Închizi abonamentul | `market_book_release` | `MarketBookReleaseData` | `symbol` |
| Analizezi lichiditatea la cumpărare și la vânzare | `market_book_get` | `MarketBookGetData` | `symbol` |
| Urmărești fluxul ordinelor | `market_book_get` | `MarketBookGetData` | `symbol` (apel repetat în buclă) |
| Cauți niveluri de suport și rezistență | `market_book_get` | `MarketBookGetData` | `symbol` |

---

## ℹ️ Detalii de utilizare

* **Disponibilitate:** Verifică dacă brokerul oferă date DOM pentru instrument.
* **Abonament obligatoriu:** Apelează `market_book_add` înainte de `market_book_get`.
* **Selectarea instrumentului:** Adaugă instrumentul în Market Watch înainte de abonare.
* **Eliberarea resurselor:** Apelează `market_book_release` la final.
* **Listă goală:** Rezultatul poate fi gol când lipsesc datele sau când abonamentul nu este activ.
* **Apeluri asincrone:** Folosește `await` la toate operațiunile DOM.
* **Reconectare automată:** Metodele folosesc `execute_with_reconnect`.
* **Per instrument:** Activează și închide separat abonamentul fiecărui instrument.
* **Tipul ordinului:** În `MrpcMqlBookInfo`, valorile 0 și 2 indică vânzarea, iar 1 și 3 indică cumpărarea.
* **Volum:** Folosește `volume_real` (`double`) pentru volumul cu zecimale.
* **Monitorizare:** Registrul se actualizează în timp real. Pentru a urmări modificările, apelează repetat `market_book_get`.

---

## 🟢 Exemple scurte

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Activează abonamentul la registru
async def subscribe_dom():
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
        # Activează abonamentul pentru EURUSD
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[OK] Abonament activ la registrul EURUSD")
        else:
            print(f"[EROARE] Abonarea a eșuat")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# Citește registrul de ordine
async def get_dom():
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
        # Activează mai întâi abonamentul
        await account.market_book_add("EURUSD")

        # Citește starea curentă a registrului
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] Registrul EURUSD are {len(dom_data.mql_book_infos)} niveluri")

        for entry in dom_data.mql_book_infos[:5]:  # Afișează primele cinci niveluri
            entry_type = "VÂNZARE" if entry.type in [0, 2] else "CUMPĂRARE"
            print(f"{entry_type:<6} {entry.price:.5f} Volum: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# Închide abonamentul
async def unsubscribe_dom():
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
        # Activează abonamentul
        await account.market_book_add("EURUSD")

        # Analizează datele
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALIZĂ] {len(dom_data.mql_book_infos)} niveluri")

        # Închide abonamentul la final
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[OK] Abonamentul a fost închis")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# Activează, monitorizează și închide abonamentul
async def dom_workflow():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"

    try:
        # 1. Activează abonamentul la registru
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[EROARE] Abonarea pentru {symbol} a eșuat")
            return

        print(f"[1] Abonament activ la registrul {symbol}")

        # 2. Urmărește registrul timp de 10 secunde
        print(f"[2] Monitorizez registrul...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # Calculează lichiditatea
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] Niveluri: {len(dom_data.mql_book_infos)}, "
                  f"cumpărare: {buy_volume:.2f}, vânzare: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. Închide abonamentul
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] Abonamentul a fost închis")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# Analizează diferența dintre Bid și Ask
async def analyze_spread():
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
        symbol = "EURUSD"

        # Activează abonamentul și citește registrul
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Separă ordinele de cumpărare de cele de vânzare
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  Cel mai bun Bid: {best_bid.price:.5f}")
            print(f"  Cel mai bun Ask: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pips")

        # Închide abonamentul
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# Urmărește mai multe instrumente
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

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # Activează abonamentele
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[ABONAT] {symbol}")

        # Urmărește toate instrumentele
        print("\n[MONITORIZARE] Registrul fiecărui instrument:")

        for _ in range(5):  # Repetă monitorizarea de cinci ori
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} Niveluri: {len(dom_data.mql_book_infos):<4} "
                      f"cumpărare: {buy_volume:>8.2f}  vânzare: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # Închide toate abonamentele
        print("\n[DEZABONARE] Închid toate abonamentele...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# Gestionar de context pentru închiderea automată a abonamentului
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Închide automat abonamentul la ieșirea din context."""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Abonarea la registrul {symbol} a eșuat")
        yield
    finally:
        await account.market_book_release(symbol)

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
        # Abonamentul se închide automat la ieșire
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} niveluri")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# Identifică nivelurile cu volum ridicat
async def find_key_levels():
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
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Identifică cele cinci niveluri cu cel mai mare volum
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[NIVELURI IMPORTANTE] {symbol} — cele mai mari cinci volume:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "VÂNZARE" if entry.type in [0, 2] else "CUMPĂRARE"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} loturi")

        # Închide abonamentul
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 Vezi și

* **Instrumente:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) — adaugă instrumentul în Market Watch înainte de abonare.
* **Prețuri:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) — citește ultima cotație.
* **Fluxuri:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) — urmărește cotațiile în timp real.

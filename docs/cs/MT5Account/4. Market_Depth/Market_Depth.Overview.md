# MT5Account - Hloubka trhu - Přehled

> Přihlaste se k odběru, získávejte a spravujte data hloubky trhu (Depth of Market, DOM): sledujte knihu pokynů, analyzujte likviditu, sledujte úrovně bid/ask.

## 📁 Co zde najdete

### Operace DOM

* **[market_book_add](./market_book_add.md)** - přihlášení k odběru aktualizací DOM pro symbol.
* **[market_book_get](./market_book_get.md)** - získání aktuálních dat DOM.
* **[market_book_release](./market_book_release.md)** - odhlášení z odběru aktualizací DOM.

---

## 📚 Podrobné návody krok za krokem

**Poznámka:** Všechny operace DOM jsou asynchronní metody. Podrobné příklady najdete na stránkách jednotlivých metod.

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - Příklady odběru
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - Vzory analýzy DOM
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - Příklady uvolnění prostředků

---

## 🧭 Jednoduše řečeno

* **market_book_add** -> **přihlaste se k odběru** tržních dat úrovně 2 (kniha pokynů).
* **market_book_get** -> **získejte** aktuální snímek DOM s úrovněmi bid/ask.
* **market_book_release** -> **odhlaste se** a po dokončení uvolněte prostředky.

> Orientační pravidlo: **přihlaste se jednou** pomocí `market_book_add`, **opakovaně se dotazujte** pomocí `market_book_get`, **ukliďte** pomocí `market_book_release`.

---

## Rychlý výběr

| Pokud potřebujete...                             | Použijte              | Vrací                      | Klíčové vstupy                      |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| Přihlásit se k odběru aktualizací DOM            | `market_book_add`     | MarketBookAddData          | symbol                              |
| Získat aktuální snímek knihy pokynů              | `market_book_get`     | MarketBookGetData          | symbol                              |
| Odhlásit se z odběru DOM                         | `market_book_release` | MarketBookReleaseData      | symbol                              |
| Analyzovat likviditu bid/ask                     | `market_book_get`     | MarketBookGetData          | symbol                              |
| Sledovat tok pokynů                              | `market_book_get`     | MarketBookGetData          | symbol (ve smyčce)                  |
| Najít úrovně support/rezistence                  | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ Křížové odkazy a úskalí

* **Podpora brokera:** Ne všichni brokeři poskytují data DOM - ověřte si to u svého brokera.
* **Vyžadován odběr:** Před voláním `market_book_get` je nutné zavolat `market_book_add`.
* **Symbol musí být vybrán:** Před přihlášením k odběru zajistěte, aby byl symbol v Market Watch.
* **Vždy uvolněte:** Po dokončení zavolejte `market_book_release` pro uvolnění prostředků.
* **Prázdná data:** Vrací prázdný seznam, pokud nejsou k dispozici data DOM nebo není aktivní odběr.
* **Asynchronní metody:** Všechny operace DOM jsou asynchronní - použijte `await`.
* **Automatické opětovné připojení:** Všechny metody mají vestavěné opětovné připojení přes `execute_with_reconnect`.
* **Pro každý symbol zvlášť:** Přihlašujte/odhlašujte každý symbol samostatně.
* **Enum type:** V `MrpcMqlBookInfo` jsou typy 0 a 2 = pokyny SELL, typy 1 a 3 = pokyny BUY.
* **Pole objemu:** Místo `volume` (int64) používejte `volume_real` (double).
* **Data v reálném čase:** DOM se aktualizuje v reálném čase, pro sledování volejte `market_book_get` opakovaně.

---

## 🟢 Minimální ukázky

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Přihlášení k odběru DOM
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
        # Přihlášení k odběru DOM pro EURUSD
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[ÚSPĚCH] Přihlášeno k odběru DOM pro EURUSD")
        else:
            print(f"[SELHALO] Nepodařilo se přihlásit k odběru")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# Získání dat DOM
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
        # Nejprve se přihlaste k odběru
        await account.market_book_add("EURUSD")

        # Získání snímku DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD má {len(dom_data.mql_book_infos)} úrovní")

        for entry in dom_data.mql_book_infos[:5]:  # Zobrazit prvních 5
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} Obj: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# Odhlášení z odběru DOM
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
        # Přihlášení k odběru
        await account.market_book_add("EURUSD")

        # Provést analýzu...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALÝZA] {len(dom_data.mql_book_infos)} úrovní")

        # Po dokončení se odhlásit
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[ÚSPĚCH] DOM uvolněn")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# Kompletní pracovní postup DOM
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
        # 1. Přihlášení k odběru DOM
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[CHYBA] Nepodařilo se přihlásit k odběru pro {symbol}")
            return

        print(f"[1] Přihlášeno k odběru DOM pro {symbol}")

        # 2. Sledování DOM po dobu 10 sekund
        print(f"[2] Sledování DOM...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # Výpočet likvidity
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] Úrovně: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. Odhlášení z odběru
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM úspěšně uvolněn")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# Analýza spreadu bid/ask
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

        # Přihlášení k odběru a získání DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Oddělení pokynů buy a sell
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  Nejlepší Bid: {best_bid.price:.5f}")
            print(f"  Nejlepší Ask: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pips")

        # Úklid
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# Sledování více symbolů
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
        # Přihlášení k odběru všech symbolů
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[PŘIHLÁŠENO] {symbol}")

        # Sledování všech symbolů
        print("\n[SLEDOVÁNÍ] DOM pro všechny symboly:")

        for _ in range(5):  # Sledovat po 5 iterací
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} Úrovně: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # Odhlášení ze všech symbolů
        print("\n[UVOLŇUJI] Všechny odběry...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# Context manager pro automatický úklid
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager pro automatický úklid odběru DOM"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Nepodařilo se přihlásit k odběru DOM pro {symbol}")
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
        # DOM se při ukončení automaticky uvolní
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} úrovní")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# Nalezení klíčových úrovní likvidity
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

        # Nalezení 5 úrovní s nejvyšším objemem
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[KLÍČOVÉ ÚROVNĚ] {symbol} - Top 5 úrovní podle objemu:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lotů")

        # Úklid
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 Viz také

* **Symboly:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - přidání symbolu do Market Watch před přihlášením k odběru
* **Ceny:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - získání aktuálních cen tick
* **Streaming:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - stream ticků v reálném čase

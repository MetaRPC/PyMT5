# MT5Account - Markkinasyvyys - Yleiskatsaus

> Tilaa markkinasyvyyden (DOM) tiedot, hae ne ja hallitse niitä: valvo toimeksiantokirjaa, analysoi likviditeettiä, seuraa bid/ask-tasoja.

## 📁 Mitä täältä löytyy

### DOM-operaatiot

* **[market_book_add](./market_book_add.md)** - tilaa symbolin DOM-päivitykset.
* **[market_book_get](./market_book_get.md)** - hae nykyiset DOM-tiedot.
* **[market_book_release](./market_book_release.md)** - peru DOM-päivitysten tilaus.

---

## 📚 Vaiheittaiset oppaat

**Huomautus:** Kaikki DOM-operaatiot ovat asynkronisia metodeja. Katso yksityiskohtaiset esimerkit kunkin metodin sivulta.

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - Tilausesimerkkejä
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - DOM-analyysin mallit
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - Resurssien vapautuksen esimerkkejä

---

## 🧭 Selkokielellä

* **market_book_add** -> **tilaa** tason 2 markkinatiedot (toimeksiantokirja).
* **market_book_get** -> **hae** nykyinen DOM-tilannekuva bid/ask-tasoineen.
* **market_book_release** -> **peru tilaus** ja vapauta resurssit, kun olet valmis.

> Nyrkkisääntö: **tilaa kerran** komennolla `market_book_add`, **kysele toistuvasti** komennolla `market_book_get`, **vapauta resurssit** komennolla `market_book_release`.

---

## Nopea valinta

| If you need...                                   | Use                   | Returns                    | Key inputs                          |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| Tilaa DOM-päivitykset                            | `market_book_add`     | MarketBookAddData          | symbol                              |
| Hae nykyisen toimeksiantokirjan tilannekuva      | `market_book_get`     | MarketBookGetData          | symbol                              |
| Peru DOM-tilaus                                  | `market_book_release` | MarketBookReleaseData      | symbol                              |
| Analysoi bid/ask-likviditeetti                   | `market_book_get`     | MarketBookGetData          | symbol                              |
| Valvo toimeksiantovirtaa                         | `market_book_get`     | MarketBookGetData          | symbol (silmukassa)                 |
| Etsi tuki-/vastustasot                           | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ Ristiviittaukset ja sudenkuopat

* **Broker-tuki:** Kaikki brokerit eivät tarjoa DOM-tietoja - tarkista asia brokeriltasi.
* **Tilaus vaaditaan:** `market_book_add` on kutsuttava ennen `market_book_get`-kutsua.
* **Symboli on valittava:** Varmista, että symboli on Market Watch -ikkunassa ennen tilaamista.
* **Vapauta aina:** Kutsu `market_book_release`, kun olet valmis, vapauttaaksesi resurssit.
* **Tyhjä data:** Palauttaa tyhjän listan, jos DOM-tietoja ei ole saatavilla tai tilausta ei ole.
* **Asynkroniset metodit:** Kaikki DOM-operaatiot ovat asynkronisia - käytä `await`.
* **Automaattinen uudelleenyhdistäminen:** Kaikissa metodeissa on sisäänrakennettu uudelleenyhdistäminen `execute_with_reconnect`-kutsun kautta.
* **Symbolikohtaisesti:** Tilaa/peru tilaus jokaiselle symbolille erikseen.
* **Type-enum:** `MrpcMqlBookInfo`-viestissä tyypit 0 ja 2 = SELL-toimeksiannot, tyypit 1 ja 3 = BUY-toimeksiannot.
* **Volyymikentät:** Käytä `volume_real` (double) kentän `volume` (int64) sijaan.
* **Reaaliaikainen data:** DOM päivittyy reaaliajassa, kutsu `market_book_get` toistuvasti valvontaa varten.

---

## 🟢 Minimaaliset koodinpätkät

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Tilaa DOM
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
        # Tilaa EURUSD:n DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Tilattu EURUSD DOM")
        else:
            print(f"[FAILED] Tilaus epäonnistui")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# Hae DOM-tiedot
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
        # Tilaa ensin
        await account.market_book_add("EURUSD")

        # Hae DOM-tilannekuva
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD:ssa on {len(dom_data.mql_book_infos)} tasoa")

        for entry in dom_data.mql_book_infos[:5]:  # Näytä ensimmäiset 5
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} Vol: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# Peru DOM-tilaus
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
        # Tilaa
        await account.market_book_add("EURUSD")

        # Tee analyysi...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} tasoa")

        # Peru tilaus, kun valmis
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCESS] DOM vapautettu")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# Täydellinen DOM-työnkulku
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
        # 1. Tilaa DOM
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Tilaus symbolille {symbol} epäonnistui")
            return

        print(f"[1] Tilattu {symbol} DOM")

        # 2. Valvo DOM:ia 10 sekuntia
        print(f"[2] Valvotaan DOM:ia...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # Laske likviditeetti
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] Tasoja: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. Peru tilaus
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM vapautettu onnistuneesti")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# Analysoi bid/ask-spread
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

        # Tilaa ja hae DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Erottele osto- ja myyntitoimeksiannot
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  Paras Bid: {best_bid.price:.5f}")
            print(f"  Paras Ask: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pips")

        # Vapauta resurssit
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# Valvo useita symboleita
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
        # Tilaa kaikki symbolit
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[SUBSCRIBED] {symbol}")

        # Valvo kaikkia symboleita
        print("\n[MONITORING] Kaikkien symbolien DOM:")

        for _ in range(5):  # Valvo 5 iteraation ajan
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} Tasoja: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # Peru kaikkien symbolien tilaus
        print("\n[RELEASING] Kaikki tilaukset...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# Context manager automaattista resurssien vapautusta varten
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager DOM-tilauksen automaattista vapautusta varten"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Tilaus symbolin {symbol} DOM:iin epäonnistui")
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
        # DOM vapautetaan automaattisesti poistuttaessa
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} tasoa")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# Etsi keskeiset likviditeettitasot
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

        # Etsi 5 suurimman volyymin tasoa
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[KESKEISET TASOT] {symbol} - 5 suurimman volyymin tasoa:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lots")

        # Vapauta resurssit
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 Katso myös

* **Symbolit:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - lisää symboli Market Watch -ikkunaan ennen tilaamista
* **Hinnat:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - hae nykyiset tick-hinnat
* **Suoratoisto:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - reaaliaikainen tick-stream

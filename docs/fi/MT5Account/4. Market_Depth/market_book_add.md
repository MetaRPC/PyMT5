# Tilaa markkinasyvyys (DOM)

> **Pyyntö:** Tilaa symbolin markkinasyvyyden (toimeksiantokirjan) päivitykset.

**API-tiedot:**

* **Python API:** `MT5Account.market_book_add(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.MarketInfo`
* **Proto-määritelmä:** `MarketBookAdd` (määritelty tiedostossa `mt5-term-api-market-info.proto`)
* **Tämän metodin enumit:** 0 enumia (yksinkertainen boolean-tulos)

### RPC

* **Palvelu:** `mt5_term_api.MarketInfo`
* **Metodi:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **Matalan tason client (generoitu):** `MarketInfoStub.MarketBookAdd(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_add(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookAddData:
        """
        Avaa symbolin markkinasyvyyden (DOM) ja tilaa päivitykset.

        Returns:
            MarketBookAddData: Tilauksen tulos.
        """
```

**Pyyntöviesti:**

```protobuf
MarketBookAddRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 Syöte

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Symbolin nimi (esim. "EURUSD")                |
| `deadline`           | `Optional[datetime]`           | Operaation aikaraja (valinnainen)             |
| `cancellation_event` | `Optional[asyncio.Event]`      | Tapahtuma pyynnön peruuttamiseksi (valinnainen) |

---

## ⬆️ Tuloste

Palauttaa `MarketBookAddData`-objektin.

**MarketBookAddData-kentät:**

| Field                  | Type   | Description                          |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | True, jos tilaus onnistui            |

---

## 💬 Vain olennainen

* **Mikä se on.** Tilaa symbolin tason 2 markkinatiedot (toimeksiantokirja).
* **Miksi tarvitset sitä.** Vaaditaan ennen kuin voit kutsua `market_book_get` DOM-tietojen hakemiseksi.
* **Kertatilaus.** Kutsu kerran symbolia kohden ja käytä sitten `market_book_get` tietojen hakemiseen.

---

## 🎯 Tarkoitus

Käytä sitä seuraaviin:

* Markkinasyvyyden (DOM) päivitysten tilaaminen
* Tason 2 datan käytön mahdollistaminen symbolille
* Toimeksiantokirjan analyysin valmistelu
* Bid/ask-likviditeettitasojen valvonta
* Markkinan mikrorakenteen analysointi

---

## 📚 Opas

Yksityiskohtainen rivi riviltä -selitys esimerkkeineen:
**[market_book_add - Näin se toimii](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 Huomautukset ja vinkit

* **Automaattinen uudelleenyhdistäminen:** Kaikissa `MT5Account`-metodeissa on sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan, ja ne yhdistävät automaattisesti uudelleen `execute_with_reconnect`-kutsun kautta.
* **Tilaus vaaditaan:** Tämä on kutsuttava ennen `market_book_get`-kutsua.
* **Symboli on valittava:** Varmista, että symboli on Market Watch -ikkunassa ennen tilaamista.
* **Broker-tuki:** Kaikki brokerit eivät tarjoa DOM-tietoja.
* **Resurssien vapautus:** Kutsu `market_book_release`, kun olet valmis, peruaksesi tilauksen.
* **Yksi tilaus:** Sinun tarvitsee tilata vain kerran symbolia kohden.
* **Tarkista onnistuminen:** Varmista aina `opened_successfully == True`.

---

## 🔗 Käyttöesimerkit

### 1) Tilaa EURUSD:n DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        # Tilaa DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Tilattu EURUSD DOM")
        else:
            print(f"[FAILED] DOM-tilaus epäonnistui")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) Tilaa ja varmista

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_and_verify():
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

        # Varmista ensin, että symboli on valittu Market Watch -ikkunassa
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] Symboli {symbol} valittu Market Watch -ikkunassa")

        # Tilaa nyt DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] Tilattu {symbol} DOM onnistuneesti")

            # Varmista hakemalla DOM-tiedot
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM:ssa on {len(dom_data.mql_book_infos)} tasoa")
        else:
            print(f"[2] DOM-tilaus epäonnistui")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) Tilaa useita symboleita

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_multiple():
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
        for symbol in symbols:
            result = await account.market_book_add(symbol)

            if result.opened_successfully:
                print(f"[OK] {symbol} - DOM tilattu")
            else:
                print(f"[FAIL] {symbol} - Tilaus epäonnistui")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) Tilaa virheenkäsittelyllä

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def subscribe_with_error_handling():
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
        # Tilaa DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] Tilattu {symbol} DOM")
            return True
        else:
            print(f"[WARNING] Tilaus palautti false")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API-VIRHE] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] Odottamaton virhe: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) Tarkista brokerin DOM-tuki

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def check_dom_support():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    test_symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

    try:
        print("DOM-tuen tarkistus symboleille:\n")
        print(f"{'Symboli':<10} {'DOM-tuki':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # Yritä hakea DOM-tiedot
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'KYLLÄ ('+str(len(dom_data.mql_book_infos))+' tasoa)':<15}")
                    else:
                        print(f"{symbol:<10} {'EI DATAA':<15}")

                    # Vapauta resurssit
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'EI TUETTU':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'ERROR':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) Tilaa ja valvo DOM:ia

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Tilaa ja valvo DOM:ia määritetyn ajan"""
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
        # Tilaa DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Tilaus symbolin {symbol} DOM:iin epäonnistui")
            return

        print(f"[SUBSCRIBED] Valvotaan {symbol} DOM:ia {duration} sekuntia\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # Hae nykyinen DOM-tila
            dom_data = await account.market_book_get(symbol)

            # Tyhjennä näyttö
            print("\033[2J\033[H")

            print(f"=== {symbol} markkinasyvyys ===")
            print(f"Tasoja yhteensä: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Tyyppi':<10} {'Hinta':<15} {'Volyymi':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # Näytä ensimmäiset 10 tasoa
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # Päivitä joka sekunti

        # Peru tilaus, kun valmis
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Lopetettiin {symbol} DOM:in valvonta")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 Katso myös

* [MarketBookGet](./market_book_get.md) - Hae nykyiset DOM-tiedot
* [MarketBookRelease](./market_book_release.md) - Peru DOM-tilaus
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Lisää symboli Market Watch -ikkunaan

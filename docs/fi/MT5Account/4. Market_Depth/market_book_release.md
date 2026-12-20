# Peru markkinasyvyyden tilaus

> **Pyyntö:** Peru symbolin markkinasyvyyden (toimeksiantokirja) päivitysten tilaus.

**API-tiedot:**

* **Python API:** `MT5Account.market_book_release(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.MarketInfo`
* **Proto-määritelmä:** `MarketBookRelease` (määritelty tiedostossa `mt5-term-api-market-info.proto`)
* **Tämän metodin enumit:** 0 enumia (yksinkertainen boolean-tulos)

### RPC

* **Palvelu:** `mt5_term_api.MarketInfo`
* **Metodi:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **Matalan tason client (generoitu):** `MarketInfoStub.MarketBookRelease(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_release(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookReleaseData:
        """
        Sulkee symbolin markkinasyvyyden (DOM) ja peruu päivitysten tilauksen.

        Returns:
            MarketBookReleaseData: Tilauksen peruutuksen tulos.
        """
```

**Pyyntöviesti:**

```protobuf
MarketBookReleaseRequest {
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

Palauttaa `MarketBookReleaseData`-objektin.

**MarketBookReleaseData-kentät:**

| Field                  | Type   | Description                          |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | True, jos tilauksen peruutus onnistui|

---

## 💬 Vain olennainen

* **Mikä se on.** Peruu symbolin tason 2 markkinatietojen (toimeksiantokirja) tilauksen.
* **Miksi tarvitset sitä.** Vapauta resurssit ja lopeta DOM-päivitysten vastaanotto, kun niitä ei enää tarvita.
* **Paras käytäntö.** Kutsu aina, kun olet lopettanut DOM:in valvonnan, vapauttaaksesi resurssit.

---

## 🎯 Tarkoitus

Käytä sitä seuraaviin:

* DOM-päivitysten tilauksen peruuttaminen
* Järjestelmäresurssien vapauttaminen
* Siivoaminen DOM-analyysin jälkeen
* Markkinasyvyyden valvonnan lopettaminen
* Tilauksen elinkaaren hallinta
* Kaistankäytön vähentäminen

---

## 📚 Opas

Yksityiskohtainen rivi riviltä -selitys esimerkkeineen:
**[MarketBookRelease - Näin se toimii](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 Huomautukset ja vinkit

* **Automaattinen uudelleenyhdistäminen:** Kaikissa `MT5Account`-metodeissa on sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan, ja ne yhdistävät automaattisesti uudelleen `execute_with_reconnect`-kutsun kautta.
* **Resurssien vapautus:** Kutsu tätä aina, kun olet lopettanut DOM:in valvonnan.
* **Ei virhettä, jos ei tilausta:** Turvallista kutsua, vaikka tilausta ei olisi parhaillaan voimassa.
* **Symbolikohtaisesti:** Jokainen symboli on vapautettava erikseen.
* **Parina add:n kanssa:** Jokaisella `market_book_add`-kutsulla tulisi olla vastaava `market_book_release`-kutsu.
* **Istunnon siivous:** Tilaukset säilyvät, kunnes ne vapautetaan nimenomaisesti tai istunto päättyy.
* **Tarkista onnistuminen:** Varmista aina `closed_successfully == True`.

---

## 🔗 Käyttöesimerkit

### 1) Perustilauksen peruutus

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        symbol = "EURUSD"

        # Tilaa DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] {symbol} DOM")

        # Tee analyysiä...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} DOM-tasoa")

        # Peru tilaus, kun valmis
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] {symbol} DOM vapautettu")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) Context manager -malli

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager DOM-tilauksen automaattista vapautusta varten"""
    try:
        # Tilaa
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Tilaus symbolin {symbol} DOM:iin epäonnistui")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        # Vapauta aina poistuttaessa
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")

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
        async with dom_subscription(account, "EURUSD"):
            # DOM on aktiivinen tässä
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} DOM-tasoa")
        # DOM vapautetaan automaattisesti tässä

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) Vapauta useita symboleita

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def release_multiple_symbols():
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
        # Tilaa useita symboleita
        print("[SUBSCRIBING] Useisiin symboleihin...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} tilattu")

        # Tee analyysiä...
        await asyncio.sleep(5)

        # Vapauta kaikki symbolit
        print("\n[RELEASING] Kaikki tilaukset...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} vapautettu")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) Virheenkäsittely ja siivous

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def safe_dom_usage():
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
    subscribed = False

    try:
        # Tilaa
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Tilaus symbolille {symbol} epäonnistui")
            return

        subscribed = True
        print(f"[SUBSCRIBED] {symbol} DOM")

        # Suorita analyysi
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} tasoa")

    except ApiExceptionMT5 as e:
        print(f"[API-VIRHE] {e}")

    except Exception as e:
        print(f"[ERROR] Odottamaton virhe: {e}")

    finally:
        # Siivoa aina, jos tilaus on voimassa
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] {symbol} DOM vapautettu onnistuneesti")
                else:
                    print(f"[WARNING] Symbolin {symbol} DOM:in vapautus epäonnistui")
            except Exception as e:
                print(f"[SIIVOUSVIRHE] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) Tilausten hallintaluokka

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """Tilaa DOM ja seuraa tilauksia"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] {symbol} (Yhteensä: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Tilaus symbolille {symbol} epäonnistui")
            return False

    async def unsubscribe(self, symbol: str):
        """Peru DOM-tilaus"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol} ei ole aktiivisten tilausten joukossa")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol} (Jäljellä: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Tilauksen peruutus symbolille {symbol} epäonnistui")
            return False

    async def release_all(self):
        """Vapauta kaikki aktiiviset tilaukset"""
        print(f"[RELEASING] Kaikki {len(self.active_subscriptions)} tilausta...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] Kaikki tilaukset vapautettu")

    def list_active(self):
        """Listaa kaikki aktiiviset tilaukset"""
        return list(self.active_subscriptions)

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

    manager = DOMSubscriptionManager(account)

    try:
        # Tilaa useita symboleita
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] Tilaukset: {manager.list_active()}")

        # Tee analyysiä...
        await asyncio.sleep(5)

        # Vapauta tietty symboli
        await manager.unsubscribe("GBPUSD")

        # Vapauta kaikki jäljellä olevat
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) Väliaikainen DOM-tilannekuvan apufunktio

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Apufunktio, joka hakee nopeasti DOM-tilannekuvan ja siivoaa automaattisesti.
    Tilaa -> Hae tiedot -> Vapauta
    """
    try:
        # Tilaa
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Tilaus symbolille {symbol} epäonnistui")
            return None

        # Hae DOM-tiedot
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # Vapauta aina
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] Siivousvirhe: {e}")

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
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        for symbol in symbols:
            print(f"\n[SNAPSHOT] Haetaan {symbol} DOM...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  Tasoja: {len(dom_data.mql_book_infos)}")
                print(f"  BUY-volyymi: {buy_volume:.2f} lots")
                print(f"  SELL-volyymi: {sell_volume:.2f} lots")

            await asyncio.sleep(1)  # Lyhyt tauko tilannekuvien välillä

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Katso myös

* [MarketBookAdd](./market_book_add.md) - Tilaa DOM-päivitykset
* [MarketBookGet](./market_book_get.md) - Hae DOM-tiedot
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Hallitse Market Watch -symboleita

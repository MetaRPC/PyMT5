# Symbolin synkronoinnin tarkistaminen

> **Pyyntö:** tarkista, onko symbolin data synkronoitu palvelimen kanssa.

**API-tiedot:**

* **Matalan tason API:** `MT5Account.symbol_is_synchronized(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.MarketInfo`
* **Proto-määrittely:** `SymbolIsSynchronized` (defined in `mt5-term-api-market-info.proto`)

### RPC

* **Palvelu:** `mt5_term_api.MarketInfo`
* **Metodi:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **Matalan tason asiakas (generoitu):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 Vain olennainen

* **Mikä se on.** Tarkista, onko symbolin markkinadata tällä hetkellä synkronoitu brokerin palvelimen kanssa.
* **Miksi tarvitset sitä.** Varmista, että symbolilla on kelvollinen, ajantasainen data ennen hintojen kyselyä tai toimeksiantojen lähettämistä.
* **Milloin käyttää.** Symbolin valinnan jälkeen, ennen tick-datan lukemista tai symbolin saatavuuden validointia.

---

## 🎯 Tarkoitus

Käytä sitä symbolin datan saatavuuden varmistamiseen:

* Tarkista symbolin synkronointitila ennen kaupankäyntiä
* Validoi symbolin data `symbol_select()`-kutsun jälkeen
* Varmista, että tick-data on ajantasaista ja kelvollista
* Diagnosoi puuttuva tai vanhentunut markkinadata
* Toteuta uudelleenyrityslogiikka symbolin valinnalle
* Varmista symbolin yhteys ennen operaatioita

---

## 📚 Opas

Yksityiskohtaisen rivi riviltä etenevän selityksen ja esimerkkien saamiseksi katso:
**-> [symbol_is_synchronized - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## Metodin signatuuri

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**Pyyntöviesti:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Vastausviesti:**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## 🔽 Syöte

| Parametri     | Tyyppi                  | Kuvaus                                                  |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | Tarkistettavan symbolin nimi                            |
| `deadline`    | `datetime` (optional)   | Määräaika gRPC-kutsulle (UTC-datetime)                  |
| `cancellation_event` | `asyncio.Event` (optional) | Tapahtuma operaation peruuttamiseksi             |

---

## ⬆️ Tuloste

| Kenttä         | Tyyppi | Python-tyyppi | Kuvaus                                     |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | True, jos symbolin data on synkronoitu     |

**Paluuarvo:** Metodi palauttaa `SymbolIsSynchronizedData`-objektin `synchronized`-boolean-kentällä.

---

## 🧩 Huomautukset ja vinkit

* **Automaattinen uudelleenyhdistäminen:** Sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhdistämisellä `execute_with_reconnect`-wrapperin kautta.
* **Oletusaikakatkaisu:** Jos `deadline` on `None`, metodi odottaa loputtomiin (tai kunnes palvelimen aikakatkaisu laukeaa).
* **Pääsy arvoon:** Palautetulla objektilla on `.synchronized`-kenttä (ei `.is_synchronized`).
* **Symbolin valinta:** Jos `synchronized` on `False`, kutsu `symbol_select(symbol, True)` lisätäksesi symbolin Market Watchiin.
* **Synkronointiviive:** Symbolin valinnan jälkeen synkronointi voi kestää 1-2 sekuntia.
* **Uudelleenyrityslogiikka:** Toteuta pollaus viiveillä synkronointia odotettaessa.
* **Tick-datan riippuvuus:** Jos ei synkronoitu, `symbol_info_tick()` voi palauttaa nolla- tai vanhentuneita arvoja.
* **Ei virhe:** `False`-arvon palauttaminen on normaali tila, ei virhetilanne.

---

## 🔗 Käyttöesimerkit

### 1) Tarkista, onko symboli synkronoitu

```python

# Tarkista synkronointitila
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("Symboli on synkronoitu")
else:
    print("Symbolia EI ole synkronoitu")
```

### 2) Varmista symbolin synkronointi ennen tickin hakemista

```python

async def get_synchronized_tick(account, symbol: str):
    """Hae tick-data vain, jos symboli on synkronoitu"""

    # Tarkista synkronointi
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"Symbolia {symbol} ei ole synkronoitu, valitaan...")

        # Valitse symboli
        await account.symbol_select(symbol, True)

        # Odota hetki synkronointia varten
        import asyncio
        await asyncio.sleep(1)

        # Tarkista uudelleen
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Symbolin {symbol} synkronointi epäonnistui")

    # Nyt turvallista hakea tick
    tick = await account.symbol_info_tick(symbol)
    return tick

# Käyttö
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) Odota synkronointia aikakatkaisulla

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """Odota symbolin synkronointia aikakatkaisulla"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # Tarkista nykyinen tila
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} synkronoitu")
            return True

        # Tarkista aikakatkaisu
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"Timeout odotettaessa symbolin {symbol} synkronointia")
            return False

        # Odota ennen seuraavaa tarkistusta
        await asyncio.sleep(check_interval)

# Käyttö
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("Valmis kaupankäyntiin")
else:
    print("Symboli ei ole käytettävissä")
```

### 4) Tarkista useita symboleja eräajona

```python

async def check_symbols_sync(account, symbols: list[str]):
    """Tarkista useiden symbolien synkronointitila"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"Virhe tarkistettaessa {symbol}: {e}")
            results[symbol] = False

    # Näytä tulokset
    print(f"{'Symboli':<10} {'Tila':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Synkronoitu" if is_synced else "Ei synkronoitu"
        print(f"{symbol:<10} {status:<15}")

    return results

# Käyttö
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) Valitse ja odota synkronointia

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """Valitse symboli ja odota synkronointia"""

    # Tarkista ensin, onko jo synkronoitu
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} jo synkronoitu")
        return True

    # Valitse symboli
    print(f"Valitaan {symbol}...")
    await account.symbol_select(symbol, True)

    # Yritä uudelleen eksponentiaalisella viiveellä
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} synkronoitu {attempt + 1} yrityksen jälkeen")
            return True

        print(f"Yritys {attempt + 1}/{max_retries}: odotetaan edelleen...")

    print(f"Symbolin {symbol} synkronointi epäonnistui {max_retries} yrityksen jälkeen")
    return False

# Käyttö
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) Tarkista synkronointi aikakatkaisuparametrilla

```python
from datetime import datetime, timedelta, timezone

# Aseta kutsun määräaika
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("Symboli on synkronoitu")
    else:
        print("Symboli tarvitsee synkronointia")
except Exception as e:
    print(f"Timeout tai virhe: {e}")
```

### 7) Validoi ennen kaupankäyntioperaatiota

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Kattava tarkistus, että symboli on valmis kaupankäyntiin.
    Palauttaa True vain, jos symboli on olemassa, valittu ja synkronoitu.
    """

    # Vaihe 1: Tarkista, onko symboli olemassa
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"Symbolia {symbol} ei ole olemassa")
        return False
    print(f"Symboli on olemassa")

    # Vaihe 2: Tarkista, onko valittu
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"Symbolia ei ole valittu, lisätään Market Watchiin...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # Vaihe 3: Tarkista synkronointi
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"Odotetaan synkronointia...")

        # Odota enintään 5 sekuntia
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"Symbolin {symbol} synkronointi epäonnistui")
            return False

    print(f"Symboli {symbol} on valmis kaupankäyntiin")
    return True

# Käyttö
if await validate_symbol_ready(account, "EURUSD"):
    # Turvallista lähettää toimeksiantoja
    print("Jatketaan kauppaan...")
else:
    print("Kauppaa ei voi tehdä - symboli ei valmis")
```

---

## 📚 Katso myös

* [symbol_select](./symbol_select.md) - Valitse/poista symbolin valinta Market Watchissa
* [symbol_exist](./symbol_exist.md) - Tarkista, onko symboli olemassa
* [symbol_info_tick](./symbol_info_tick.md) - Hae nykyinen tick-data (vaatii synkronoidun symbolin)
* [symbol_info_integer](./symbol_info_integer.md) - Hae symbolin kokonaisluku-ominaisuudet

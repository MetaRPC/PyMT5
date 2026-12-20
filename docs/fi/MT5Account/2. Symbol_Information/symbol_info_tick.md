# Hae symbolin nykyinen tick

> **Pyyntö:** hae symbolin nykyisen tickin tiedot (bid, ask, last, volume, time).

**API-tiedot:**

* **Matalan tason API:** `MT5Account.symbol_info_tick(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.MarketInfo`
* **Proto-määritys:** `SymbolInfoTick` (määritelty tiedostossa `mt5-term-api-market-info.proto`)

### RPC

* **Palvelu:** `mt5_term_api.MarketInfo`
* **Metodi:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **Matalan tason asiakas (generoitu):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 Vain olennainen

* **Mikä se on.** Hae symbolin uusin tick-tilannekuva bid/ask-hintoineen, volyymeineen ja aikaleimoineen.
* **Miksi tarvitset sitä.** Hae reaaliaikaiset hintatiedot noteerauksia, spreadin laskentaa ja tuoreustarkistuksia varten ennen kaupankäyntiä.
* **Milloin käyttää.** Käytä yksittäisen tickin kyselyihin. Jatkuviin päivityksiin käytä streaming-metodia `on_symbol_tick()`.

---

## 🎯 Tarkoitus

Käytä tätä nykyisten markkinatietojen hakemiseen:

* Näytä reaaliaikaiset bid/ask-hinnat käyttöliittymässä
* Laske nykyinen spread
* Tarkista noteerausten tuoreus (tickin ikä)
* Hae viimeisen kaupan hinta ja volyymit
* Vahvista markkinatiedot ennen toimeksiannon tekoa
* Seuraa tickien aikaleimoja latenssin osalta

---

## 📚 Opastus

Yksityiskohtainen rivi riviltä -selitys esimerkkeineen:
**-> [symbol_info_tick - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## Metodin allekirjoitus

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**Pyyntöviesti:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**Vastausviesti:**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 Syöte

| Parametri   | Tyyppi                  | Kuvaus               |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (pakollinen)      | Symbolin nimi        |
| `deadline`    | `datetime` (valinnainen)             | gRPC-kutsun määräaika (UTC-päivämäärä ja -aika) |
| `cancellation_event` | `asyncio.Event` (valinnainen) | Tapahtuma operaation peruuttamiseksi |

---

## ⬆️ Tuloste

| Kenttä        | Tyyppi   | Python-tyyppi | Kuvaus                                           |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | Tickin aika, Unix-aikaleima brokerin palvelimen aikavyöhykkeessä (sekunnit)           |
| `time_utc`    | `int64`  | `int`       | `time` ilmaistuna UTC:ssä (sama hetki)    |
| `bid`         | `double` | `float`     | Nykyinen paras bid-hinta                         |
| `ask`         | `double` | `float`     | Nykyinen paras ask-hinta                         |
| `last`        | `double` | `float`     | Viimeisen kaupan hinta (jos sovellettavissa)                  |
| `volume`      | `uint64` | `int`       | Tickin volyymi (tickien määrä)                    |
| `time_msc`    | `int64`  | `int`       | Tickin aika brokerin palvelimen aikavyöhykkeessä (millisekunnit)      |
| `time_msc_utc`| `int64`  | `int`       | `time_msc` ilmaistuna UTC:ssä (sama hetki)|
| `flags`       | `uint32` | `int`       | Tickin lippujen bittimaski (MT5-tick-liput)              |
| `volume_real` | `double` | `float`     | Todellinen volyymi (jos broker tarjoaa sen)              |

**Palautusarvo:** Metodi palauttaa `MrpcMqlTick`-objektin, jossa on kaikki tickin tietokentät.

---

## 🧩 Huomautuksia ja vinkkejä

* **Automaattinen uudelleenyhteys:** Sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhteydellä `execute_with_reconnect`-funktion kautta.
* **Oletusaikakatkaisu:** Jos `deadline` on `None`, metodi odottaa loputtomiin (tai palvelimen aikakatkaisuun asti).
* **Symbolin synkronointi:** Symbolin on oltava valittu ja synkronoitu, jotta tiedot ovat kelvolliset. Jos bid/ask ovat nolla, kutsu ensin `symbol_select()` ja `symbol_is_synchronized()`.
* **Aikakentät:** `time` (sekunnit) ja `time_msc` (millisekunnit) ovat Unix-aikaleimoja brokerin palvelimen aikavyöhykkeessä. Käytä `time_utc` / `time_msc_utc` samoille hetkille UTC:ssä.
* **Spreadin laskenta:** Spread = `ask - bid`. Keskihinta = `(ask + bid) / 2`.
* **Volyymikentät:** `volume` on tickien määrä (uint64), `volume_real` on todellinen käyty volyymi (double).
* **Flags-kenttä:** Bittimaski, joka ilmaisee tickin ominaisuudet (bid-muutos, ask-muutos, last-muutos, volyymimuutos).
* **Tuoreustarkistus:** Vertaa `time`-arvoa nykyiseen aikaleimaan vanhentuneiden tietojen havaitsemiseksi.
* **Nolla-arvot:** Jos tickin tiedot ovat nollia, symboli ei ehkä ole synkronoitu tai valittu.

---

## 🔗 Käyttöesimerkkejä

### 1) Hae nykyinen bid/ask ja spread

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hae nykyinen tick
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Symboli: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  Keskihinta: {(tick.bid + tick.ask) / 2}")
```

### 2) Tarkista tickin tuoreus

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Hae tick ja tarkista sen ikä
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Tickin ikä: {age_seconds} sekuntia")

    if age_seconds > 5:
        print("Varoitus: Tickin tiedot voivat olla vanhentuneita!")
    else:
        print("Tickin tiedot ovat tuoreita")
else:
    print("Tickin aikatietoa ei ole saatavilla")
```

### 3) Varmista, että symboli on synkronoitu ennen tickin hakua

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# Tarkista, onko symboli synkronoitu
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"Symbolia {symbol} ei ole synkronoitu, valitaan...")

    # Valitse symboli
    await account.symbol_select(symbol, True)

    # Odota synkronointia
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"Synkronoitu: {sync_status.is_synchronized}")

# Hae nyt tick
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) Näytä volyymitiedot

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hae tick volyymitietojen kanssa
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Volyymitiedot:")
print(f"  Tickien volyymi (määrä): {tick.volume}")
print(f"  Todellinen volyymi: {tick.volume_real}")
print(f"  Viimeisen kaupan hinta: {tick.last}")
```

### 5) Muunna aikaleimat luettavaan muotoon

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Hae tick
tick = await account.symbol_info_tick(symbol="GBPUSD")

# Muunna aikaleimat
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Tickin aika: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Tickin aika (ms): {time_msc_dt.isoformat()}")
    print(f"Millisekuntien tarkkuus: {tick.time_msc_utc % 1000}ms")
```

### 6) Hae tick aikakatkaisun kanssa

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Luo peruutustapahtuma
cancel_event = asyncio.Event()

# Aseta määräaika
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Tick haettu: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"Aikakatkaisu tai virhe: {e}")
```

### 7) Vahvista tickin tiedot ennen kaupankäyntiä

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """Vahvista, että tickin tiedot ovat tuoreita ja kelvollisia kaupankäyntiin"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # Tarkista, että bid/ask ovat nollasta poikkeavia
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Virheelliset hinnat: bid={tick.bid}, ask={tick.ask}")
            return False

        # Tarkista, että spread on kohtuullinen (ei nolla, ei liian leveä)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Virheellinen spread: {spread}")
            return False

        # Tarkista tickin tuoreus (alle 10 sekuntia vanha)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick liian vanha: {age} sekuntia")
                return False

        print(f"Tickin vahvistus läpäisty")
        return True

    except Exception as e:
        print(f"Vahvistusvirhe: {e}")
        return False

# Käyttö
if await validate_tick(account, "EURUSD"):
    print("Valmis tekemään toimeksianto")
else:
    print("Tickin vahvistus epäonnistui, ei voida käydä kauppaa")
```

---

## 📚 Katso myös

* [symbol_is_synchronized](./symbol_is_synchronized.md) - Tarkista symbolin synkronointitila
* [symbol_select](./symbol_select.md) - Valitse/poista symboli Market Watchista
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - Tilaa reaaliaikaiset tick-päivitykset
* [symbol_info_double](./symbol_info_double.md) - Hae symbolin double-ominaisuudet

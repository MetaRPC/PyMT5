# Symbolin kokonaisluku-ominaisuuden hakeminen

> **Pyyntö:** hae kokonaisluku-tyyppisen ominaisuuden arvo symbolille.

**API-tiedot:**

* **Matalan tason API:** `MT5Account.symbol_info_integer(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.MarketInfo`
* **Proto-määrittely:** `SymbolInfoInteger` (defined in `mt5-term-api-market-info.proto`)

### RPC

* **Palvelu:** `mt5_term_api.MarketInfo`
* **Metodi:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **Matalan tason asiakas (generoitu):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 Vain olennainen

* **Mikä se on.** Hae yksittäisen kokonaisluku-tyyppisen ominaisuuden arvo symbolille (DIGITS, SPREAD, TRADE_MODE jne.).
* **Miksi tarvitset sitä.** Hae tiettyjä kokonaisluku-tyyppisiä symbolin ominaisuuksia hakematta kaikkea symbolin dataa.
* **Milloin käyttää.** Käytä `symbol_params_many()` useille ominaisuuksille. Käytä tätä metodia yksittäisen ominaisuuden kyselyihin.

---

## 🎯 Tarkoitus

Käytä sitä tiettyjen kokonaisluku-tyyppisten symbolin ominaisuuksien kyselyyn:

* Hae symbolin digits (desimaalit)
* Tarkista nykyinen spread pisteinä
* Kysele kaupankäynti- ja suoritustiloja
* Hae aikaleimat (alkamisaika, vanheneminen)
* Tarkista volyymiparametrit
* Hae trade stops- ja freeze-tasot
* Kysele swap-rollover-asetukset
* Seuraa toimeksianto- ja täyttötiloja

---

## 📚 Opas

Yksityiskohtaisen rivi riviltä etenevän selityksen ja esimerkkien saamiseksi katso:
**-> [symbol_info_integer - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## Metodin signatuuri

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**Pyyntöviesti:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**Vastausviesti:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 Syöte

| Parametri   | Tyyppi                            | Kuvaus                                    |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (required)                  | Symbolin nimi                             |
| `property`  | `SymbolInfoIntegerProperty` (enum) | Haettava ominaisuus (DIGITS, SPREAD jne.) |
| `deadline`    | `datetime` (optional)             | Määräaika gRPC-kutsulle (UTC-datetime)    |
| `cancellation_event` | `asyncio.Event` (optional) | Tapahtuma operaation peruuttamiseksi |

---

## ⬆️ Tuloste

| Kenttä  | Tyyppi  | Python-tyyppi | Kuvaus                             |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | Ominaisuuden kokonaislukuarvo      |

**Paluuarvo:** Metodi palauttaa `SymbolInfoIntegerData`-objektin, jonka `value`-kenttä sisältää pyydetyn ominaisuuden.

---

## 🧱 Liittyvät enumit (protosta)

> **Huomautus:** Python-koodissa käytä täyttä enum-polkua market_info-moduulista.

### `SymbolInfoIntegerProperty`

Määritelty tiedostossa `mt5-term-api-market-info.proto`.

### Symbolin tila ja näyttö

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | Symbolin olemassaolo-lippu |
| `SYMBOL_SELECT` | 7 | Symboli valittu MarketWatchissa |
| `SYMBOL_VISIBLE` | 8 | Symboli näkyvissä MarketWatchissa |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | Tilauksen viive |
| `SYMBOL_CUSTOM` | 3 | Mukautettu symboli -lippu |
| `SYMBOL_BACKGROUND_COLOR` | 4 | Taustaväri |
| `SYMBOL_CHART_MODE` | 5 | Kaaviotila |

### Luokittelu

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | Sektori |
| `SYMBOL_INDUSTRY` | 2 | Toimiala |

### Aika ja tarkkuus

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | Viimeisimmän noteerauksen aika |
| `SYMBOL_TIME_MSC` | 16 | Viimeisimmän noteerauksen aika millisekunteina |
| `SYMBOL_DIGITS` | 17 | Numerot desimaalipilkun jälkeen |
| `SYMBOL_START_TIME` | 23 | Symbolin alkamisaika |
| `SYMBOL_EXPIRATION_TIME` | 24 | Symbolin vanhenemisaika |

### Spread ja volyymi

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | Spread-arvo pisteinä |
| `SYMBOL_SPREAD_FLOAT` | 18 | Kelluvan spreadin lippu |
| `SYMBOL_VOLUME` | 12 | Viimeisimmän kaupan volyymi |
| `SYMBOL_VOLUMEHIGH` | 13 | Päivän enimmäisvolyymi |
| `SYMBOL_VOLUMELOW` | 14 | Päivän vähimmäisvolyymi |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | DOM:ssa näytettävien pyyntöjen enimmäismäärä |

### Session-data

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | Kauppojen määrä nykyisessä sessiossa |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | Osto-toimeksiantojen määrä |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | Myynti-toimeksiantojen määrä |

### Kaupankäyntiominaisuudet

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | Sopimushinnan laskentatila |
| `SYMBOL_TRADE_MODE` | 22 | Symbolin sallittu kaupankäyntitila |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | Stopien vähimmäisetäisyys |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | Etäisyys kaupankäyntioperaatioiden jäädyttämiseen |
| `SYMBOL_TRADE_EXEMODE` | 27 | Kaupan suoritustila |

### Toimeksianto- ja vanhenemistilat

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | Sallittujen vanhenemistilojen liput |
| `SYMBOL_FILLING_MODE` | 32 | Sallittujen täyttötilojen liput |
| `SYMBOL_ORDER_MODE` | 33 | Sallittujen toimeksiantotyyppien liput |
| `SYMBOL_ORDER_GTC_MODE` | 34 | Odottavien toimeksiantojen vanheneminen GTC-tilassa |

### Swap ja marginaali

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | Swapin laskentamalli |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | Viikonpäivä, jolloin veloitetaan 3 päivän swap |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | Hedged-marginaalin laskenta suuremman legin perusteella |

### Optiot

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | Option tyyppi |
| `SYMBOL_OPTION_RIGHT` | 36 | Option oikeus (Call/Put) |

**Käyttö Pythonissa:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hae symbolin digits
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"Digits: {digits_data.value}")

# Tarkista spread
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 Huomautukset ja vinkit

* **Automaattinen uudelleenyhdistäminen:** Sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhdistämisellä `execute_with_reconnect`-wrapperin kautta.
* **Oletusaikakatkaisu:** Jos `deadline` on `None`, metodi odottaa loputtomiin (tai kunnes palvelimen aikakatkaisu laukeaa).
* **Pääsy arvoon:** Palautetulla `SymbolInfoIntegerData`-objektilla on `.value`-kenttä, joka sisältää kokonaisluvun.
* **Kaupankäyntitilat:** Tila-ominaisuudet palauttavat kokonaislukulippuja - katso lippujen merkitykset MT5-dokumentaatiosta.
* **Aikaleimat:** TIME- ja TIME_MSC-ominaisuudet palauttavat Unix-aikaleimat (sekunteina tai millisekunteina).
* **Spread-yksiköt:** SYMBOL_SPREAD palauttaa spreadin pisteinä, ei pipseinä.
* **Boolean-liput:** Ominaisuudet kuten SYMBOL_EXIST, SYMBOL_SELECT, SYMBOL_VISIBLE palauttavat 0 tai 1.

---

## 🔗 Käyttöesimerkit

### 1) Hae symbolin digits ja spread

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hae digits (desimaalit)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")  # Tuloste: Digits: 5

# Hae spread pisteinä
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # Tuloste: Spread: 10 points
```

### 2) Tarkista, onko symboli valittu MarketWatchissa

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("Symboli on MarketWatchissa")
else:
    print("Symbolia EI ole MarketWatchissa")
```

### 3) Hae kaupankäyntitila

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# Kartoita kaupankäyntitilan nimiin
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"Kaupankäyntitila: {mode_name} (arvo: {result.value})")
```

### 4) Hae viimeisimmän noteerauksen aikaleima

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# Hae aikaleima sekunteina
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# Muunna datetime-muotoon
quote_time = datetime.utcfromtimestamp(result.value)
print(f"Viimeisimmän noteerauksen aika: {quote_time}")

# Tai hae aikaleima millisekunteina
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"Viimeisimmän noteerauksen aika (ms-tarkkuus): {quote_time_msc}")
```

### 5) Tarkista stops-taso ennen toimeksiannon lähettämistä

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"Vähimmäis-stops-taso: {stops_level} points")
print(f"SL/TP:n on oltava vähintään {stops_level} points päässä nykyisestä hinnasta")
```

### 6) Hae freeze-taso

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Freeze-taso: {freeze_level} points")
    print(f"Toimeksiantoja ei voi muokata, kun hinta on {freeze_level} points sisällä")
else:
    print("Freeze-tasoa ei asetettu")
```

### 7) Tarkista sallitut toimeksiantotyypit

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE on bittikenttä
order_flags = result.value

# Tarkista tietyt toimeksiantotyypit (esimerkkilippuarvot)
if order_flags & 1:
    print("Market-toimeksiannot sallittu")
if order_flags & 2:
    print("Limit-toimeksiannot sallittu")
if order_flags & 4:
    print("Stop-toimeksiannot sallittu")
if order_flags & 8:
    print("Stop Limit -toimeksiannot sallittu")
```

---

## 📚 Katso myös

* [symbol_info_double](./symbol_info_double.md) - Hae double-ominaisuudet
* [symbol_info_string](./symbol_info_string.md) - Hae merkkijono-ominaisuudet
* [symbol_params_many](./symbol_params_many.md) - Hae kaikki symbolin parametrit kerralla

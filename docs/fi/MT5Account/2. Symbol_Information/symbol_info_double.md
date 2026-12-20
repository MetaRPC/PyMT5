# Symbolin double-ominaisuuden hakeminen

> **Pyyntö:** hae double-tyyppisen ominaisuuden arvo symbolille.

**API-tiedot:**

* **Matalan tason API:** `MT5Account.symbol_info_double(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.MarketInfo`
* **Proto-määrittely:** `SymbolInfoDouble` (defined in `mt5-term-api-market-info.proto`)

### RPC

* **Palvelu:** `mt5_term_api.MarketInfo`
* **Metodi:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **Matalan tason asiakas (generoitu):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 Vain olennainen

* **Mikä se on.** Hae yksittäisen double-tyyppisen ominaisuuden arvo symbolille (BID, ASK, VOLUME jne.).
* **Miksi tarvitset sitä.** Hae tiettyjä numeerisia symbolin ominaisuuksia hakematta kaikkea symbolin dataa.
* **Milloin käyttää.** Käytä `symbol_params_many()` useille ominaisuuksille. Käytä tätä metodia yksittäisen ominaisuuden kyselyihin.

---

## 🎯 Tarkoitus

Käytä sitä tiettyjen double-tyyppisten symbolin ominaisuuksien kyselyyn:

* Hae nykyiset BID/ASK-hinnat
* Tarkista kaupankäyntivolyymit
* Hae marginaalivaatimukset
* Hae swap-kurssit
* Kysele tick-arvoja ja sopimuskokoja
* Seuraa session hintoja ja rajoja

---

## 📚 Opas

Yksityiskohtaisen rivi riviltä etenevän selityksen ja esimerkkien saamiseksi katso:
**-> [symbol_info_double - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## Metodin signatuuri

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Pyyntöviesti:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**Vastausviesti:**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 Syöte

| Parametri   | Tyyppi                          | Kuvaus                               |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (required)                | Symbolin nimi                        |
| `property`  | `SymbolInfoDoubleProperty` (enum) | Haettava ominaisuus (BID, ASK jne.) |
| `deadline`    | `datetime` (optional)   | Määräaika gRPC-kutsulle (UTC-datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | Tapahtuma operaation peruuttamiseksi             |

---

## ⬆️ Tuloste - `SymbolInfoDoubleData`

| Kenttä  | Tyyppi   | Python-tyyppi | Kuvaus                               |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | Pyydetyn ominaisuuden arvo           |

**Paluuarvo:** Metodi palauttaa `SymbolInfoDoubleData`-objektin. Pääsy numeeriseen arvoon tapahtuu `.value`-attribuutin kautta.

## 🧱 Liittyvät enumit (protosta)

> **Huomautus:** Python-koodissa käytä täyttä enum-polkua market_info-moduulista.

### `SymbolInfoDoubleProperty`

Määritelty tiedostossa `mt5-term-api-market-info.proto`.

### Hintaominaisuudet

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | Nykyinen Bid-hinta |
| `SYMBOL_BIDHIGH` | 1 | Päivän korkein Bid |
| `SYMBOL_BIDLOW` | 2 | Päivän matalin Bid |
| `SYMBOL_ASK` | 3 | Nykyinen Ask-hinta |
| `SYMBOL_ASKHIGH` | 4 | Päivän korkein Ask |
| `SYMBOL_ASKLOW` | 5 | Päivän matalin Ask |
| `SYMBOL_LAST` | 6 | Viimeisimmän kaupan hinta |
| `SYMBOL_LASTHIGH` | 7 | Päivän korkein Last |
| `SYMBOL_LASTLOW` | 8 | Päivän matalin Last |

### Volyymiominaisuudet

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | Päivän todellinen volyymi |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | Päivän suurin todellinen volyymi |
| `SYMBOL_VOLUMELOW_REAL` | 11 | Päivän pienin todellinen volyymi |
| `SYMBOL_VOLUME_MIN` | 22 | Kaupan vähimmäisvolyymi |
| `SYMBOL_VOLUME_MAX` | 23 | Kaupan enimmäisvolyymi |
| `SYMBOL_VOLUME_STEP` | 24 | Volyymin pienin muutosaskel |
| `SYMBOL_VOLUME_LIMIT` | 25 | Suurin sallittu kokonaisvolyymi |

### Kaupankäyntiominaisuudet

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | Symbolin point-arvo |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | Laskettu tick-hinta positiolle |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | Laskettu tick-hinta voitolle |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | Laskettu tick-hinta tappiolle |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | Pienin hinnanmuutos |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | Kaupan sopimuskoko |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | Kertynyt korko |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | Nimellisarvo |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | Likviditeettikerroin |

### Swap-kurssit

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | Long-swap-arvo |
| `SYMBOL_SWAP_SHORT` | 27 | Short-swap-arvo |
| `SYMBOL_SWAP_SUNDAY` | 28 | Swap-arvo sunnuntaille |
| `SYMBOL_SWAP_MONDAY` | 29 | Swap-arvo maanantaille |
| `SYMBOL_SWAP_TUESDAY` | 30 | Swap-arvo tiistaille |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | Swap-arvo keskiviikolle |
| `SYMBOL_SWAP_THURSDAY` | 32 | Swap-arvo torstaille |
| `SYMBOL_SWAP_FRIDAY` | 33 | Swap-arvo perjantaille |
| `SYMBOL_SWAP_SATURDAY` | 34 | Swap-arvo lauantaille |

### Marginaalivaatimukset

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | Alkumarginaali |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | Ylläpitomarginaali |
| `SYMBOL_MARGIN_HEDGED` | 48 | Hedged-marginaali |

### Session-ominaisuudet

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | Nykyisen session kokonaisvolyymi |
| `SYMBOL_SESSION_TURNOVER` | 38 | Nykyisen session kokonaisvaihto |
| `SYMBOL_SESSION_INTEREST` | 39 | Open interestin yhteismäärä |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | Osto-toimeksiantojen nykyinen volyymi |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | Myynti-toimeksiantojen nykyinen volyymi |
| `SYMBOL_SESSION_OPEN` | 42 | Nykyisen session avaushinta |
| `SYMBOL_SESSION_CLOSE` | 43 | Nykyisen session päätöshinta |
| `SYMBOL_SESSION_AW` | 44 | Keskimääräinen painotettu hinta |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | Nykyisen session selvityshinta |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | Nykyisen session matalin hinta |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | Nykyisen session korkein hinta |

### Hinta-analytiikka ja optiot

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | Option strike-hinta |
| `SYMBOL_PRICE_CHANGE` | 49 | Hinnan muutos prosentteina |
| `SYMBOL_PRICE_VOLATILITY` | 50 | Hinnan volatiliteetti prosentteina |
| `SYMBOL_PRICE_THEORETICAL` | 51 | Teoreettinen option hinta |
| `SYMBOL_PRICE_DELTA` | 52 | Option/warrantin delta |
| `SYMBOL_PRICE_THETA` | 53 | Option/warrantin theta |
| `SYMBOL_PRICE_GAMMA` | 54 | Option/warrantin gamma |
| `SYMBOL_PRICE_VEGA` | 55 | Option/warrantin vega |
| `SYMBOL_PRICE_RHO` | 56 | Option/warrantin rho |
| `SYMBOL_PRICE_OMEGA` | 57 | Option/warrantin omega |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | Option/warrantin herkkyys |
| `SYMBOL_COUNT` | 59 | Ominaisuuksien kokonaismäärä |

**Käyttö Pythonissa:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Käytä hintavakioita
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# Käytä metodikutsussa
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 Huomautukset ja vinkit

* **Automaattinen uudelleenyhdistäminen:** Sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhdistämisellä `execute_with_reconnect`-wrapperin kautta.
* **Oletusaikakatkaisu:** Jos `deadline` on `None`, metodi odottaa loputtomiin (tai kunnes palvelimen aikakatkaisu laukeaa).
* **Ominaisuuksien saatavuus:** Kaikki ominaisuudet eivät ole saatavilla kaikille symboleille. Tarkista brokerin dokumentaatio symbolikohtaisista ominaisuuksista.
* **Tick-arvot:** Käytä `SYMBOL_TRADE_TICK_VALUE` -ominaisuuksia tarkkoihin voitto/tappio-laskelmiin.
* **Volyymirajat:** Tarkista aina `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX` ja `SYMBOL_VOLUME_STEP` ennen toimeksiantojen lähettämistä.

---

## 🔗 Käyttöesimerkit

### 1) Hae BID- ja ASK-hinnat

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hae BID-hinta (lyhyt muoto - suositeltu)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# Hae ASK-hinta
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# Laske spread
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) Hae volyymirajat kaupankäyntiä varten

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """Hae symbolin volyymirajoitukset"""

    # Hae vähimmäisvolyymi
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # Hae enimmäisvolyymi
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # Hae volyymiaskel
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"Volyymirajat symbolille {symbol}:")
    print(f"  Min: {min_vol_data.value:.2f} lots")
    print(f"  Max: {max_vol_data.value:.2f} lots")
    print(f"  Step: {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# Käyttö:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) Hae swap-kurssit

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """Hae long- ja short-swap-kurssit"""

    # Hae long-swap
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Hae short-swap
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap symbolille {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# Käyttö:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) Hae tick size ja sopimuskoko

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """Hae tick size ja sopimuskoko tarkkoja laskelmia varten"""

    # Hae tick size (pienin hinnanmuutos)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # Hae sopimuskoko
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Hae point-arvo
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"Kaupankäyntimääritykset symbolille {symbol}:")
    print(f"  Tick size: {tick_size_data.value}")
    print(f"  Sopimuskoko: {contract_size_data.value}")
    print(f"  Point-arvo: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# Käyttö:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) Tarkista, onko hinta session rajojen sisällä

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """Tarkista, onko hinta nykyisen session rajojen sisällä"""

    # Hae session hintarajat
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] Hinta {price} on rajojen sisällä [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] Hinta {price} on rajojen ulkopuolella [{min_price}, {max_price}]")
        return False

# Käyttö:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## Yleiset mallit

### Validoi volyymi ennen toimeksiantoa

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """Validoi, että volyymi täyttää symbolin vaatimukset"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # Tarkista alue
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] Volyymi {volume} alueen ulkopuolella [{min_vol}, {max_vol}]")
        return False

    # Tarkista askel
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] Volyymi {volume} ei vastaa askelta {step}")
        return False

    return True
```

### Hae nykyinen markkinahinta

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """Hae nykyinen markkinahinta ostolle tai myynnille"""

    if side.upper() == "BUY":
        # Osto-toimeksiannoille käytä ASK-hintaa
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # Myynti-toimeksiannoille käytä BID-hintaa
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 Katso myös

* [symbol_info_integer](./symbol_info_integer.md) - Hae kokonaisluku-ominaisuudet
* [symbol_info_string](./symbol_info_string.md) - Hae merkkijono-ominaisuudet
* [symbol_params_many](./symbol_params_many.md) - Hae kaikki symbolin parametrit kerralla

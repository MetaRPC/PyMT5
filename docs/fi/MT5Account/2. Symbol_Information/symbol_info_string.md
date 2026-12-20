# Hae symbolin string-ominaisuus

> **Pyyntö:** hae symbolin string-tyyppisen ominaisuuden arvo.

**API-tiedot:**

* **Matalan tason API:** `MT5Account.symbol_info_string(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.MarketInfo`
* **Proto-määritys:** `SymbolInfoString` (määritelty tiedostossa `mt5-term-api-market-info.proto`)

### RPC

* **Palvelu:** `mt5_term_api.MarketInfo`
* **Metodi:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **Matalan tason asiakas (generoitu):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 Vain olennainen

* **Mikä se on.** Hae symbolin yksittäisen string-tyyppisen ominaisuuden arvo (DESCRIPTION, CURRENCY_BASE, PATH jne.).
* **Miksi tarvitset sitä.** Hae tiettyjä symbolin tekstiominaisuuksia, kuten valuuttakoodeja, kuvauksia ja metatietoja.
* **Milloin käyttää.** Käytä `symbol_params_many()`-metodia useille ominaisuuksille. Käytä tätä metodia yksittäisen ominaisuuden kyselyyn.

---

## 🎯 Tarkoitus

Käytä tätä tiettyjen string-tyyppisten symboliominaisuuksien kyselyyn:

* Hae symbolin kuvaus ja näyttönimet
* Hae valuuttakoodit (perus-, voitto-, marginaali-)
* Tarkista symbolin polku ja luokittelu
* Hae pörssi- ja ISIN-tiedot
* Kysele symbolin kaava ja metatiedot
* Tarkista pankki- ja maatiedot

---

## 📚 Opastus

Yksityiskohtainen rivi riviltä -selitys esimerkkeineen:
**-> [symbol_info_string - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## Metodin allekirjoitus

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**Pyyntöviesti:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**Vastausviesti:**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 Syöte

| Parametri   | Tyyppi                           | Kuvaus                                         |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (pakollinen)               | Symbolin nimi                                  |
| `property`  | `SymbolInfoStringProperty` (enum) | Haettava ominaisuus (DESCRIPTION, PATH jne.)  |
| `deadline`    | `datetime` (valinnainen)             | gRPC-kutsun määräaika (UTC-päivämäärä ja -aika) |
| `cancellation_event` | `asyncio.Event` (valinnainen) | Tapahtuma operaation peruuttamiseksi |

---

## ⬆️ Tuloste

| Kenttä  | Tyyppi   | Python-tyyppi | Kuvaus                             |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | Ominaisuuden string-arvo           |

**Palautusarvo:** Metodi palauttaa `SymbolInfoStringData`-objektin, jonka `value`-kenttä sisältää pyydetyn ominaisuuden.

---

## 🧱 Liittyvät enumit (protosta)

> **Huomautus:** Käytä Python-koodissa enumin täyttä polkua `market_info`-moduulista.

### `SymbolInfoStringProperty`

Määritelty tiedostossa `mt5-term-api-market-info.proto`.

| Vakio | Arvo | Kuvaus |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | Symbolin perusta |
| `SYMBOL_CATEGORY` | 1 | Symbolin kategoria |
| `SYMBOL_COUNTRY` | 2 | Symbolin maa |
| `SYMBOL_SECTOR_NAME` | 3 | Sektorin nimi |
| `SYMBOL_INDUSTRY_NAME` | 4 | Toimialan nimi |
| `SYMBOL_CURRENCY_BASE` | 5 | Perusvaluutta |
| `SYMBOL_CURRENCY_PROFIT` | 6 | Voittovaluutta |
| `SYMBOL_CURRENCY_MARGIN` | 7 | Marginaalivaluutta |
| `SYMBOL_BANK` | 8 | Noteerauksen syöttäjäpankki |
| `SYMBOL_DESCRIPTION` | 9 | Symbolin kuvaus |
| `SYMBOL_EXCHANGE` | 10 | Pörssin nimi |
| `SYMBOL_FORMULA` | 11 | Kaava mukautetuille symboleille |
| `SYMBOL_ISIN` | 12 | ISIN-koodi |
| `SYMBOL_PAGE` | 13 | Verkkosivun URL |
| `SYMBOL_PATH` | 14 | Symbolin polku symbolipuussa |

**Käyttö Pythonissa:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hae symbolin kuvaus
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"Kuvaus: {desc.value}")

# Hae valuuttapari
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"Pari: {base.value}/{profit.value}")
```

---

## 🧩 Huomautuksia ja vinkkejä

* **Automaattinen uudelleenyhteys:** Sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhteydellä `execute_with_reconnect`-funktion kautta.
* **Oletusaikakatkaisu:** Jos `deadline` on `None`, metodi odottaa loputtomiin (tai palvelimen aikakatkaisuun asti).
* **Arvon käyttö:** Palautetussa `SymbolInfoStringData`-objektissa on `.value`-kenttä, joka sisältää merkkijonon.
* **Valuuttaominaisuudet:** CURRENCY_BASE, CURRENCY_PROFIT ja CURRENCY_MARGIN ovat olennaisia marginaali- ja voittolaskelmissa.
* **Polun muoto:** SYMBOL_PATH käyttää kenoviivaerottimia (esim. "Forex\\Majors\\EURUSD").
* **Tyhjät arvot:** Jotkin ominaisuudet voivat palauttaa tyhjiä merkkijonoja, jos broker ei ole asettanut niitä.
* **ISIN-koodit:** Saatavilla vain arvopapereille, kuten osakkeille ja joukkovelkakirjoille.

---

## 🔗 Käyttöesimerkkejä

### 1) Hae symbolin kuvaus

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hae symbolin kuvaus
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"Kuvaus: {result.value}")  # Tuloste: Kuvaus: Euro vs US Dollar
```

### 2) Hae valuuttakolmikko (perus, voitto, marginaali)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Hae kaikki kolme valuuttakoodia
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"XAUUSD-valuutat:")
print(f"  Perus: {base.value}")      # XAU (Kulta)
print(f"  Voitto: {profit.value}")  # USD
print(f"  Marginaali: {margin.value}")  # USD
```

### 3) Hae symbolin polku ja jäsennä hierarkia

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# Jäsennä polun hierarkia
path = result.value
folders = path.split("\\")

print(f"Symbolin polku: {path}")
print(f"Hierarkia: {' > '.join(folders)}")
# Tuloste: Hierarkia: Forex > Majors > EURUSD
```

### 4) Hae osakkeiden ISIN-koodi

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"AAPL ISIN: {result.value}")
else:
    print("ISIN ei saatavilla")
```

### 5) Hae pörssin nimi

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"Pörssi: {result.value}")
```

### 6) Näytä symbolin metatiedot

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """Näytä symbolin kattavat string-metatiedot"""

    # Hae kuvaus
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # Hae polku
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # Hae valuutat
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"Symbolin metatiedot: {symbol}")
    print(f"  Kuvaus: {desc.value}")
    print(f"  Polku: {path.value}")
    print(f"  Perusvaluutta: {base_curr.value}")
    print(f"  Voittovaluutta: {profit_curr.value}")

# Käyttö
await display_symbol_metadata(account, "EURUSD")
```

### 7) Hae symboli aikakatkaisun kanssa

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"Kuvaus: {result.value}")
except Exception as e:
    print(f"Aikakatkaisu tai virhe: {e}")
```

---

## 📚 Katso myös

* [symbol_info_double](./symbol_info_double.md) - Hae double-ominaisuudet
* [symbol_info_integer](./symbol_info_integer.md) - Hae integer-ominaisuudet
* [symbol_params_many](./symbol_params_many.md) - Hae kaikki symbolin parametrit kerralla

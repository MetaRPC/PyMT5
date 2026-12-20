# Symbolin nimen hakeminen indeksin perusteella

> **Pyyntö:** hae symbolin nimi indeksisijainnin perusteella.

**API-tiedot:**

* **Matalan tason API:** `MT5Account.symbol_name(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.MarketInfo`
* **Proto-määrittely:** `SymbolName` (defined in `mt5-term-api-market-info.proto`)

### RPC

* **Palvelu:** `mt5_term_api.MarketInfo`
* **Metodi:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **Matalan tason asiakas (generoitu):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 Vain olennainen

* **Mikä se on.** Hae symbolin nimi sen numeerisen indeksisijainnin perusteella symbolilistassa.
* **Miksi tarvitset sitä.** Luetteloi symbolit peräkkäin, käy käytettävissä olevat symbolit läpi ohjelmallisesti.
* **Milloin käyttää.** Käytä yhdessä `symbols_total()`-metodin kanssa käydäksesi läpi kaikki symbolit tai Market Watch -symbolit.

---

## 🎯 Tarkoitus

Käytä sitä symbolien luettelointiin:

* Käy läpi kaikki käytettävissä olevat symbolit
* Hae Market Watch -symbolit sijainnin perusteella
* Rakenna symbolilistoja ohjelmallisesti
* Toteuta symbolien valinta-UI
* Löydä käytettävissä olevat kaupankäynti-instrumentit
* Kartoita indeksisijainnit symbolien nimiin

---

## 📚 Opas

Yksityiskohtaisen rivi riviltä etenevän selityksen ja esimerkkien saamiseksi katso:
**-> [symbol_name - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## Metodin signatuuri

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**Pyyntöviesti:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**Vastausviesti:**

```protobuf
message SymbolNameReply {
  oneof response {
    SymbolNameData data = 1;
    Error error = 2;
  }
}

message SymbolNameData {
  string name = 1;
}
```

---

## 🔽 Syöte

| Parametri     | Tyyppi                  | Kuvaus                                                  |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (required)        | Symbolin indeksi (nollapohjainen, alkaa 0:sta)          |
| `selected`    | `bool` (required)       | True = vain Market Watch, False = kaikki käytettävissä olevat symbolit |
| `deadline`    | `datetime` (optional)   | Määräaika gRPC-kutsulle (UTC-datetime)                  |
| `cancellation_event` | `asyncio.Event` (optional) | Tapahtuma operaation peruuttamiseksi             |

---

## ⬆️ Tuloste

| Kenttä | Tyyppi   | Python-tyyppi | Kuvaus                             |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | Symbolin nimi annetussa indeksissä |

**Paluuarvo:** Metodi palauttaa `SymbolNameData`-objektin, jonka `name`-kenttä sisältää symbolin nimen.

---

## 🧩 Huomautukset ja vinkit

* **Automaattinen uudelleenyhdistäminen:** Sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhdistämisellä `execute_with_reconnect`-wrapperin kautta.
* **Oletusaikakatkaisu:** Jos `deadline` on `None`, metodi odottaa loputtomiin (tai kunnes palvelimen aikakatkaisu laukeaa).
* **Pääsy arvoon:** Palautetulla objektilla on `.name`-kenttä, joka sisältää symbolin nimen merkkijonona.
* **Indeksialue:** Kelvolliset indeksit ovat 0 - `symbols_total() - 1`. Alueen ulkopuoliset indeksit aiheuttavat virheen.
* **Selected vs kaikki:** Käytä `selected=True` Market Watch -symboleille, `selected=False` kaikille brokerin symboleille.
* **Järjestysriippuvuus:** Symbolien järjestys voi muuttua kutsujen välillä, jos Market Watchia muokataan.
* **Nollapohjainen indeksointi:** Ensimmäinen symboli on indeksissä 0, ei 1.
* **Yhdistä symbols_totalin kanssa:** Kutsu aina ensin `symbols_total()` saadaksesi kelvollisen indeksialueen.

---

## 🔗 Käyttöesimerkit

### 1) Hae kaikki Market Watch -symbolit

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Hae lista kaikista Market Watchin symboleista"""

    # Hae Market Watch -symbolien kokonaismäärä
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"Löytyi {total} symbolia Market Watchissa")

    # Käy läpi ja kerää kaikki symbolien nimet
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# Käyttö
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Market Watch -symbolit: {mw_symbols}")
```

### 2) Hae kaikki brokerilta saatavilla olevat symbolit

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """Hae lista KAIKISTA brokerilta saatavilla olevista symboleista"""

    # Hae kaikkien symbolien kokonaismäärä
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"Löytyi {total} symbolia yhteensä brokerilta")

    # Käy läpi ja kerää kaikki symbolien nimet
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# Käyttö
all_symbols = await get_all_broker_symbols(account)
print(f"Symboleja yhteensä käytettävissä: {len(all_symbols)}")
```

### 3) Tulosta ensimmäiset 10 Market Watch -symbolia

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Näytä ensimmäiset N symbolia Market Watchista"""

    print(f"Ensimmäiset {count} Market Watch -symbolia:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] Indeksi {i}: {e}")
            break

# Käyttö
await print_first_symbols(account, count=10)
```

### 4) Etsi mallia vastaavat symbolit

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """Etsi tekstimallia vastaavat symbolit"""

    # Hae kokonaismäärä
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # Etsi vastaavat symbolit
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# Käyttö
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"Löytyi {len(usd_symbols)} symbolia, jotka sisältävät 'USD': {usd_symbols}")
```

### 5) Vertaa Market Watchia kaikkiin käytettävissä oleviin symboleihin

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Vertaa Market Watch -symboleja kaikkiin käytettävissä oleviin symboleihin"""

    # Hae Market Watch -symbolit
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # Hae kaikki brokerin symbolit
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"Symbolitilastot:")
    print(f"  Market Watch: {mw_total} symbolia")
    print(f"  Käytettävissä brokerilta: {all_total} symbolia")
    print(f"  Ei Market Watchissa: {all_total - mw_total} symbolia")

# Käyttö
await compare_symbol_lists(account)
```

### 6) Hae symbolit virheenkäsittelyllä

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """Hae symbolit vankalla virheenkäsittelyllä"""

    symbols = []

    try:
        # Hae kokonaismäärä
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # Käy läpi virheenkäsittelyllä
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Virhe haettaessa symbolia indeksistä {i}: {e}")
                # Jatka seuraavaan symboliin
                continue

        print(f"Haettiin onnistuneesti {len(symbols)}/{total} symbolia")

    except Exception as e:
        print(f"Virhe haettaessa symbolien määrää: {e}")

    return symbols

# Käyttö
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) Hae symbolin nimi aikakatkaisulla

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Aseta määräaika
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"Ensimmäinen symboli: {symbol_data.name}")
except Exception as e:
    print(f"Timeout tai virhe: {e}")
```

### 8) Rakenna symbolisanakirja metatiedoilla

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """Rakenna sanakirja, joka kartoittaa indeksit symbolin tietoihin"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # Hae lisätietoja
        digits_data = await account.symbol_info_integer(
            symbol=symbol_name,
            property=market_info_pb2.SYMBOL_DIGITS
        )

        symbol_dict[i] = {
            'name': symbol_name,
            'index': i,
            'digits': digits_data.value
        }

    return symbol_dict

# Käyttö
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (digits={info['digits']})")
```

---

## 📚 Katso myös

* [symbols_total](./symbols_total.md) - Hae symbolien kokonaismäärä (käytä ennen symbol_name-kutsua)
* [symbol_exist](./symbol_exist.md) - Tarkista, onko tietty symboli olemassa
* [symbol_select](./symbol_select.md) - Lisää/poista symboleja Market Watchista

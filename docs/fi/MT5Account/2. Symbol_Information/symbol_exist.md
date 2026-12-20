# Symbolin olemassaolon tarkistaminen

> **Pyyntö:** tarkista, onko annetun nimen mukainen symboli olemassa kaupankäyntialustalla.

**API-tiedot:**

* **Matalan tason API:** `MT5Account.symbol_exist(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.MarketInfo`
* **Proto-määrittely:** `SymbolExist` (defined in `mt5-term-api-market-info.proto`)

### RPC

* **Palvelu:** `mt5_term_api.MarketInfo`
* **Metodi:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **Matalan tason asiakas (generoitu):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 Vain olennainen

* **Mikä se on.** Tarkista, onko symboli olemassa ja onko se vakio vai mukautettu.
* **Miksi tarvitset sitä.** Validoi symbolien nimet ennen kaupankäyntiä tai datan kyselyä.
* **Milloin käyttää.** Käytä tätä ennen kaupankäyntiä tai symbolin datan tilaamista.

---

## 🎯 Tarkoitus

Käytä sitä symbolien validointiin:

* Tarkista, onko symboli olemassa alustalla
* Tunnista vakio- vs mukautetut symbolit
* Validoi käyttäjän syöte
* Estä virheet kyseltäessä olemattomia symboleja
* Kauppaa edeltävä validointi

---

## 📚 Opas

Yksityiskohtaisen rivi riviltä etenevän selityksen ja esimerkkien saamiseksi katso:
**-> [symbol_exist - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## Metodin signatuuri

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Pyyntöviesti:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**Vastausviesti:**

```protobuf
message SymbolExistReply {
  oneof response {
    SymbolExistData data = 1;
    Error error = 2;
  }
}

message SymbolExistData {
  bool exists = 1;
  bool is_custom = 2;
}
```

---

## 🔽 Syöte

| Parametri     | Tyyppi                  | Kuvaus                                                  |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | Tarkistettavan symbolin nimi                            |
| `deadline`    | `datetime` (optional)   | Määräaika gRPC-kutsulle (UTC-datetime)                 |
| `cancellation_event` | `asyncio.Event` (optional) | Tapahtuma operaation peruuttamiseksi             |

---

## ⬆️ Tuloste - `SymbolExistData`

| Kenttä      | Tyyppi | Python-tyyppi | Kuvaus                                           |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | True, jos symboli on olemassa                    |
| `is_custom` | `bool` | `bool`      | True, jos symboli on mukautettu (ei vakio)       |

---

## 🧩 Huomautukset ja vinkit

* **Automaattinen uudelleenyhdistäminen:** Sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan.
* **Kirjainkoon erottelu:** Symbolien nimet erottelevat kirjainkoon.

---

## 🔗 Käyttöesimerkit

### 1) Tarkista, onko symboli olemassa

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "mukautettu" if data.is_custom else "vakio"
        print(f"[OK] EURUSD on olemassa ({symbol_type})")
    else:
        print("[ERROR] EURUSD ei ole olemassa")
```

### 2) Validoi symboli ennen kaupankäyntiä

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """Validoi, että symboli on olemassa ennen kaupankäyntiä"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] Symbolia {symbol} ei ole olemassa")
        return False

    print(f"[OK] Symboli {symbol} validoitu")
    return True

# Käyttö:
if await validate_symbol(account, "EURUSD"):
    # Lähetä kauppa
    pass
```

### 3) Tarkista useita symboleja

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """Tarkista, mitkä symbolit ovat olemassa"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # Tulosta tulokset
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'on olemassa' if exists else 'ei löytynyt'}")

    return results

# Käyttö:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) Suodata kelvolliset symbolit

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """Suodata pois olemattomat symbolit"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(valid_symbols)}/{len(symbols)} symbolia on kelvollisia")
    return valid_symbols

# Käyttö:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) Tunnista mukautetut symbolit

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """Hae symbolin tyyppi (vakio/mukautettu/ei löytynyt)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "mukautettu" if data.is_custom else "vakio"

# Käyttö:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"EURUSD-tyyppi: {symbol_type}")
```

---

## Yleiset mallit

### Nopea olemassaolon tarkistus

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """Nopea tarkistus, onko symboli olemassa"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 Katso myös

* [symbols_total](./symbols_total.md) - Hae symbolien kokonaismäärä
* [symbol_name](./symbol_name.md) - Hae symbolin nimi indeksin perusteella
* [symbol_select](./symbol_select.md) - Lisää/poista symboli Market Watchista

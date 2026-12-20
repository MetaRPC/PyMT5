# Symbolin lisääminen tai poistaminen Market Watchista

> **Pyyntö:** lisää tai poista symboli Market Watch -ikkunasta, jotta se on käytettävissä kaupankäyntiin ja datatilauksiin.

**API-tiedot:**

* **Matalan tason API:** `MT5Account.symbol_select(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.MarketInfo`
* **Proto-määrittely:** `SymbolSelect` (defined in `mt5-term-api-market-info.proto`)

### RPC

* **Palvelu:** `mt5_term_api.MarketInfo`
* **Metodi:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **Matalan tason asiakas (generoitu):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 Vain olennainen

* **Mikä se on.** Lisää tai poista symboli Market Watch -ikkunasta (tekee symbolista käytettävissä/ei-käytettävissä kaupankäyntiin ja tilauksiin).
* **Miksi tarvitset sitä.** Vaaditaan ennen kaupankäyntiä tai symbolin datan tilaamista - MT5 sallii operaatiot vain Market Watchissa oleville symboleille.
* **Milloin käyttää.** Ennen symbolin kaupankäyntioperaatioita tai datatilauksia; kun siivotaan käyttämättömiä symboleja.

---

## 🎯 Tarkoitus

Käytä sitä Market Watchin hallintaan:

* Lisää symboli Market Watchiin ennen kaupankäyntiä
* Ota symboli käyttöön noteeraustilauksia varten
* Poista käyttämättömät symbolit yleiskustannuksien vähentämiseksi
* Valmistele kaupankäyntiympäristö ohjelmallisesti
* Siivoa Market Watch kaupankäynti-istunnon jälkeen
* Varmista symbolin saatavuus operaatioita varten

---

## 📚 Opas

Yksityiskohtaisen rivi riviltä etenevän selityksen ja esimerkkien saamiseksi katso:
**-> [symbol_select - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## Metodin signatuuri

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**Pyyntöviesti:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**Vastausviesti:**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 Syöte

| Parametri     | Tyyppi                  | Kuvaus                                                  |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | Symbolin nimi (esim. "EURUSD", "BTCUSD")                |
| `select`      | `bool` (required)       | `True` = lisää Market Watchiin, `False` = poista        |
| `deadline`    | `datetime` (optional)   | Määräaika gRPC-kutsulle (UTC-datetime)                  |
| `cancellation_event` | `asyncio.Event` (optional) | Tapahtuma operaation peruuttamiseksi             |

---

## ⬆️ Tuloste

| Kenttä    | Tyyppi | Python-tyyppi | Kuvaus                                                   |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | `True`, jos operaatio onnistui, `False`, jos epäonnistui |

**Paluuarvo:** Metodi palauttaa `SymbolSelectData`-objektin onnistumistilalla.

---

## 🧱 Liittyvät enumit

Tämä metodi ei käytä enumeja.

---

## 🧩 Huomautukset ja vinkit

* **Vaaditaan ennen kaupankäyntiä:** Symbolin ON OLTAVA Market Watchissa, ennen kuin voit käydä sillä kauppaa tai tilata sen dataa.
* **Idempotentti operaatio:** Jo valitun symbolin lisääminen tai jo poistetun symbolin poistaminen palauttaa onnistumisen.
* **Olemattomat symbolit:** Olemattoman symbolin valitseminen palauttaa `success=False`.
* **Market Watchin hallinta:** Käytä tätä hallitaksesi ohjelmallisesti, mitkä symbolit näkyvät MT5:ssä.
* **Suorituskyky:** Käyttämättömien symbolien poistaminen Market Watchista voi parantaa suorituskykyä ja vähentää verkkoliikennettä.
* **Symboliryhmät:** Jotkin brokerit järjestävät symbolit ryhmiin - varmista, että symbolin nimi on tarkka, mukaan lukien päätteet.
* **Kirjainkoon erottelu:** Symbolien nimet erottelevat kirjainkoon (yleensä isoja kirjaimia).
* **Onnistumisen osoitin:** Tarkista aina `data.success` varmistaaksesi, että operaatio onnistui.

---

## 🔗 Käyttöesimerkit

### 1) Lisää symboli Market Watchiin (SUOSITELTU)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """Lisää symboli Market Watchiin ennen kaupankäyntiä"""

    # Lisää symboli
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} lisätty Market Watchiin")
        return True
    else:
        print(f"Symbolin {symbol} lisääminen Market Watchiin epäonnistui")
        return False

# Käyttö
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Poista symboli Market Watchista

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """Poista symboli Market Watchista siivoamista varten"""

    # Poista symboli
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} poistettu Market Watchista")
        return True
    else:
        print(f"Symbolin {symbol} poistaminen epäonnistui")
        return False

# Käyttö
await remove_from_market_watch(account, "GBPJPY")
```

### 3) Lisää useita symboleja virheenkäsittelyllä

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """Lisää useita symboleja Market Watchiin"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nLisätty: {len(results['added'])}, Epäonnistui: {len(results['failed'])}")
    return results

# Käyttö
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) Määritä kaupankäyntiympäristö

```python
async def setup_trading_symbols(account: MT5Account):
    """Määritä symbolit ennen kaupankäynti-istuntoa"""

    # Määritä vaaditut symbolit
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("Määritetään kaupankäyntiympäristöä...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} valmis")
        else:
            print(f"  {symbol} EPÄONNISTUI - tarkista symbolin nimi")
            return False

    print("Kaikki symbolit valmiina kaupankäyntiin!")
    return True

# Käyttö
if await setup_trading_symbols(account):
    print("Aloitetaan kaupankäyntistrategia...")
```

### 5) Siivoa käyttämättömät symbolit

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """Poista kaikki symbolit lukuun ottamatta määritettyjä"""

    # Hae kaikki tällä hetkellä Market Watchissa olevat symbolit

    # Hae symbolien kokonaismäärä
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # Kerää ensin kaikki nimet: indeksit siirtyvät, kun symboleja poistetaan,
    # joten älä poista läpikäydessäsi listaa indeksin perusteella.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # Poista sitten erillisessä silmukassa ne, jotka eivät ole keep-listalla
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Poistettu: {symbol}")

    print(f"\nPoistettu {len(removed)} symbolia Market Watchista")
    return removed

# Käyttö
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) Varmista symbolin valinta aikakatkaisulla

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """Valitse symboli aikakatkaisulla"""

    # Laske määräaika
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "lisätty Market Watchiin" if select else "poistettu Market Watchista"
        verb = "lisätä" if select else "poistaa"
        if data.success:
            print(f"{symbol} {action}")
        else:
            print(f"Symbolia {symbol} ei voitu {verb}")

        return data.success

    except Exception as e:
        print(f"Timeout tai virhe valittaessa {symbol}: {e}")
        return False

# Käyttö
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) Valmistele symbolit strategiaa varten

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    Valmistele Market Watch kaupankäyntistrategiaa varten

    Args:
        strategy_symbols: Sanakirja {symboli: pitäisikö_valita}
    """

    print("Määritetään Market Watch strategiaa varten...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "Lisätään" if should_select else "Poistetaan"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "Market Watchiin" if should_select else "Market Watchista"
        print(f"{status} {action} {symbol} {action_word}")

    print(f"\nTulokset: {success_count} onnistui, {fail_count} epäonnistui")

    if fail_count > 0:
        print("VAROITUS: Jotkin symbolit epäonnistuivat - tarkista symbolien nimet")
        return False

    return True

# Käyttö
strategy_config = {
    "EURUSD": True,   # Lisää
    "GBPUSD": True,   # Lisää
    "USDJPY": True,   # Lisää
    "XAUUSD": False,  # Poista
    "BTCUSD": False   # Poista
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch määritetty onnistuneesti!")
```

---

## 📚 Katso myös

* [symbol_exist](./symbol_exist.md) - Tarkista, onko symboli olemassa palvelimella
* [symbol_name](./symbol_name.md) - Hae symbolin nimi indeksin perusteella
* [symbols_total](./symbols_total.md) - Hae symbolien kokonaismäärä
* [symbol_info_tick](./symbol_info_tick.md) - Hae symbolin tick-data (vaatii, että symboli on ensin valittu)

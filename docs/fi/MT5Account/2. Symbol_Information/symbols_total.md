# Symbolien kokonaismäärän hakeminen

> **Pyyntö:** käytettävissä olevien symbolien kokonaismäärä kaupankäyntialustalla.

**API-tiedot:**

* **Matalan tason API:** `MT5Account.symbols_total(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.MarketInfo`
* **Proto-määrittely:** `SymbolsTotal` (defined in `mt5-term-api-market-info.proto`)

### RPC

* **Palvelu:** `mt5_term_api.MarketInfo`
* **Metodi:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **Matalan tason asiakas (generoitu):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 Vain olennainen

* **Mikä se on.** Hae alustalla käytettävissä olevien symbolien kokonaismäärä.
* **Miksi tarvitset sitä.** Tarkista, kuinka monta symbolia on käytettävissä, joko kaikki symbolit tai vain Market Watch -symbolit.
* **Milloin käyttää.** Käytä symbolien nopeaan laskentaan. Symbolien läpikäyntiin suosi `symbol_params_many()` (yksi kutsu) usean `symbol_name()` -kutsun sijaan.

---

## 🎯 Tarkoitus

Käytä sitä symbolien määrän hakemiseen:

* Tarkista symbolien kokonaismäärä alustalla
* Laske Market Watchin symbolit
* Validoi symbolien saatavuus
* Nopea tarkistus ennen symbolien läpikäyntiä
* Seuraa symbolilistan muutoksia

---

## 📚 Opas

Yksityiskohtaisen rivi riviltä etenevän selityksen ja esimerkkien saamiseksi katso:
**-> [symbols_total - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## Metodin signatuuri

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**Pyyntöviesti:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**Vastausviesti:**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**Parametrien kartoitus:**
- Python-parametri `selected_only` vastaa protobuf-kenttää `mode`

---

## 🔽 Syöte

| Parametri     | Tyyppi                  | Kuvaus                                                  |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (required)     | True = laske vain Market Watch -symbolit, False = laske kaikki |
| `deadline`    | `datetime` (optional)   | Määräaika gRPC-kutsulle (UTC-datetime)                 |
| `cancellation_event` | `asyncio.Event` (optional) | Tapahtuma operaation peruuttamiseksi             |

**Käyttö:**

```python
from datetime import datetime, timedelta

# Laske kaikki symbolit
data = await account.symbols_total(selected_only=False)

# Laske vain Market Watch -symbolit
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ Tuloste - `SymbolsTotalData`

| Kenttä  | Tyyppi  | Python-tyyppi | Kuvaus                                           |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | Symbolien kokonaismäärä                          |

**Paluuarvo:** Metodi palauttaa `SymbolsTotalData`-objektin `total`-kentällä.

---

## 🧱 Liittyvät enumit (protosta)

Tämä metodi ei käytä enumeja.

---

## 🧩 Huomautukset ja vinkit

* **Automaattinen uudelleenyhdistäminen:** Sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan.
* **Market Watch vs kaikki:** `selected_only=True` laskee vain Market Watchissa näkyvät symbolit; `False` laskee kaikki käytettävissä olevat symbolit.
* **Yhteys vaaditaan:** Kutsu ensin `connect_by_host_port()` tai `connect_by_server_name()`.
* **Säieturvallisuus:** Turvallista kutsua samanaikaisesti useista asyncio-tehtävistä.
* **Suorituskyky:** Tämä on kevyt kutsu - käytä sitä vapaasti validointiin ennen operaatioita.
* **Paluutyyppi:** Metodi palauttaa `SymbolsTotalData`-protobuf-objektin (Python-tyyppi vastaa kenttätyyppejä).

---

## 🔗 Käyttöesimerkit

### 1) Hae symbolien kokonaismäärä

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Laske kaikki symbolit
        data_all = await account.symbols_total(selected_only=False)
        print(f"Symboleja yhteensä käytettävissä: {data_all.total}")

        # Laske Market Watch -symbolit
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Market Watch -symbolit: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Vertaa Market Watchia kaikkiin symboleihin

```python
async def compare_symbol_counts(account: MT5Account):
    """Vertaa Market Watchia kaikkiin käytettävissä oleviin symboleihin"""
    # Hae määrät
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nSymbolitilastot:")
    print(f"  Kaikki käytettävissä: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  Ei Market Watchissa: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# Käyttö:
stats = await compare_symbol_counts(account)
```

### 3) Tarkista, onko symboleja käytettävissä

```python
async def has_symbols(account: MT5Account) -> bool:
    """Tarkista, onko symboleja käytettävissä"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} symbolia käytettävissä")
        return True
    else:
        print("[WARNING] Ei symboleja käytettävissä")
        return False

# Käyttö:
if await has_symbols(account):
    print("Valmis kaupankäyntiin")
```

### 4) Seuraa symbolien määrän muutoksia

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """Seuraa symbolien määrän muutoksia"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Symboli lisätty Market Watchiin: {count} yhteensä")
                else:
                    print(f"[-] Symboli poistettu Market Watchista: {count} yhteensä")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} symbolia")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Käyttö:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) Validoi ennen läpikäyntiä

```python
async def iterate_symbols_safe(account: MT5Account):
    """Käy symbolit turvallisesti läpi validoinnin kanssa"""
    # Tarkista ensin määrä
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] Ei symboleja Market Watchissa")
        return []

    print(f"[OK] Löytyi {data.total} symbolia")

    # Nyt turvallista käydä läpi
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# Käyttö:
symbols = await iterate_symbols_safe(account)
print(f"Symbolit: {symbols}")
```

### 6) Laske Market Watchin käyttö

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Laske Market Watchin käyttötilastot"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nMarket Watch -käyttö:")
    print(f"  Käytössä {used}/{total} symbolia ({usage_pct:.1f}%)")

    return result

# Käyttö:
usage = await calculate_mw_usage(account)
```

### 7) Odota symbolien latautumista

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """Odota, kunnes vähimmäismäärä symboleja on käytettävissä"""
    import time
    start_time = time.time()

    print(f"Odotetaan vähintään {min_symbols} symbolia...")

    while True:
        # Tarkista aikakatkaisu
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Timeout: symboleja ei ladattu {timeout_seconds}s jälkeen")

        # Tarkista symbolien määrä
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count} symbolia ladattu")
            return count

        print(f"[INFO] Odotetaan... ({count} symbolia)")
        await asyncio.sleep(check_interval)

# Käyttö:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) Lokita symbolitilastot

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """Lokita kattavat symbolitilastot"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("SYMBOLITILASTOT")
    logging.info("=" * 60)
    logging.info(f"Symboleja yhteensä käytettävissä: {all_data.total}")
    logging.info(f"Market Watch -symbolit: {mw_data.total}")
    logging.info(f"Piilotetut symbolit: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# Käyttö:
await log_symbol_statistics(account)
```

---

## Yleiset mallit

### Nopea määrän tarkistus

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Hae Market Watchin symbolien määrä"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### Validoi symbolien lataus

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """Tarkista, onko symbolit ladattu"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 Katso myös

* [symbol_params_many](./symbol_params_many.md) - Hae kattavat parametrit kaikille symboleille (SUOSITELTU läpikäyntiin)
* [symbol_name](./symbol_name.md) - Hae symbolin nimi indeksin perusteella
* [symbol_exist](./symbol_exist.md) - Tarkista, onko tietty symboli olemassa
* [symbol_select](./symbol_select.md) - Lisää/poista symboli Market Watchista

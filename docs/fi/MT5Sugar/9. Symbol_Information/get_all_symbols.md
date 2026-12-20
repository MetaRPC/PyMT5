# Hae kaikki symbolit (`get_all_symbols`)

> **Sugar-metodi:** palauttaa täydellisen listan kaikista käytettävissä olevista kaupankäyntisymboleista.

**API-tiedot:**

* **Metodi:** `sugar.get_all_symbols()`
* **Palauttaa:** lista symbolien nimiä (merkkijonoja)
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 Syöteparametrit

Ei vaadi parametreja.

---

## Paluuarvo

| Tyyppi | Kuvaus |
|------|-------------|
| `List[str]` | Lista kaikista käytettävissä olevista symbolien nimistä (esim. ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ Olennaiset asiat

**Mitä se tekee:**

- Hakee täydellisen listan kaikista brokerilla käytettävissä olevista symboleista
- Käyttää optimoitua erähakua sivutuksen avulla
- Palauttaa 100 symbolia sivua kohti
- Tehokkaampi kuin yksittäiset symbolikyselyt

**Keskeinen toiminta:**

- Käsittelee sivutuksen automaattisesti
- Palauttaa KAIKKI symbolit (ei vain näkyviä)
- Hakee 100 symbolia pyyntöä kohti
- Voi palauttaa satoja symboleja
- Palauttaa vain symbolien nimet (ei täysiä tietoja)

---

## ⚡ Konepellin alla

```
MT5Sugar.get_all_symbols()
    ↓ silmukka sivutuksella (100 per sivu)
    ↓ kutsuu
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ kutsuu
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5-terminaali
    ↓ poimii symbolien nimet SymbolParams-tiedoista
```

**Kutsuketju:**

1. Sugar aloittaa sivutussilmukan (page=1, size=100)
2. Sugar kutsuu Service.get_symbol_params_many() ilman suodatinta
3. Service välittää kutsun Account.symbol_params_many()-metodille
4. Account lähettää gRPC-pyynnön terminaaliin
5. Sugar poimii nimen jokaisesta SymbolParams-oliosta
6. Jatkaa sivutusta, kunnes kaikki symbolit on haettu
7. Palauttaa täydellisen listan symbolien nimiä

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Milloin käyttää

**Käytä `get_all_symbols()`-metodia, kun:**

- Rakennat symbolivalinnan käyttöliittymää
- Skannaat kaikki symbolit mahdollisuuksien varalta
- Validoit symbolilistoja
- Kartoitat käytettävissä olevia instrumentteja
- Symbolien automaattitäydennysominaisuudet

**Älä käytä, kun:**

- Tarvitset vain tietyt symbolit (kovakoodaa ne)
- Tarvitset vain forex-pareja (käytä suodatettua lähestymistapaa)
- Tarvitset symbolin täydet tiedot (käytä `get_symbol_info()`)
- Tarkistat, onko yksi symboli olemassa (käytä `is_symbol_available()`)

---

## 🔗 Esimerkit

### Esimerkki 1: listaa kaikki käytettävissä olevat symbolit

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Hae kaikki symbolit
    symbols = await sugar.get_all_symbols()

    print(f"Käytettävissä olevia symboleja yhteensä: {len(symbols)}")
    print(f"Ensimmäiset 10 symbolia: {symbols[:10]}")

# Tuloste:
# Käytettävissä olevia symboleja yhteensä: 358
# Ensimmäiset 10 symbolia: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### Esimerkki 2: etsi vain forex-parit

```python
async def find_forex_pairs():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Hae kaikki symbolit
    all_symbols = await sugar.get_all_symbols()

    # Yleiset forex-valuuttakoodit
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # Suodata forex-parit (molemmat valuutat yleisessä listassa)
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"Forex-pareja: {len(forex_pairs)}")
    print(forex_pairs)

# Tuloste:
# Forex-pareja: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### Esimerkki 3: etsi tiettyjä symboleja

```python
async def search_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Hae kaikki symbolit
    all_symbols = await sugar.get_all_symbols()

    # Etsi kultasymbolit
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"Kultasymbolit: {gold_symbols}")

    # Etsi EUR-parit
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"EUR-parit ({len(eur_pairs)}): {eur_pairs}")

    # Etsi krypto
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"Krypto: {crypto}")
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: lajiteltujen tulosten odottaminen**
```python
# Symbolit eivät ehkä ole aakkosjärjestyksessä
symbols = await sugar.get_all_symbols()
# Järjestys riippuu brokerin vastauksesta
```

**Ratkaisu:** lajittele manuaalisesti tarvittaessa
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**Sudenkuoppa 2: tuloksia ei välimuistiteta**
```python
# Kaikkien symbolien toistuva hakeminen on hidasta
for i in range(10):
    symbols = await sugar.get_all_symbols()  # Hidasta!
    # Tee jotain symboleilla
```

**Ratkaisu:** välimuistita lista
```python
# Hae kerran
symbols_cache = await sugar.get_all_symbols()

# Käytä välimuistissa olevaa listaa
for i in range(10):
    # Käytä symbols_cache-listaa
    pass
```

**Sudenkuoppa 3: oletus, että kaikki symbolit ovat kaupankäytäviä**
```python
# Kaikki symbolit eivät ehkä ole tällä hetkellä kaupankäytäviä
symbols = await sugar.get_all_symbols()

# Osa voi olla poistettu käytöstä tai rajoitettu
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # Voi epäonnistua!
```

**Ratkaisu:** tarkista ensin, onko symboli kaupankäytävä
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # Tarkista saatavuus
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # Nyt turvallista käydä kauppaa
        pass
```

---

## Vinkit

**Vinkki 1: välimuistita symbolit TTL:llä**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """Hae symbolit tunnin välimuistilla."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# Käyttö
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**Vinkki 2: ryhmittele symbolit tyypin mukaan**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """Ryhmittele symbolit kategorioihin."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Metallit'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Krypto'].append(symbol)
        elif len(symbol) == 6:  # Todennäköisesti forex
            groups['Forex'].append(symbol)
        else:
            groups['Muut'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} symbolia")
```

**Vinkki 3: luo symbolien automaattitäydennys**
```python
async def autocomplete_symbol(prefix: str):
    """Täydennä symbolien nimet automaattisesti."""
    all_symbols = await sugar.get_all_symbols()

    # Etsi osumat
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # Palauta 10 parasta osumaa

# Käyttö
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 Katso myös

- [get_symbol_info](get_symbol_info.md) - Hae symbolin täydet parametrit
- [is_symbol_available](is_symbol_available.md) - Tarkista, onko symboli olemassa
- [get_symbol_digits](get_symbol_digits.md) - Hae symbolin desimaalien määrä

# Hämta alla symboler (`get_all_symbols`)

> **Sugar-metod:** Returnerar en komplett lista över alla tillgängliga trading-symboler.

**API-information:**

* **Metod:** `sugar.get_all_symbols()`
* **Returnerar:** Lista med symbolnamn (strängar)
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 Indataparametrar

Inga parametrar krävs.

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `List[str]` | Lista med alla tillgängliga symbolnamn (t.ex. ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ Grunderna

**Vad den gör:**

- Hämtar en komplett lista över alla symboler som är tillgängliga hos brokern
- Använder optimerad batch-hämtning med paginering
- Returnerar 100 symboler per sida
- Effektivare än att fråga efter enskilda symboler

**Viktiga beteenden:**

- Hanterar paginering automatiskt
- Returnerar ALLA symboler (inte bara de synliga)
- Hämtar 100 symboler per begäran
- Kan returnera hundratals symboler
- Returnerar endast symbolnamn (inte fullständig information)

---

## ⚡ Under huven

```
MT5Sugar.get_all_symbols()
    ↓ loopar med paginering (100 per sida)
    ↓ anropar
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ anropar
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extraherar symbolnamn från SymbolParams
```

**Anropskedja:**

1. Sugar startar pagineringsloopen (page=1, size=100)
2. Sugar anropar Service.get_symbol_params_many() utan filter
3. Service vidarebefordrar till Account.symbol_params_many()
4. Account skickar en gRPC-begäran till terminalen
5. Sugar extraherar namnet från varje SymbolParams
6. Fortsätter pagineringen tills alla symboler har hämtats
7. Returnerar den kompletta listan med symbolnamn

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## När du ska använda den

**Använd `get_all_symbols()` när du:**

- Bygger ett användargränssnitt för symbolval
- Skannar alla symboler efter möjligheter
- Validerar symbollistor
- Upptäcker tillgängliga instrument
- Bygger funktioner för autokomplettering av symboler

**Undvik den när du:**

- Bara behöver specifika symboler (hårdkoda dem)
- Bara behöver forex-par (använd en filtrerad metod)
- Behöver fullständig symbolinformation (använd `get_symbol_info()`)
- Kontrollerar om en enskild symbol finns (använd `is_symbol_available()`)

---

## 🔗 Exempel

### Exempel 1: Lista alla tillgängliga symboler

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

    # Hämta alla symboler
    symbols = await sugar.get_all_symbols()

    print(f"Totalt antal tillgängliga symboler: {len(symbols)}")
    print(f"De 10 första symbolerna: {symbols[:10]}")

# Output:
# Totalt antal tillgängliga symboler: 358
# De 10 första symbolerna: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### Exempel 2: Hitta endast forex-par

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

    # Hämta alla symboler
    all_symbols = await sugar.get_all_symbols()

    # Vanliga valutakoder för forex
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # Filtrera forex-par (båda valutorna finns i den vanliga listan)
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"Forex-par: {len(forex_pairs)}")
    print(forex_pairs)

# Output:
# Forex-par: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### Exempel 3: Sök efter specifika symboler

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

    # Hämta alla symboler
    all_symbols = await sugar.get_all_symbols()

    # Hitta guldsymboler
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"Guldsymboler: {gold_symbols}")

    # Hitta EUR-par
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"EUR-par ({len(eur_pairs)}): {eur_pairs}")

    # Hitta krypto
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"Krypto: {crypto}")
```

---

## Vanliga fallgropar

**Fallgrop 1: Att förvänta sig sorterade resultat**
```python
# Symbolerna kanske inte är i alfabetisk ordning
symbols = await sugar.get_all_symbols()
# Ordningen beror på brokerns svar
```

**Lösning:** Sortera manuellt vid behov
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**Fallgrop 2: Att inte cacha resultaten**
```python
# Att hämta alla symboler upprepade gånger är långsamt
for i in range(10):
    symbols = await sugar.get_all_symbols()  # Långsamt!
    # Gör något med symbolerna
```

**Lösning:** Cacha listan
```python
# Hämta en gång
symbols_cache = await sugar.get_all_symbols()

# Använd den cachade listan
for i in range(10):
    # Använd symbols_cache
    pass
```

**Fallgrop 3: Att anta att alla symboler går att handla**
```python
# Alla symboler går kanske inte att handla just nu
symbols = await sugar.get_all_symbols()

# Vissa kan vara inaktiverade eller begränsade
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # Kan misslyckas!
```

**Lösning:** Kontrollera först om symbolen går att handla
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # Kontrollera tillgängligheten
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # Nu är det säkert att handla
        pass
```

---

## Proffstips

**Tips 1: Cacha symboler med TTL**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """Hämta symboler med 1 timmes cache."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# Användning
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**Tips 2: Gruppera symboler efter typ**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """Gruppera symboler i kategorier."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Metals'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Crypto'].append(symbol)
        elif len(symbol) == 6:  # Troligen forex
            groups['Forex'].append(symbol)
        else:
            groups['Other'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} symboler")
```

**Tips 3: Skapa autokomplettering för symboler**
```python
async def autocomplete_symbol(prefix: str):
    """Autokomplettera symbolnamn."""
    all_symbols = await sugar.get_all_symbols()

    # Hitta matchningar
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # Returnera de 10 bästa matchningarna

# Användning
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 Se även

- [get_symbol_info](get_symbol_info.md) - Hämta fullständiga symbolparametrar
- [is_symbol_available](is_symbol_available.md) - Kontrollera om en symbol finns
- [get_symbol_digits](get_symbol_digits.md) - Hämta antalet decimaler för en symbol

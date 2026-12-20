# Hent alle symboler (`get_all_symbols`)

> **Sugar-metode:** returnerer fullstendig liste over alle tilgjengelige handelssymboler.

**API-informasjon:**

* **Metode:** `sugar.get_all_symbols()`
* **Returverdi:** liste med symbolnavn (strenger)
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 Inndataparametere

Ingen parametere er påkrevd.

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `List[str]` | Liste med alle tilgjengelige symbolnavn (f.eks. ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Henter fullstendig liste over alle symboler som er tilgjengelige hos broker
- Bruker optimalisert batch-henting med paginering
- Returnerer 100 symboler per side
- Mer effektivt enn enkeltvise symbolforespørsler

**Viktig oppførsel:**

- Håndterer paginering automatisk
- Returnerer ALLE symboler (ikke bare de synlige)
- Henter 100 symboler per forespørsel
- Kan returnere hundrevis av symboler
- Returnerer bare symbolnavn (ikke full info)

---

## ⚡ Under panseret

```
MT5Sugar.get_all_symbols()
    ↓ loops with pagination (100 per page)
    ↓ calls
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ calls
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts symbol names from SymbolParams
```

**Kallkjede:**

1. Sugar starter pagineringsløkke (page=1, size=100)
2. Sugar kaller Service.get_symbol_params_many() uten filter
3. Service sender videre til Account.symbol_params_many()
4. Account sender en gRPC-forespørsel til terminalen
5. Sugar henter name fra hver SymbolParams
6. Fortsetter pagineringen til alle symboler er hentet
7. Returnerer fullstendig liste med symbolnavn

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Når du bruker den

**Bruk `get_all_symbols()` når:**

- du bygger et grensesnitt for symbolvalg
- du skanner alle symboler etter muligheter
- du validerer symbollister
- du oppdager tilgjengelige instrumenter
- du lager autofullføring for symboler

**Ikke bruk den når:**

- du bare trenger bestemte symboler (hardkod dem)
- du bare trenger valutapar (bruk filtrert tilnærming)
- du trenger full symbolinfo (bruk `get_symbol_info()`)
- du sjekker om ett symbol finnes (bruk `is_symbol_available()`)

---

## 🔗 Eksempler

### Eksempel 1: list alle tilgjengelige symboler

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

    # Hent alle symboler
    symbols = await sugar.get_all_symbols()

    print(f"Totalt antall tilgjengelige symboler: {len(symbols)}")
    print(f"Første 10 symboler: {symbols[:10]}")

# Utdata:
# Totalt antall tilgjengelige symboler: 358
# Første 10 symboler: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### Eksempel 2: finn bare valutapar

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

    # Hent alle symboler
    all_symbols = await sugar.get_all_symbols()

    # Vanlige valutakoder
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # Filtrer valutapar (begge valutaene er i den vanlige listen)
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"Valutapar: {len(forex_pairs)}")
    print(forex_pairs)

# Utdata:
# Valutapar: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### Eksempel 3: søk etter bestemte symboler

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

    # Hent alle symboler
    all_symbols = await sugar.get_all_symbols()

    # Finn gullsymboler
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"Gullsymboler: {gold_symbols}")

    # Finn EUR-par
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"EUR-par ({len(eur_pairs)}): {eur_pairs}")

    # Finn krypto
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"Krypto: {crypto}")
```

---

## Vanlige feil

**Feil 1: forvente sorterte resultater**
```python
# Symboler er kanskje ikke i alfabetisk rekkefølge
symbols = await sugar.get_all_symbols()
# Rekkefølgen avhenger av brokerens svar
```

**Løsning:** sorter manuelt ved behov
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**Feil 2: ikke cache resultatene**
```python
# Å hente alle symboler gjentatte ganger er tregt
for i in range(10):
    symbols = await sugar.get_all_symbols()  # Tregt!
    # Gjør noe med symbolene
```

**Løsning:** cache listen
```python
# Hent én gang
symbols_cache = await sugar.get_all_symbols()

# Bruk den cachede listen
for i in range(10):
    # Bruk symbols_cache
    pass
```

**Feil 3: anta at alle symboler kan handles**
```python
# Ikke alle symboler kan nødvendigvis handles nå
symbols = await sugar.get_all_symbols()

# Noen kan være deaktivert eller begrenset
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # Kan feile!
```

**Løsning:** sjekk først om symbolet kan handles
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # Sjekk tilgjengelighet
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # Nå trygt å handle
        pass
```

---

## Tips

**Tips 1: cache symboler med TTL**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """Hent symboler med 1 times cache."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# Bruk
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**Tips 2: grupper symboler etter type**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """Grupper symboler i kategorier."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Metaller'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Krypto'].append(symbol)
        elif len(symbol) == 6:  # Sannsynligvis valuta
            groups['Valuta'].append(symbol)
        else:
            groups['Annet'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} symboler")
```

**Tips 3: lag autofullføring for symboler**
```python
async def autocomplete_symbol(prefix: str):
    """Autofullfør symbolnavn."""
    all_symbols = await sugar.get_all_symbols()

    # Finn treff
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # Returner de 10 første treffene

# Bruk
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 Se også

- [get_symbol_info](get_symbol_info.md) — hent fullstendige symbolparametere
- [is_symbol_available](is_symbol_available.md) — sjekk om symbolet finnes
- [get_symbol_digits](get_symbol_digits.md) — hent desimaler for symbolet

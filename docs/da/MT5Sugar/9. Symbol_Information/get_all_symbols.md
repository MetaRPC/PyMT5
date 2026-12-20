# Hent alle symboler (`get_all_symbols`)

> **Sugar-metode:** Returnerer en komplet liste over alle tilgængelige handelssymboler.

**API-information:**

* **Metode:** `sugar.get_all_symbols()`
* **Returnerer:** Liste over symbolnavne (strenge)
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 Inputparametre

Ingen parametre påkrævet.

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `List[str]` | Liste over alle tilgængelige symbolnavne (f.eks. ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Henter en komplet liste over alle symboler, der er tilgængelige hos brokeren
- Bruger optimeret batch-hentning med paginering
- Returnerer 100 symboler pr. side
- Mere effektiv end individuelle symbolforespørgsler

**Vigtige adfærdstræk:**

- Håndterer paginering automatisk
- Returnerer ALLE symboler (ikke kun de synlige)
- Henter 100 symboler pr. anmodning
- Kan returnere hundredvis af symboler
- Returnerer kun symbolnavne (ikke fuld information)

---

## ⚡ Under motorhjelmen

```
MT5Sugar.get_all_symbols()
    ↓ løkker med paginering (100 pr. side)
    ↓ kalder
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ kalder
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5-terminal
    ↓ udtrækker symbolnavne fra SymbolParams
```

**Kaldkæde:**

1. Sugar starter pagineringsløkken (page=1, size=100)
2. Sugar kalder Service.get_symbol_params_many() uden filter
3. Service videresender til Account.symbol_params_many()
4. Account sender en gRPC-anmodning til terminalen
5. Sugar udtrækker navnet fra hver SymbolParams
6. Fortsætter pagineringen, indtil alle symboler er hentet
7. Returnerer den komplette liste over symbolnavne

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Hvornår skal den bruges

**Brug `get_all_symbols()`, når du:**

- Bygger en brugergrænseflade til symbolvalg
- Scanner alle symboler for muligheder
- Validerer symbollister
- Opdager tilgængelige instrumenter
- Bygger funktioner til symbol-autofuldførelse

**Brug den ikke, når du:**

- Kun har brug for bestemte symboler (hardkod dem)
- Kun har brug for forex-par (brug en filtreret fremgangsmåde)
- Har brug for fuld symbolinformation (brug `get_symbol_info()`)
- Tjekker, om ét symbol findes (brug `is_symbol_available()`)

---

## 🔗 Eksempler

### Eksempel 1: Vis alle tilgængelige symboler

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

    print(f"Antal tilgængelige symboler: {len(symbols)}")
    print(f"Første 10 symboler: {symbols[:10]}")

# Output:
# Antal tilgængelige symboler: 358
# Første 10 symboler: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### Eksempel 2: Find kun forex-par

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

    # Almindelige forex-valutakoder
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # Filtrér forex-par (begge valutaer på fælles liste)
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

### Eksempel 3: Søg efter bestemte symboler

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

    # Find guldsymboler
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"Guldsymboler: {gold_symbols}")

    # Find EUR-par
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"EUR-par ({len(eur_pairs)}): {eur_pairs}")

    # Find krypto
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"Krypto: {crypto}")
```

---

## Almindelige faldgruber

**Faldgrube 1: At forvente sorterede resultater**
```python
# Symboler er muligvis ikke i alfabetisk rækkefølge
symbols = await sugar.get_all_symbols()
# Rækkefølgen afhænger af brokerens svar
```

**Løsning:** Sortér manuelt, hvis det er nødvendigt
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**Faldgrube 2: Ikke at cache resultaterne**
```python
# At hente alle symboler gentagne gange er langsomt
for i in range(10):
    symbols = await sugar.get_all_symbols()  # Langsomt!
    # Gør noget med symbolerne
```

**Løsning:** Cach listen
```python
# Hent én gang
symbols_cache = await sugar.get_all_symbols()

# Brug den cachede liste
for i in range(10):
    # Brug symbols_cache
    pass
```

**Faldgrube 3: At antage, at alle symboler kan handles**
```python
# Ikke alle symboler kan nødvendigvis handles lige nu
symbols = await sugar.get_all_symbols()

# Nogle kan være deaktiverede eller begrænsede
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # Kan fejle!
```

**Løsning:** Tjek først, om symbolet kan handles
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # Tjek tilgængelighed
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # Nu er det sikkert at handle
        pass
```

---

## Professionelle tips

**Tip 1: Cach symboler med TTL**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """Hent symboler med 1-times cache."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# Brug
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**Tip 2: Gruppér symboler efter type**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """Gruppér symboler i kategorier."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Metaller'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Krypto'].append(symbol)
        elif len(symbol) == 6:  # Sandsynligvis forex
            groups['Forex'].append(symbol)
        else:
            groups['Andet'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} symboler")
```

**Tip 3: Opret symbol-autofuldførelse**
```python
async def autocomplete_symbol(prefix: str):
    """Autofuldfør symbolnavne."""
    all_symbols = await sugar.get_all_symbols()

    # Find matches
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # Returnér de 10 bedste matches

# Brug
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 Se også

- [get_symbol_info](get_symbol_info.md) - Hent komplette symbolparametre
- [is_symbol_available](is_symbol_available.md) - Tjek, om et symbol findes
- [get_symbol_digits](get_symbol_digits.md) - Hent antal decimaler for et symbol

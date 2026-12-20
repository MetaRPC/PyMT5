# Alle symbolen ophalen (`get_all_symbols`)

> **Sugar-methode:** retourneert een volledige lijst met alle beschikbare handelssymbolen.

**API-informatie:**

* **Methode:** `sugar.get_all_symbols()`
* **Retourneert:** lijst met symboolnamen (strings)
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 Invoerparameters

Geen parameters vereist.

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `List[str]` | Lijst met alle beschikbare symboolnamen (bijv. ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ Essentiële begrippen

**Wat het doet:**

- Haalt de volledige lijst op met alle symbolen die bij de broker beschikbaar zijn
- Gebruikt geoptimaliseerd batchgewijs ophalen met paginering
- Retourneert 100 symbolen per pagina
- Efficiënter dan afzonderlijke symboolquery's

**Belangrijkste gedrag:**

- Handelt de paginering automatisch af
- Retourneert ALLE symbolen (niet alleen de zichtbare)
- Haalt 100 symbolen per verzoek op
- Kan honderden symbolen retourneren
- Retourneert alleen symboolnamen (geen volledige info)

---

## ⚡ Onder de motorkap

```
MT5Sugar.get_all_symbols()
    ↓ loopt met paginering (100 per pagina)
    ↓ roept aan
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ roept aan
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5-terminal
    ↓ extraheert symboolnamen uit SymbolParams
```

**Aanroepketen:**

1. Sugar start de pagineringslus (page=1, size=100)
2. Sugar roept Service.get_symbol_params_many() aan zonder filter
3. Service stuurt door naar Account.symbol_params_many()
4. Account verstuurt een gRPC-verzoek naar de terminal
5. Sugar extraheert de naam uit elke SymbolParams
6. Gaat door met pagineren tot alle symbolen zijn opgehaald
7. Retourneert de volledige lijst met symboolnamen

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Wanneer te gebruiken

**Gebruik `get_all_symbols()` wanneer:**

- Je een UI voor symboolselectie bouwt
- Je alle symbolen scant op kansen
- Je symboollijsten valideert
- Je beschikbare instrumenten ontdekt
- Voor functies voor symbool-autoaanvulling

**Gebruik het niet wanneer:**

- Je alleen specifieke symbolen nodig hebt (hardcode ze)
- Je alleen forexparen nodig hebt (gebruik een gefilterde aanpak)
- Je volledige symboolinfo nodig hebt (gebruik `get_symbol_info()`)
- Je controleert of één symbool bestaat (gebruik `is_symbol_available()`)

---

## 🔗 Voorbeelden

### Voorbeeld 1: alle beschikbare symbolen weergeven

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

    # Haal alle symbolen op
    symbols = await sugar.get_all_symbols()

    print(f"Totaal beschikbare symbolen: {len(symbols)}")
    print(f"Eerste 10 symbolen: {symbols[:10]}")

# Uitvoer:
# Totaal beschikbare symbolen: 358
# Eerste 10 symbolen: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### Voorbeeld 2: alleen forexparen vinden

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

    # Haal alle symbolen op
    all_symbols = await sugar.get_all_symbols()

    # Gangbare forex-valutacodes
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # Filter forexparen (beide valuta's in de lijst)
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"Forexparen: {len(forex_pairs)}")
    print(forex_pairs)

# Uitvoer:
# Forexparen: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### Voorbeeld 3: zoeken naar specifieke symbolen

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

    # Haal alle symbolen op
    all_symbols = await sugar.get_all_symbols()

    # Vind goud-symbolen
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"Goud-symbolen: {gold_symbols}")

    # Vind EUR-paren
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"EUR-paren ({len(eur_pairs)}): {eur_pairs}")

    # Vind crypto
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"Crypto: {crypto}")
```

---

## Veelgemaakte fouten

**Fout 1: gesorteerde resultaten verwachten**
```python
# Symbolen staan mogelijk niet in alfabetische volgorde
symbols = await sugar.get_all_symbols()
# De volgorde hangt af van het antwoord van de broker
```

**Oplossing:** sorteer handmatig indien nodig
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**Fout 2: resultaten niet cachen**
```python
# Herhaald alle symbolen ophalen is traag
for i in range(10):
    symbols = await sugar.get_all_symbols()  # Traag!
    # Doe iets met de symbolen
```

**Oplossing:** cache de lijst
```python
# Eén keer ophalen
symbols_cache = await sugar.get_all_symbols()

# Gebruik de gecachete lijst
for i in range(10):
    # Gebruik symbols_cache
    pass
```

**Fout 3: ervan uitgaan dat alle symbolen verhandelbaar zijn**
```python
# Niet alle symbolen zijn momenteel verhandelbaar
symbols = await sugar.get_all_symbols()

# Sommige kunnen uitgeschakeld of beperkt zijn
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # Kan mislukken!
```

**Oplossing:** controleer eerst of het symbool verhandelbaar is
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # Controleer de beschikbaarheid
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # Nu veilig om te verhandelen
        pass
```

---

## Pro-tips

**Tip 1: symbolen cachen met TTL**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """Haal symbolen op met een cache van 1 uur."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# Gebruik
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**Tip 2: symbolen groeperen op type**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """Groepeer symbolen in categorieën."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Metalen'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Crypto'].append(symbol)
        elif len(symbol) == 6:  # Waarschijnlijk forex
            groups['Forex'].append(symbol)
        else:
            groups['Overig'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} symbolen")
```

**Tip 3: symbool-autoaanvulling maken**
```python
async def autocomplete_symbol(prefix: str):
    """Vul symboolnamen automatisch aan."""
    all_symbols = await sugar.get_all_symbols()

    # Vind overeenkomsten
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # Retourneer de top 10 overeenkomsten

# Gebruik
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 Zie ook

- [get_symbol_info](get_symbol_info.md) - Volledige symboolparameters ophalen
- [is_symbol_available](is_symbol_available.md) - Controleren of een symbool bestaat
- [get_symbol_digits](get_symbol_digits.md) - Aantal decimalen voor een symbool ophalen

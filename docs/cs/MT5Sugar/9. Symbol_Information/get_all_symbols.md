# Získání všech symbolů (`get_all_symbols`)

> **Sugar metoda:** Vrací úplný seznam všech dostupných obchodních symbolů.

**Informace o API:**

* **Metoda:** `sugar.get_all_symbols()`
* **Vrací:** Seznam názvů symbolů (řetězce)
* **Vrstva:** VYSOKÁ (MT5Sugar)

---

## Signatura metody

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 Vstupní parametry

Nejsou vyžadovány žádné parametry.

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `List[str]` | Seznam názvů všech dostupných symbolů (např. ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ Jen to podstatné

**Co dělá:**

- Načítá úplný seznam všech symbolů dostupných u brokera
- Používá optimalizované dávkové načítání se stránkováním
- Vrací 100 symbolů na stránku
- Efektivnější než jednotlivé dotazy na symboly

**Klíčové chování:**

- Automaticky řeší stránkování
- Vrací VŠECHNY symboly (nejen viditelné)
- Načítá 100 symbolů na požadavek
- Může vrátit stovky symbolů
- Vrací pouze názvy symbolů (ne úplné informace)

---

## ⚡ Pod kapotou

```
MT5Sugar.get_all_symbols()
    ↓ cyklí se stránkováním (100 na stránku)
    ↓ volá
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ volá
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ terminál MT5
    ↓ extrahuje názvy symbolů ze SymbolParams
```

**Řetězec volání:**

1. Sugar zahájí smyčku stránkování (page=1, size=100)
2. Sugar volá Service.get_symbol_params_many() bez filtru
3. Service předává volání Account.symbol_params_many()
4. Account odesílá gRPC požadavek na terminál
5. Sugar extrahuje name z každého SymbolParams
6. Pokračuje ve stránkování, dokud nejsou načteny všechny symboly
7. Vrací úplný seznam názvů symbolů

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Kdy použít

**Použijte `get_all_symbols()`, když:**

- Vytváříte UI pro výběr symbolů
- Procházíte všechny symboly a hledáte příležitosti
- Ověřujete seznamy symbolů
- Zjišťujete dostupné nástroje
- Implementujete automatické doplňování symbolů

**Nepoužívejte, když:**

- Potřebujete jen konkrétní symboly (napevno je zadejte)
- Potřebujete jen forexové páry (použijte přístup s filtrováním)
- Potřebujete úplné informace o symbolu (použijte `get_symbol_info()`)
- Kontrolujete, zda existuje jeden symbol (použijte `is_symbol_available()`)

---

## 🔗 Příklady

### Příklad 1: Seznam všech dostupných symbolů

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

    # Získání všech symbolů
    symbols = await sugar.get_all_symbols()

    print(f"Celkem dostupných symbolů: {len(symbols)}")
    print(f"Prvních 10 symbolů: {symbols[:10]}")

# Výstup:
# Celkem dostupných symbolů: 358
# Prvních 10 symbolů: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### Příklad 2: Najít pouze forexové páry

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

    # Získání všech symbolů
    all_symbols = await sugar.get_all_symbols()

    # Běžné kódy forexových měn
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # Filtrování forexových párů (obě měny v běžném seznamu)
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"Forexové páry: {len(forex_pairs)}")
    print(forex_pairs)

# Výstup:
# Forexové páry: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### Příklad 3: Hledání konkrétních symbolů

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

    # Získání všech symbolů
    all_symbols = await sugar.get_all_symbols()

    # Vyhledání symbolů zlata
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"Symboly zlata: {gold_symbols}")

    # Vyhledání EUR párů
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"EUR páry ({len(eur_pairs)}): {eur_pairs}")

    # Vyhledání krypta
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"Krypto: {crypto}")
```

---

## Časté chyby

**Úskalí 1: Očekávání seřazených výsledků**
```python
# Symboly nemusí být v abecedním pořadí
symbols = await sugar.get_all_symbols()
# Pořadí závisí na odpovědi brokera
```

**Řešení:** V případě potřeby seřaďte ručně
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**Úskalí 2: Neukládání výsledků do cache**
```python
# Opakované načítání všech symbolů je pomalé
for i in range(10):
    symbols = await sugar.get_all_symbols()  # Pomalé!
    # Něco udělej se symboly
```

**Řešení:** Uložte seznam do cache
```python
# Načíst jednou
symbols_cache = await sugar.get_all_symbols()

# Použít seznam z cache
for i in range(10):
    # Použij symbols_cache
    pass
```

**Úskalí 3: Předpoklad, že všechny symboly jsou obchodovatelné**
```python
# Ne všechny symboly mohou být aktuálně obchodovatelné
symbols = await sugar.get_all_symbols()

# Některé mohou být zakázané nebo omezené
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # Může selhat!
```

**Řešení:** Nejprve zkontrolujte, zda je symbol obchodovatelný
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # Kontrola dostupnosti
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # Nyní je bezpečné obchodovat
        pass
```

---

## Pro tipy

**Tip 1: Ukládání symbolů do cache s TTL**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """Získá symboly s hodinovou cache."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# Použití
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**Tip 2: Seskupení symbolů podle typu**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """Seskupí symboly do kategorií."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Metals'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Crypto'].append(symbol)
        elif len(symbol) == 6:  # Pravděpodobně forex
            groups['Forex'].append(symbol)
        else:
            groups['Other'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} symbolů")
```

**Tip 3: Vytvoření automatického doplňování symbolů**
```python
async def autocomplete_symbol(prefix: str):
    """Automatické doplňování názvů symbolů."""
    all_symbols = await sugar.get_all_symbols()

    # Vyhledání shod
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # Vrátí 10 nejlepších shod

# Použití
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 Viz také

- [get_symbol_info](get_symbol_info.md) - Získání úplných parametrů symbolu
- [is_symbol_available](is_symbol_available.md) - Kontrola, zda symbol existuje
- [get_symbol_digits](get_symbol_digits.md) - Získání počtu desetinných míst symbolu

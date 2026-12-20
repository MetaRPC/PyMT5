# Dostupnost symbolu (`is_symbol_available`)

> **Sugar metoda:** Kontroluje, zda obchodní symbol existuje a je dostupný.

**Informace o API:**

* **Metoda:** `sugar.is_symbol_available(symbol)`
* **Vrací:** Boolean udávající, zda symbol existuje
* **Vrstva:** VYSOKÁ (MT5Sugar)

---

## Signatura metody

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ano | - | Obchodní symbol ke kontrole (např. "EURUSD") |

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `bool` | `True`, pokud symbol existuje a je dostupný, jinak `False` |

---

## 🏛️ Jen to podstatné

**Co dělá:**

- Kontroluje, zda symbol existuje u brokera
- Ověřuje, že symbol je aktuálně dostupný
- Rychlé ověření před obchodováním
- Vrací boolean (True/False)

**Klíčové chování:**

- Vrací False, pokud symbol neexistuje
- Vrací False, pokud je symbol zakázán
- Název symbolu rozlišuje velikost písmen
- Rychlý jednotlivý dotaz (ne dávkový)
- NEkontroluje, zda je symbol obchodovatelný (pouze zda existuje)

---

## ⚡ Pod kapotou

```
MT5Sugar.is_symbol_available()
    ↓ volá
MT5Service.symbol_exist(symbol)
    ↓ volá
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ terminál MT5
    ↓ vrací (exists: bool, _)
```

**Řetězec volání:**

1. Sugar volá Service.symbol_exist() s názvem symbolu
2. Service předává volání Account.symbol_exist()
3. Account odesílá gRPC požadavek na terminál
4. Terminál zkontroluje, zda symbol existuje
5. Vrací tuple (exists: bool, unknown)
6. Sugar extrahuje a vrací boolean exists

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## Kdy použít

**Použijte `is_symbol_available()`, když:**

- Ověřujete uživatelský vstup před obchodováním
- Kontrolujete existenci symbolu před načtením informací
- Předcházíte chybám v obchodních smyčkách
- Ověřujete symboly v konfiguraci
- Vytváříte bezpečné obchodní aplikace

**Nepoužívejte, když:**

- Už víte, že symbol existuje (přeskočte kontrolu)
- Potřebujete úplné informace o symbolu (použijte `get_symbol_info()`)
- Vypisujete všechny symboly (použijte `get_all_symbols()`)
- Symbol je napevno zadaný a známě platný

---

## 🔗 Příklady

### Příklad 1: Ověření symbolu před obchodováním

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Kontrola, zda symbol existuje
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} je dostupný")

        # Bezpečné obchodovat
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Pokyn zadán: {ticket}")
    else:
        print(f"{symbol} není u tohoto brokera dostupný")

# Výstup:
# EURUSD je dostupný
# Pokyn zadán: 123456789
```

### Příklad 2: Ověření uživatelského vstupu

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Uživatel zadá symbol
    user_symbol = input("Zadejte symbol: ").upper()

    # Ověření
    if not await sugar.is_symbol_available(user_symbol):
        print(f"Chyba: '{user_symbol}' není dostupný")
        print("Zkontrolujte prosím název symbolu a zkuste to znovu")
        return

    # Pokračování s platným symbolem
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# Příklad interakce:
# Zadejte symbol: FAKEUSD
# Chyba: 'FAKEUSD' není dostupný
# Zkontrolujte prosím název symbolu a zkuste to znovu
```

### Příklad 3: Ověření seznamu symbolů

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Watchlist uživatele
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # Ověření všech symbolů
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"Platné symboly ({len(valid_symbols)}): {valid_symbols}")
    print(f"Neplatné symboly ({len(invalid_symbols)}): {invalid_symbols}")

# Výstup:
# Platné symboly (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Neplatné symboly (1): ['FAKEUSD']
```

---

## Časté chyby

**Úskalí 1: Rozlišování velikosti písmen**
```python
# CHYBA: Na velikosti písmen symbolu záleží
exists = await sugar.is_symbol_available("eurusd")
# Vrací False, pokud broker používá "EURUSD"
```

**Řešení:** Vždy používejte velká písmena
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**Úskalí 2: Předpoklad, že dostupný znamená obchodovatelný**
```python
# Symbol existuje, ale nemusí být právě teď obchodovatelný
if await sugar.is_symbol_available("EURUSD"):
    # Symbol existuje, ale může být:
    # - Trh zavřený
    # - Obchodování zakázáno
    # - Nedostatečná marže
    await sugar.buy_market("EURUSD", volume=0.1)  # Může přesto selhat
```

**Řešení:** Ošetřete obchodní chyby zvlášť
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"Obchod selhal: {e}")
```

**Úskalí 3: Kontrola před každou operací**
```python
# Nadbytečné kontroly
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Už ověřuje

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # Také ověřuje
```

**Řešení:** Zkontrolujte jednou, pak pokračujte
```python
# Jednotlivé ověření
if await sugar.is_symbol_available("EURUSD"):
    # Všechna následující volání budou fungovat
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## Pro tipy

**Tip 1: Ověření se záložní variantou**
```python
async def get_symbol_with_fallback(primary, fallback):
    """Zkusí primární symbol, při nedostupnosti přejde na záložní."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} není dostupný, používá se {fallback}")
        return fallback
    else:
        raise ValueError(f"Není dostupný ani {primary}, ani {fallback}")

# Použití
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**Tip 2: Pomocná metoda pro dávkové ověření**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """Efektivně ověří více symbolů."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# Použití
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"Platné: {valid}")
print(f"Neplatné: {invalid}")
```

**Tip 3: Bezpečné získání symbolu**
```python
async def get_symbol_info_safe(symbol: str):
    """Získá informace o symbolu s kontrolou existence."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbol '{symbol}' není dostupný")

    return await sugar.get_symbol_info(symbol)

# Použití
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"Získány informace: {info.name}")
except ValueError as e:
    print(f"Chyba: {e}")
```

---

## 📚 Viz také

- [get_symbol_info](get_symbol_info.md) - Získání úplných informací o symbolu
- [get_all_symbols](get_all_symbols.md) - Seznam všech dostupných symbolů
- [get_symbol_digits](get_symbol_digits.md) - Získání počtu desetinných míst

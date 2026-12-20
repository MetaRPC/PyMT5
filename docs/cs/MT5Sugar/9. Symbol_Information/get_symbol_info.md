# Získání informací o symbolu (`get_symbol_info`)

> **Sugar metoda:** Vrací úplné obchodní parametry symbolu.

**Informace o API:**

* **Metoda:** `sugar.get_symbol_info(symbol)`
* **Vrací:** Dataclass `SymbolInfo` s obchodními parametry
* **Vrstva:** VYSOKÁ (MT5Sugar)

---

## Signatura metody

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ano | - | Obchodní symbol (např. "EURUSD") |

---

## Návratová hodnota

Dataclass `SymbolInfo` s následujícími poli:

| Pole | Typ | Popis |
|-------|------|-------------|
| `name` | `str` | Název symbolu |
| `bid` | `float` | Aktuální cena BID |
| `ask` | `float` | Aktuální cena ASK |
| `spread` | `int` | Aktuální spread v points |
| `digits` | `int` | Desetinná místa v ceně |
| `point` | `float` | Minimální změna ceny (0.00001 pro EURUSD) |
| `volume_min` | `float` | Minimální objem v lots |
| `volume_max` | `float` | Maximální objem v lots |
| `volume_step` | `float` | Krok objemu (např. 0.01) |
| `contract_size` | `float` | Velikost kontraktu (100 000 pro standardní forex) |

**Vyvolává:**

- `ValueError`, pokud symbol nebyl nalezen

---

## 🏛️ Jen to podstatné

**Co dělá:**

- Načítá úplné parametry symbolu jedním voláním
- Vrací strukturovaný objekt SymbolInfo
- Efektivnější než více samostatných volání
- Zahrnuje aktuální ceny a obchodní omezení

**Klíčové chování:**

- Vyvolá ValueError, pokud symbol neexistuje
- Vrací aktuální ceny (bid/ask)
- Zahrnuje omezení objemu pro ověření
- Velikost kontraktu pro výpočty marže/pipu

---

## ⚡ Pod kapotou

```
MT5Sugar.get_symbol_info()
    ↓ volá
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ volá
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ terminál MT5
    ↓ extrahuje 10 klíčových polí do SymbolInfo
```

**Řetězec volání:**

1. Sugar volá Service.get_symbol_params_many() s filtrem symbolu
2. Service předává volání Account.symbol_params_many()
3. Account odesílá gRPC požadavek na terminál
4. Sugar extrahuje 10 klíčových polí ze SymbolParams
5. Vrací dataclass SymbolInfo

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- SymbolInfo dataclass: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Kdy použít

**Použijte `get_symbol_info()`, když:**

- Potřebujete více parametrů symbolu
- Ověřujete objem před obchodováním
- Počítáte hodnoty pipů
- Formátujete ceny se správným počtem digits
- Kontrolujete obchodní omezení

**Nepoužívejte, když:**

- Potřebujete jen aktuální cenu (použijte `get_bid()`/`get_ask()`)
- Potřebujete jen jeden parametr (použijte konkrétní metody)
- Potřebujete všechny symboly (použijte `get_all_symbols()`)

---

## 🔗 Příklady

### Příklad 1: Základní informace o symbolu

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Získání informací o EURUSD
    info = await sugar.get_symbol_info("EURUSD")

    print(f"Symbol: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"Digits: {info.digits}")
    print(f"Point: {info.point}")
    print(f"Limity objemu: {info.volume_min} - {info.volume_max}")
    print(f"Krok objemu: {info.volume_step}")
    print(f"Velikost kontraktu: {info.contract_size}")

# Výstup:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# Digits: 5
# Point: 0.00001
# Limity objemu: 0.01 - 100.0
# Krok objemu: 0.01
# Velikost kontraktu: 100000.0
```

### Příklad 2: Ověření objemu

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # Získání informací o symbolu
    info = await sugar.get_symbol_info(symbol)

    # Ověření objemu
    if desired_volume < info.volume_min:
        print(f"Objem příliš malý (min: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"Objem příliš velký (max: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # Zaokrouhlení na nejbližší krok
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"Objem upraven: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # Nyní bezpečné obchodovat
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### Příklad 3: Výpočet hodnoty pipu

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # Výpočet hodnoty pipu pro 1 lot
    # Pro forex: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} hodnota pipu (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  Velikost kontraktu: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # Pro 0.1 lot
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: ${pip_value_mini:.2f} za pip")

# Výstup:
# EURUSD hodnota pipu (1 lot):
#   Point: 1e-05
#   Velikost kontraktu: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 za pip
```

---

## Časté chyby

**Úskalí 1: Neošetření ValueError**
```python
# CHYBA: Symbol neexistuje
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**Řešení:** Zabalte do try-except nebo nejprve zkontrolujte
```python
# Nejprve zkontrolujte, zda existuje
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**Úskalí 2: Použití zastaralých cen**
```python
# Ceny v SymbolInfo jsou snímek
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid a info.ask jsou nyní 60 sekund staré!
```

**Řešení:** Obnovte informace nebo použijte get_bid()/get_ask()
```python
# Pro aktuální cenu použijte specializované metody
current_bid = await sugar.get_bid("EURUSD")

# Nebo obnovte informace o symbolu
info = await sugar.get_symbol_info("EURUSD")
```

**Úskalí 3: Záměna point a pip**
```python
# Point != Pip
info = await sugar.get_symbol_info("EURUSD")

# Point = minimální změna ceny (0.00001)
# Pip = 10 points (0.0001)

# Výpočet pips z points
spread_pips = info.spread / 10  # Převod points na pips
```

---

## Pro tipy

**Tip 1: Správné formátování cen**
```python
info = await sugar.get_symbol_info("EURUSD")

# Použijte digits pro formátování
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Cena: {formatted}")  # 1.08432 (5 desetinných míst)
```

**Tip 2: Ověření a úprava objemu**
```python
def adjust_volume(desired, info):
    """Upraví objem na omezení symbolu."""
    # Omezit na min/max
    volume = max(info.volume_min, min(desired, info.volume_max))

    # Zaokrouhlit na krok
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**Tip 3: Ukládání informací o symbolu do cache**
```python
# Ukládání často používaných symbolů do cache
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Získá informace o symbolu s ukládáním do cache."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# Použití informací z cache
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 Viz také

- [get_all_symbols](get_all_symbols.md) - Seznam všech dostupných symbolů
- [is_symbol_available](is_symbol_available.md) - Kontrola, zda symbol existuje
- [get_symbol_digits](get_symbol_digits.md) - Získání pouze počtu desetinných míst
- [get_min_stop_level](get_min_stop_level.md) - Získání minimální vzdálenosti SL/TP

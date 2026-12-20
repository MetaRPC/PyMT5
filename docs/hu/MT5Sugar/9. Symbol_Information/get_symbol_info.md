# Szimbóluminformáció (`get_symbol_info`)

> **Sugar metódus:** A szimbólum teljes kereskedési paramétereit adja vissza.

**API információk:**

* **Metódus:** `sugar.get_symbol_info(symbol)`
* **Visszatér:** `SymbolInfo` dataclass kereskedési paraméterekkel
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Igen | - | Kereskedési szimbólum (pl. `"EURUSD"`) |

---

## Visszatérési érték

`SymbolInfo` dataclass mezői:

| Mező | Típus | Leírás |
|-------|------|-------------|
| `name` | `str` | Szimbólum neve |
| `bid` | `float` | Aktuális BID ár |
| `ask` | `float` | Aktuális ASK ár |
| `spread` | `int` | Aktuális spread pointban |
| `digits` | `int` | Tizedesjegyek száma az árban |
| `point` | `float` | Minimális árváltozás (EURUSD: 0.00001) |
| `volume_min` | `float` | Minimum volumen lotban |
| `volume_max` | `float` | Maximum volumen lotban |
| `volume_step` | `float` | Volumen lépés (pl. 0.01) |
| `contract_size` | `float` | Szerződésméret (forex standard: 100 000) |

**Kivételek:**

- `ValueError`, ha a szimbólum nem található

---

## 🏛️ Lényeg

**Mit csinál:**

- Egy hívásban lekéri a szimbólum paramétereit
- Strukturált `SymbolInfo` objektumot ad
- Hatékonyabb, mint több külön hívás
- Aktuális árak és kereskedési korlátok is benne vannak

**Kulcsviselkedések:**

- `ValueError`, ha nem létezik a szimbólum
- Aktuális bid/ask snapshot
- Volumenkorlátok validáláshoz
- Szerződésméret margin/pip számításhoz

---

## ⚡ A motorháztető alatt

```
MT5Sugar.get_symbol_info()
    ↓ calls
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ calls
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts 10 key fields into SymbolInfo
```

**Hívási lánc:**

1. A Sugar `Service.get_symbol_params_many()`-t hív szimbólumszűréssel
2. A Service továbbítja az `Account.symbol_params_many()`-nek
3. Az Account gRPC kérést küld
4. A Sugar 10 kulcsmezőt kinyer a `SymbolParams`-ból
5. `SymbolInfo` dataclass-t ad vissza

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- SymbolInfo dataclass: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Mikor használd

**Használd a `get_symbol_info()`-t, ha:**

- Több paraméter kell egyszerre
- Volumen validálás kereskedés előtt
- Pip érték számítás
- Árformázás helyes jegyszámmal
- Kereskedési korlátok ellenőrzése

**Ne használd, ha:**

- Csak aktuális ár kell (`get_bid()` / `get_ask()`)
- Egy paraméter elég (specifikus metódus)
- Minden szimbólum kell (`get_all_symbols()`)

---

## 🔗 Példák

### 1. példa: Alap szimbóluminformáció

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

    info = await sugar.get_symbol_info("EURUSD")

    print(f"Symbol: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"Digits: {info.digits}")
    print(f"Point: {info.point}")
    print(f"Volume limits: {info.volume_min} - {info.volume_max}")
    print(f"Volume step: {info.volume_step}")
    print(f"Contract size: {info.contract_size}")

# Output:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# Digits: 5
# Point: 0.00001
# Volume limits: 0.01 - 100.0
# Volume step: 0.01
# Contract size: 100000.0
```

### 2. példa: Volumen validálás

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

    info = await sugar.get_symbol_info(symbol)

    if desired_volume < info.volume_min:
        print(f"Volume too small (min: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"Volume too large (max: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"Volume adjusted: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### 3. példa: Pip érték számítás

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

    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} Pip Value (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  Contract size: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: ${pip_value_mini:.2f} per pip")

# Output:
# EURUSD Pip Value (1 lot):
#   Point: 1e-05
#   Contract size: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 per pip
```

---

## Gyakori buktatók

**1. buktató: `ValueError` nincs kezelve**
```python
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**Megoldás:** Try-except vagy előzetes ellenőrzés
```python
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**2. buktató: Elavult árak**
```python
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid és info.ask 60 másodperces snapshot
```

**Megoldás:** Frissítsd vagy használj `get_bid()` / `get_ask()`-et
```python
current_bid = await sugar.get_bid("EURUSD")

info = await sugar.get_symbol_info("EURUSD")
```

**3. buktató: Point és pip összekeverése**
```python
info = await sugar.get_symbol_info("EURUSD")

# Point = minimális lépés (0.00001)
# Pip = 10 point (0.0001)

spread_pips = info.spread / 10
```

---

## Pro tippek

**1. tipp: Helyes árformázás**
```python
info = await sugar.get_symbol_info("EURUSD")

price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Price: {formatted}")
```

**2. tipp: Volumen igazítása**
```python
def adjust_volume(desired, info):
    """Volumen a szimbólum korlátaihoz."""
    volume = max(info.volume_min, min(desired, info.volume_max))

    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**3. tipp: Szimbóluminfó cache**
```python
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Cache-elt szimbóluminfó."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 Lásd még

- [get_all_symbols](get_all_symbols.md) – Összes elérhető szimbólum
- [is_symbol_available](is_symbol_available.md) – Létezik-e a szimbólum
- [get_symbol_digits](get_symbol_digits.md) – Csak tizedesjegyek
- [get_min_stop_level](get_min_stop_level.md) – Minimum SL/TP távolság
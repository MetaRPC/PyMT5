# Maximális lot méret (`get_max_lot_size`)

> **Sugar metódus:** A kereskedési szimbólumhoz megengedett maximális pozícióméretet adja vissza.

**API információk:**

* **Metódus:** `sugar.get_max_lot_size(symbol)`
* **Visszatér:** Maximális volumen lotban (`float`)
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Igen | - | Kereskedési szimbólum (pl. `"EURUSD"`) |

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `float` | Maximális volumen lotban (pl. forex főknél gyakran `100.0`) |

---

## 🏛️ Lényeg

**Mit csinál:**

- Lekéri a bróker maximálisan megengedett lot méretét
- Szimbólum-specifikus korlát
- Lényeges volumenvalidációhoz
- A szimbólum kereskedési paramétereinek része

**Kulcsviselkedések:**

- Bróker által definiált maximum
- Forex főknél tipikusan 100.0 lot
- Szimbólumtípusonként változhat
- Túllépés esetén a megbízás elutasítása
- Megegyezik a `SymbolInfo.volume_max` értékével

---

## ⚡ A motorháztető alatt

```
MT5Sugar.get_max_lot_size()
    ↓ calls
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ calls
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ MT5 Terminal
    ↓ returns maximum volume
```

**Hívási lánc:**

1. `Service.get_symbol_double()` `SYMBOL_VOLUME_MAX` property-vel
2. Továbbítás az `Account.symbol_info_double()`-nak
3. gRPC kérés property enum-mal
4. A terminál visszaadja a maximális volumet
5. `float` visszaadása (max lot)

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## Mikor használd

**Használd a `get_max_lot_size()`-et, ha:**

- Nagy pozícióméreteket validálsz
- Pozícióméret-ellenőrzőt építesz
- Kereskedési limiteket nézed
- Számított volumet szorítod
- Kockázatkezelő rendszert készítesz

**Ne használd, ha:**

- Már van `SymbolInfo` (`info.volume_max`)
- Kis pozíciókat kereskelsz (ritkán éred el a limitet)
- A maximum hardkódolt és ismert
- Nem validálsz volumet

---

## 🔗 Példák

### 1. példa: Maximális lot ellenőrzése

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("Maximum lot sizes:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# Output:
# Maximum lot sizes:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### 2. példa: Volumen validálás kereskedés előtt

```python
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
    desired_volume = 150.0  # Too large

    # Get maximum
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"ERROR: {desired_volume} lots exceeds maximum of {max_volume}")
        print(f"Reducing to maximum: {max_volume}")
        desired_volume = max_volume

    # Now safe to trade
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"Order placed: {ticket} ({desired_volume} lots)")

# Output:
# ERROR: 150.0 lots exceeds maximum of 100.0
# Reducing to maximum: 100.0
# Order placed: 123456789 (100.0 lots)
```

### 3. példa: Számított volumen szorítása

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Calculate position size based on risk
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # High risk
        sl_pips=10  # Tight SL
    )

    print(f"Calculated volume: {calculated_volume} lots")

    # Get limits
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # Clamp to range
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"Volume clamped to: {final_volume} lots")

    # Trade with safe volume
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"Order placed: {ticket}")

# Output:
# Calculated volume: 200.0 lots
# Volume clamped to: 100.0 lots
# Order placed: 123456789
```

---

## Gyakori buktatók

**1. buktató: Ugyanaz a maximum minden szimbólumnál**
```python
# ERROR: Maximum varies by symbol
max_forex = 100.0  # Hardcoded for forex

# Crypto might have different max
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # May fail
```

**Megoldás:** Mindig dinamikusan kérdezd le
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**2. buktató: A minimum nincs ellenőrizve**
```python
# Only checking maximum
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# But minimum might be 0.01
await sugar.buy_market("EURUSD", volume=volume)  # Fails
```

**Megoldás:** Min és max is
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**3. buktató: Kerekítési hiba miatti túllépés**
```python
# Calculation might slightly exceed due to floating point
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# Strict comparison fails
if calculated > max_vol:
    # Rounds down unnecessarily
```

**Megoldás:** Előbb `volume_step`-re kerekíts
```python
info = await sugar.get_symbol_info("EURUSD")

# Round to step
volume = round(calculated / info.volume_step) * info.volume_step

# Then clamp
volume = min(volume, info.volume_max)
```

---

## Pro tippek

**1. tipp: Volumen validátor segéd**
```python
async def validate_volume(sugar, symbol, volume):
    """Validate and adjust volume to constraints."""
    info = await sugar.get_symbol_info(symbol)

    # Round to step
    volume = round(volume / info.volume_step) * info.volume_step

    # Clamp to range
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# Usage
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"Adjusted from {desired} to {safe_volume}")
```

**2. tipp: Összes volumenkorlát**
```python
async def get_volume_constraints(sugar, symbol):
    """Get all volume-related constraints."""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# Usage
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"Volume range: {constraints['range']}")
print(f"Step: {constraints['step']}")
print(f"Possible values: {constraints['step_count']}")

# Output:
# Volume range: 0.01 - 100.0
# Step: 0.01
# Possible values: 9991
```

**3. tipp: Biztonságos volumen számoló**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """Calculate volume ensuring all constraints."""
    info = await sugar.get_symbol_info(symbol)

    # Round to step
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # Clamp to range
    if volume < info.volume_min:
        print(f"Volume {desired_volume} below minimum {info.volume_min}, using minimum")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"Volume {desired_volume} above maximum {info.volume_max}, using maximum")
        volume = info.volume_max

    # Final validation
    if volume != desired_volume:
        print(f"Adjusted volume: {desired_volume} → {volume}")

    return volume

# Usage
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Output: Volume 150.0 above maximum 100.0, using maximum
# Output: Adjusted volume: 150.0 → 100.0
```

---

## 📚 Lásd még

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) – Teljes szimbólum info (`volume_max` is)
- [calculate_position_size](calculate_position_size.md) – Pozícióméret kockázat alapján
- [can_open_position](can_open_position.md) – Megnyitható-e a pozíció
# Pozícióméret számítása (`calculate_position_size`)

> **Sugar metódus:** Optimális pozícióméretet számít a számla kockázati százaléka és a stop loss alapján.

**API információk:**

* **Metódus:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **Visszatér:** Pozícióméret lotban (`float`)
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Igen | - | Kereskedési szimbólum (pl. `"EURUSD"`) |
| `risk_percent` | `float` | Igen | - | Kockázat a egyenleg százalékában (pl. `2.0` = 2%) |
| `sl_pips` | `float` | Igen | - | Stop Loss távolság pipben |

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `float` | Optimális volumen lotban, a szimbólum korlátaihoz igazítva |

---

## 🏛️ Lényeg

**Mit csinál:**

- Fix kockázati százalék alapján számít volumenet
- Szabványos forex kockázatkezelési képletet használ
- Automatikusan igazít a szimbólum volumenkorlátaihoz
- Megbízásban használható volumenet ad

**Kulcsviselkedések:**

- Képlet: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- Pip érték: `point × 10 × contract_size`
- Kerekítés a `volume_step`-re
- Szorítás `volume_min` és `volume_max` közé
- Az aktuális egyenlegből indul

**Kockázatkezelési lépések:**

1. Kockázati összeg a számla devizájában
2. Pip érték 1 lotra
3. `volume = risk_amount / (sl_pips × pip_value)`
4. Kerekítés és szorítás a korlátokhoz

---

## ⚡ A motorháztető alatt

```
MT5Sugar.calculate_position_size()
    ↓ calls
MT5Sugar.get_balance()
    ↓ calls
MT5Sugar.get_symbol_info(symbol)
    ↓ calculates:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ rounds to volume_step
    ↓ clamps to volume_min/volume_max
    ↓ returns adjusted volume
```

**Hívási lánc:**

1. `get_balance()` az egyenlegért
2. `get_symbol_info()` a szimbólum paramétereiért
3. `risk_amount` számítás
4. `pip_value` a point és contract_size alapján
5. Nyers volumen a képletből
6. Kerekítés `volume_step`-re
7. Szorítás min/max közé
8. Végső volumen visszaadása

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- Uses: get_balance (line 386), get_symbol_info (line 1615)

---

## Mikor használd

**Használd a `calculate_position_size()`-t, ha:**

- Fix százalékos kockázatkezelés
- Automatizált kereskedési rendszer
- Biztonságos pozícióméret számítás
- Kockázatalapú sizing
- Pénzkezelési szabályok betartása

**Ne használd, ha:**

- Fix lot méretet használsz
- Kézi pozícióméret
- Nincs stop loss
- Összetettebb kockázatszámítás kell
- A méret előre rögzített

---

## 🔗 Példák

### 1. példa: Alap 2% kockázat trade-enként

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0
    sl_pips = 50

    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    balance = await sugar.get_balance()

    print(f"Account balance: ${balance:.2f}")
    print(f"Risk per trade: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Stop loss: {sl_pips} pips")
    print(f"Position size: {volume} lots")

    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"Order placed: {ticket}")

# Output:
# Account balance: $10000.00
# Risk per trade: 2.0% = $200.00
# Stop loss: 50 pips
# Position size: 0.4 lots
# Order placed: 123456789
```

### 2. példa: Különböző kockázati szintek

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"Position sizes for {symbol} with {sl_pips} pip SL:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  {risk_pct}% risk: {volume} lots")

# Output:
# Position sizes for EURUSD with 30 pip SL:
#   0.5% risk: 0.17 lots
#   1.0% risk: 0.33 lots
#   2.0% risk: 0.67 lots
#   5.0% risk: 1.67 lots
```

### 3. példa: Szűk vs széles stop loss

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    stop_losses = [20, 50, 100, 200]

    print(f"Position sizes at {risk_percent}% risk:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  {sl_pips} pip SL: {volume} lots")

# Output:
# Position sizes at 2.0% risk:
#   20 pip SL: 1.0 lots
#   50 pip SL: 0.4 lots
#   100 pip SL: 0.2 lots
#   200 pip SL: 0.1 lots
```

---

## Gyakori buktatók

**1. buktató: Point pip helyett**
```python
sl_points = 200

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# 200 pipnek számol, 10× kisebb volumen
```

**Megoldás:** Pointból pip
```python
sl_points = 200
sl_pips = sl_points / 10

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**2. buktató: Minimum volumen nincs ellenőrizve**
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# volume_min (0.01) jöhet, ha a számítás kisebb
```

**Megoldás:** Nézd meg, mit kapsz
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"Warning: Using minimum volume {volume}")
    print("Consider increasing risk% or widening stop loss")
```

**3. buktató: Változó egyenleg**
```python
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

await sugar.buy_market("EURUSD", volume=volume)  # Nem feltétlen 2% kockázat
```

**Megoldás:** Minden trade előtt újraszámol
```python
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## Pro tippek

**1. tipp: Biztonságos position sizer validációval**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Pozícióméret validációval."""
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    info = await sugar.get_symbol_info(symbol)

    if volume == info.volume_min:
        print(f"WARNING: At minimum volume {volume}")
        print(f"Actual risk may be higher than {risk_pct}%")

    if volume == info.volume_max:
        print(f"WARNING: At maximum volume {volume}")
        print(f"Risk exceeds {risk_pct}% - reduce risk or widen SL")

    return volume

volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**2. tipp: Dollár kockázat megjelenítése**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Dollár kockázat számítása és kiírása."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    info = await sugar.get_symbol_info(symbol)

    pip_value = info.point * 10 * info.contract_size

    dollar_risk = sl_pips * pip_value * volume

    print(f"Balance: ${balance:.2f}")
    print(f"Risk: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"Volume: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"Actual risk: ${dollar_risk:.2f}")

await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**3. tipp: Kockázat több pozíció között**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Összes kockázat felosztása pozíciók között."""
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 Lásd még

- [calculate_required_margin](calculate_required_margin.md) – Margin számítása
- [can_open_position](can_open_position.md) – Nyitható-e a pozíció
- [get_balance](../2.%20Account_Properties/get_balance.md) – Számlaegyenleg
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) – Szimbólumparaméterek
# Hämta symbolinformation (`get_symbol_info`)

> **Sugar-metod:** Returnerar fullständiga trading-parametrar för en symbol.

**API-information:**

* **Metod:** `sugar.get_symbol_info(symbol)`
* **Returnerar:** `SymbolInfo`-dataclass med trading-parametrar
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Trading-symbol (t.ex. "EURUSD") |

---

## Returvärde

`SymbolInfo`-dataclass med följande fält:

| Fält | Typ | Beskrivning |
|-------|------|-------------|
| `name` | `str` | Symbolnamn |
| `bid` | `float` | Aktuellt BID-pris |
| `ask` | `float` | Aktuellt ASK-pris |
| `spread` | `int` | Aktuell spread i points |
| `digits` | `int` | Decimaler i priset |
| `point` | `float` | Minsta prisförändring (0.00001 för EURUSD) |
| `volume_min` | `float` | Minsta volym i lots |
| `volume_max` | `float` | Största volym i lots |
| `volume_step` | `float` | Volymsteg (t.ex. 0.01) |
| `contract_size` | `float` | Kontraktsstorlek (100 000 för standard-forex) |

**Genererar:**

- `ValueError` om symbolen inte hittas

---

## 🏛️ Grunderna

**Vad den gör:**

- Hämtar fullständiga symbolparametrar i ett enda anrop
- Returnerar ett strukturerat SymbolInfo-objekt
- Effektivare än flera separata anrop
- Inkluderar aktuella priser och trading-begränsningar

**Viktiga beteenden:**

- Genererar ValueError om symbolen inte finns
- Returnerar aktuella priser (bid/ask)
- Inkluderar volymbegränsningar för validering
- Kontraktsstorlek för marginal-/pip-beräkningar

---

## ⚡ Under huven

```
MT5Sugar.get_symbol_info()
    ↓ anropar
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ anropar
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extraherar 10 nyckelfält till SymbolInfo
```

**Anropskedja:**

1. Sugar anropar Service.get_symbol_params_many() med symbolfilter
2. Service vidarebefordrar till Account.symbol_params_many()
3. Account skickar en gRPC-begäran till terminalen
4. Sugar extraherar 10 nyckelfält från SymbolParams
5. Returnerar en SymbolInfo-dataclass

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- SymbolInfo-dataclass: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## När du ska använda den

**Använd `get_symbol_info()` när du:**

- Behöver flera symbolparametrar
- Validerar volym innan trading
- Beräknar pip-värden
- Formaterar priser med korrekta digits
- Kontrollerar trading-begränsningar

**Undvik den när du:**

- Bara behöver aktuellt pris (använd `get_bid()`/`get_ask()`)
- Bara behöver en parameter (använd specifika metoder)
- Behöver alla symboler (använd `get_all_symbols()`)

---

## 🔗 Exempel

### Exempel 1: Grundläggande symbolinformation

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

    # Hämta information om EURUSD
    info = await sugar.get_symbol_info("EURUSD")

    print(f"Symbol: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"Digits: {info.digits}")
    print(f"Point: {info.point}")
    print(f"Volymgränser: {info.volume_min} - {info.volume_max}")
    print(f"Volymsteg: {info.volume_step}")
    print(f"Kontraktsstorlek: {info.contract_size}")

# Output:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# Digits: 5
# Point: 0.00001
# Volymgränser: 0.01 - 100.0
# Volymsteg: 0.01
# Kontraktsstorlek: 100000.0
```

### Exempel 2: Volymvalidering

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

    # Hämta symbolinformation
    info = await sugar.get_symbol_info(symbol)

    # Validera volymen
    if desired_volume < info.volume_min:
        print(f"Volymen är för liten (min: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"Volymen är för stor (max: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # Avrunda till närmaste steg
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"Volymen justerad: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # Nu säkert att handla
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### Exempel 3: Beräkna pip-värde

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

    # Beräkna pip-värde för 1 lot
    # För forex: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} pip-värde (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  Kontraktsstorlek: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # För 0.1 lot
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: ${pip_value_mini:.2f} per pip")

# Output:
# EURUSD pip-värde (1 lot):
#   Point: 1e-05
#   Kontraktsstorlek: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 per pip
```

---

## Vanliga fallgropar

**Fallgrop 1: Att inte hantera ValueError**
```python
# FEL: Symbolen finns inte
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**Lösning:** Omslut med try-except eller kontrollera först
```python
# Kontrollera om den finns först
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**Fallgrop 2: Att använda inaktuella priser**
```python
# Priserna i SymbolInfo är en ögonblicksbild
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid och info.ask är nu 60 sekunder gamla!
```

**Lösning:** Uppdatera info eller använd get_bid()/get_ask()
```python
# För aktuellt pris, använd dedikerade metoder
current_bid = await sugar.get_bid("EURUSD")

# Eller uppdatera symbolinformationen
info = await sugar.get_symbol_info("EURUSD")
```

**Fallgrop 3: Att blanda ihop point och pip**
```python
# Point != Pip
info = await sugar.get_symbol_info("EURUSD")

# Point = minsta prisförändring (0.00001)
# Pip = 10 points (0.0001)

# Beräkna pips från points
spread_pips = info.spread / 10  # Konvertera points till pips
```

---

## Proffstips

**Tips 1: Formatera priser korrekt**
```python
info = await sugar.get_symbol_info("EURUSD")

# Använd digits för formatering
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Pris: {formatted}")  # 1.08432 (5 decimaler)
```

**Tips 2: Validera och justera volym**
```python
def adjust_volume(desired, info):
    """Justera volym efter symbolens begränsningar."""
    # Begränsa till min/max
    volume = max(info.volume_min, min(desired, info.volume_max))

    # Avrunda till steg
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**Tips 3: Cacha symbolinformation**
```python
# Cacha ofta använda symboler
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Hämta symbolinformation med cachning."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# Använd cachad info
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 Se även

- [get_all_symbols](get_all_symbols.md) - Lista alla tillgängliga symboler
- [is_symbol_available](is_symbol_available.md) - Kontrollera om en symbol finns
- [get_symbol_digits](get_symbol_digits.md) - Hämta endast antalet decimaler
- [get_min_stop_level](get_min_stop_level.md) - Hämta minsta SL/TP-avstånd

# Hent symbolinformation (`get_symbol_info`)

> **Sugar-metode:** Returnerer komplette handelsparametre for et symbol.

**API-information:**

* **Metode:** `sugar.get_symbol_info(symbol)`
* **Returnerer:** `SymbolInfo`-dataclass med handelsparametre
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (f.eks. "EURUSD") |

---

## Returværdi

`SymbolInfo`-dataclass med følgende felter:

| Felt | Type | Beskrivelse |
|-------|------|-------------|
| `name` | `str` | Symbolnavn |
| `bid` | `float` | Aktuel BID-kurs |
| `ask` | `float` | Aktuel ASK-kurs |
| `spread` | `int` | Aktuelt spread i points |
| `digits` | `int` | Decimaler i kursen |
| `point` | `float` | Mindste kursændring (0.00001 for EURUSD) |
| `volume_min` | `float` | Minimumsvolumen i lots |
| `volume_max` | `float` | Maksimumsvolumen i lots |
| `volume_step` | `float` | Volumentrin (f.eks. 0.01) |
| `contract_size` | `float` | Kontraktstørrelse (100.000 for standard forex) |

**Rejser:**

- `ValueError`, hvis symbolet ikke findes

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Henter komplette symbolparametre i ét kald
- Returnerer et struktureret SymbolInfo-objekt
- Mere effektiv end flere separate kald
- Inkluderer aktuelle kurser og handelsbegrænsninger

**Vigtige adfærdstræk:**

- Rejser ValueError, hvis symbolet ikke findes
- Returnerer aktuelle kurser (bid/ask)
- Inkluderer volumenbegrænsninger til validering
- Kontraktstørrelse til margin-/pip-beregninger

---

## ⚡ Under motorhjelmen

```
MT5Sugar.get_symbol_info()
    ↓ kalder
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ kalder
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5-terminal
    ↓ udtrækker 10 nøglefelter til SymbolInfo
```

**Kaldkæde:**

1. Sugar kalder Service.get_symbol_params_many() med symbolfilter
2. Service videresender til Account.symbol_params_many()
3. Account sender en gRPC-anmodning til terminalen
4. Sugar udtrækker 10 nøglefelter fra SymbolParams
5. Returnerer SymbolInfo-dataclass

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- SymbolInfo-dataclass: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Hvornår skal den bruges

**Brug `get_symbol_info()`, når du:**

- Har brug for flere symbolparametre
- Validerer volumen før handel
- Beregner pip-værdier
- Formaterer kurser med korrekte digits
- Tjekker handelsbegrænsninger

**Brug den ikke, når du:**

- Kun har brug for den aktuelle kurs (brug `get_bid()`/`get_ask()`)
- Kun har brug for én parameter (brug specifikke metoder)
- Har brug for alle symboler (brug `get_all_symbols()`)

---

## 🔗 Eksempler

### Eksempel 1: Grundlæggende symbolinformation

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

    # Hent EURUSD-information
    info = await sugar.get_symbol_info("EURUSD")

    print(f"Symbol: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"Digits: {info.digits}")
    print(f"Point: {info.point}")
    print(f"Volumengrænser: {info.volume_min} - {info.volume_max}")
    print(f"Volumentrin: {info.volume_step}")
    print(f"Kontraktstørrelse: {info.contract_size}")

# Output:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# Digits: 5
# Point: 0.00001
# Volumengrænser: 0.01 - 100.0
# Volumentrin: 0.01
# Kontraktstørrelse: 100000.0
```

### Eksempel 2: Volumenvalidering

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

    # Hent symbolinformation
    info = await sugar.get_symbol_info(symbol)

    # Validér volumen
    if desired_volume < info.volume_min:
        print(f"Volumen for lille (min: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"Volumen for stor (max: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # Afrund til nærmeste trin
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"Volumen justeret: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # Nu er det sikkert at handle
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### Eksempel 3: Beregn pip-værdi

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

    # Beregn pip-værdi for 1 lot
    # For forex: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} pip-værdi (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  Kontraktstørrelse: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # For 0.1 lot
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: ${pip_value_mini:.2f} pr. pip")

# Output:
# EURUSD pip-værdi (1 lot):
#   Point: 1e-05
#   Kontraktstørrelse: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 pr. pip
```

---

## Almindelige faldgruber

**Faldgrube 1: Ikke at håndtere ValueError**
```python
# FEJL: Symbolet findes ikke
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**Løsning:** Pak ind i try-except eller tjek først
```python
# Tjek først, om det findes
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**Faldgrube 2: At bruge forældede kurser**
```python
# Kurserne i SymbolInfo er et øjebliksbillede
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid og info.ask er nu 60 sekunder gamle!
```

**Løsning:** Opdatér informationen eller brug get_bid()/get_ask()
```python
# Brug dedikerede metoder for den aktuelle kurs
current_bid = await sugar.get_bid("EURUSD")

# Eller opdatér symbolinformationen
info = await sugar.get_symbol_info("EURUSD")
```

**Faldgrube 3: At forveksle point og pip**
```python
# Point != Pip
info = await sugar.get_symbol_info("EURUSD")

# Point = mindste kursændring (0.00001)
# Pip = 10 points (0.0001)

# Beregn pips ud fra points
spread_pips = info.spread / 10  # Omregn points til pips
```

---

## Professionelle tips

**Tip 1: Formatér kurser korrekt**
```python
info = await sugar.get_symbol_info("EURUSD")

# Brug digits til formatering
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Kurs: {formatted}")  # 1.08432 (5 decimaler)
```

**Tip 2: Validér og justér volumen**
```python
def adjust_volume(desired, info):
    """Justér volumen til symbolets begrænsninger."""
    # Begræns til min/max
    volume = max(info.volume_min, min(desired, info.volume_max))

    # Afrund til trin
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**Tip 3: Cach symbolinformation**
```python
# Cach ofte anvendte symboler
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Hent symbolinformation med caching."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# Brug den cachede information
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 Se også

- [get_all_symbols](get_all_symbols.md) - Vis alle tilgængelige symboler
- [is_symbol_available](is_symbol_available.md) - Tjek, om et symbol findes
- [get_symbol_digits](get_symbol_digits.md) - Hent kun antal decimaler
- [get_min_stop_level](get_min_stop_level.md) - Hent minimum SL/TP-afstand

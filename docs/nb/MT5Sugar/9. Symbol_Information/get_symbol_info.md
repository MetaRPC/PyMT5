# Hent symbolinformasjon (`get_symbol_info`)

> **Sugar-metode:** returnerer fullstendige handelsparametere for et symbol.

**API-informasjon:**

* **Metode:** `sugar.get_symbol_info(symbol)`
* **Returverdi:** `SymbolInfo`-dataclass med handelsparametere
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (f.eks. "EURUSD") |

---

## Returverdi

`SymbolInfo`-dataclass med følgende felt:

| Felt | Type | Beskrivelse |
|-------|------|-------------|
| `name` | `str` | Symbolnavn |
| `bid` | `float` | Gjeldende BID-pris |
| `ask` | `float` | Gjeldende ASK-pris |
| `spread` | `int` | Gjeldende spread i punkter |
| `digits` | `int` | Desimaler i prisen |
| `point` | `float` | Minste prisendring (0.00001 for EURUSD) |
| `volume_min` | `float` | Minste volum i lot |
| `volume_max` | `float` | Største volum i lot |
| `volume_step` | `float` | Volumsteg (f.eks. 0.01) |
| `contract_size` | `float` | Kontraktsstørrelse (100 000 for standard valuta) |

**Kaster:**

- `ValueError` hvis symbolet ikke finnes

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Henter fullstendige symbolparametere i ett kall
- Returnerer et strukturert SymbolInfo-objekt
- Mer effektivt enn flere separate kall
- Inkluderer gjeldende priser og handelsbegrensninger

**Viktig oppførsel:**

- Kaster ValueError hvis symbolet ikke finnes
- Returnerer gjeldende priser (bid/ask)
- Inkluderer volumbegrensninger for validering
- Kontraktsstørrelse for margin-/pip-beregninger

---

## ⚡ Under panseret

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

**Kallkjede:**

1. Sugar kaller Service.get_symbol_params_many() med symbolfilter
2. Service sender videre til Account.symbol_params_many()
3. Account sender en gRPC-forespørsel til terminalen
4. Sugar henter 10 nøkkelfelt fra SymbolParams
5. Returnerer SymbolInfo-dataclass

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- SymbolInfo-dataclass: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Når du bruker den

**Bruk `get_symbol_info()` når:**

- du trenger flere symbolparametere
- du validerer volum før handel
- du beregner pip-verdier
- du formaterer priser med riktige desimaler
- du sjekker handelsbegrensninger

**Ikke bruk den når:**

- du bare trenger gjeldende pris (bruk `get_bid()`/`get_ask()`)
- du bare trenger én parameter (bruk de spesifikke metodene)
- du trenger alle symboler (bruk `get_all_symbols()`)

---

## 🔗 Eksempler

### Eksempel 1: grunnleggende symbolinformasjon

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

    # Hent informasjon om EURUSD
    info = await sugar.get_symbol_info("EURUSD")

    print(f"Symbol: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} punkter")
    print(f"Desimaler: {info.digits}")
    print(f"Punkt: {info.point}")
    print(f"Volumgrenser: {info.volume_min} - {info.volume_max}")
    print(f"Volumsteg: {info.volume_step}")
    print(f"Kontraktsstørrelse: {info.contract_size}")

# Utdata:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 punkter
# Desimaler: 5
# Punkt: 0.00001
# Volumgrenser: 0.01 - 100.0
# Volumsteg: 0.01
# Kontraktsstørrelse: 100000.0
```

### Eksempel 2: volumvalidering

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

    # Hent symbolinfo
    info = await sugar.get_symbol_info(symbol)

    # Valider volum
    if desired_volume < info.volume_min:
        print(f"Volumet er for lite (min: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"Volumet er for stort (maks: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # Avrund til nærmeste steg
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"Volum justert: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # Nå trygt å handle
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### Eksempel 3: beregn pip-verdi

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

    # Beregn pip-verdi for 1 lot
    # For valuta: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} pip-verdi (1 lot):")
    print(f"  Punkt: {info.point}")
    print(f"  Kontraktsstørrelse: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # For 0.1 lot
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: ${pip_value_mini:.2f} per pip")

# Utdata:
# EURUSD pip-verdi (1 lot):
#   Punkt: 1e-05
#   Kontraktsstørrelse: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 per pip
```

---

## Vanlige feil

**Feil 1: ikke håndtere ValueError**
```python
# FEIL: Symbolet finnes ikke
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**Løsning:** pakk inn i try-except, eller sjekk først
```python
# Sjekk først om det finnes
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**Feil 2: bruke utdaterte priser**
```python
# Prisene i SymbolInfo er et øyeblikksbilde
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid og info.ask er 60 sekunder gamle nå!
```

**Løsning:** oppdater info, eller bruk get_bid()/get_ask()
```python
# For gjeldende pris, bruk de egne metodene
current_bid = await sugar.get_bid("EURUSD")

# Eller oppdater symbolinfo
info = await sugar.get_symbol_info("EURUSD")
```

**Feil 3: forveksle point og pip**
```python
# Point != pip
info = await sugar.get_symbol_info("EURUSD")

# Point = minste prisendring (0.00001)
# Pip = 10 punkter (0.0001)

# Beregn pip fra punkter
spread_pips = info.spread / 10  # Konverter punkter til pip
```

---

## Tips

**Tips 1: formater priser riktig**
```python
info = await sugar.get_symbol_info("EURUSD")

# Bruk digits til formatering
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Pris: {formatted}")  # 1.08432 (5 desimaler)
```

**Tips 2: valider og juster volum**
```python
def adjust_volume(desired, info):
    """Juster volum til symbolbegrensningene."""
    # Begrens til min/maks
    volume = max(info.volume_min, min(desired, info.volume_max))

    # Avrund til steg
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**Tips 3: cache symbolinfo**
```python
# Cache ofte brukte symboler
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Hent symbolinfo med caching."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# Bruk cached info
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 Se også

- [get_all_symbols](get_all_symbols.md) — list alle tilgjengelige symboler
- [is_symbol_available](is_symbol_available.md) — sjekk om symbolet finnes
- [get_symbol_digits](get_symbol_digits.md) — hent bare desimaler
- [get_min_stop_level](get_min_stop_level.md) — hent minste SL/TP-avstand

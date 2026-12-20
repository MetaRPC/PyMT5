# Hent maksimal lot-størrelse (`get_max_lot_size`)

> **Sugar-metode:** Returnerer den maksimalt tilladte positionsstørrelse for et handelssymbol.

**API-information:**

* **Metode:** `sugar.get_max_lot_size(symbol)`
* **Returnerer:** Maksimal volumen i lots (float)
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (f.eks. "EURUSD") |

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `float` | Maksimal volumen i lots (f.eks. 100.0 for de fleste forex-par) |

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Henter brokerens maksimalt tilladte lot-størrelse
- Symbolspecifik begrænsning
- Væsentlig for volumenvalidering
- Del af symbolets handelsparametre

**Vigtige adfærdstræk:**

- Returnerer det broker-definerede maksimum
- Typisk 100.0 lots for forex-majors
- Kan variere efter symboltype
- Overskridelse af denne grænse medfører, at ordren afvises
- Samme som SymbolInfo.volume_max

---

## ⚡ Under motorhjelmen

```
MT5Sugar.get_max_lot_size()
    ↓ kalder
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ kalder
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ MT5-terminal
    ↓ returnerer den maksimale volumen
```

**Kaldekæde:**

1. Sugar kalder Service.get_symbol_double() med egenskaben SYMBOL_VOLUME_MAX
2. Service videresender til Account.symbol_info_double()
3. Account sender en gRPC-anmodning med property-enum
4. Terminalen henter den maksimale volumen for symbolet
5. Returnerer en float-værdi (maksimale lots)

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## Hvornår skal den bruges

**Brug `get_max_lot_size()`, når:**

- Du validerer store positionsstørrelser
- Du bygger positionsstørrelses-validatorer
- Du tjekker handelsgrænser
- Du begrænser beregnede volumener
- Du bygger risikostyringssystemer

**Brug den ikke, når:**

- Du allerede har SymbolInfo (brug info.volume_max)
- Du handler små positioner (usandsynligt, at grænsen rammes)
- Maksimum er hardkodet og kendt
- Du ikke validerer volumener

---

## 🔗 Eksempler

### Eksempel 1: Tjek den maksimale lot-størrelse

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

    print("Maksimale lot-størrelser:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# Output:
# Maksimale lot-størrelser:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### Eksempel 2: Valider volumen før handel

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
    desired_volume = 150.0  # For stor

    # Hent maksimum
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"FEJL: {desired_volume} lots overstiger maksimum på {max_volume}")
        print(f"Reducerer til maksimum: {max_volume}")
        desired_volume = max_volume

    # Nu sikkert at handle
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"Ordre placeret: {ticket} ({desired_volume} lots)")

# Output:
# FEJL: 150.0 lots overstiger maksimum på 100.0
# Reducerer til maksimum: 100.0
# Ordre placeret: 123456789 (100.0 lots)
```

### Eksempel 3: Begræns beregnet volumen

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

    # Beregn positionsstørrelse ud fra risiko
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # Høj risiko
        sl_pips=10  # Tæt SL
    )

    print(f"Beregnet volumen: {calculated_volume} lots")

    # Hent grænser
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # Begræns til intervallet
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"Volumen begrænset til: {final_volume} lots")

    # Handl med en sikker volumen
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"Ordre placeret: {ticket}")

# Output:
# Beregnet volumen: 200.0 lots
# Volumen begrænset til: 100.0 lots
# Ordre placeret: 123456789
```

---

## Almindelige faldgruber

**Faldgrube 1: At antage samme maksimum for alle symboler**
```python
# FEJL: Maksimum varierer efter symbol
max_forex = 100.0  # Hardkodet for forex

# Krypto kan have et andet maksimum
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # Kan mislykkes
```

**Løsning:** Hent altid dynamisk
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**Faldgrube 2: Ikke også at tjekke minimum**
```python
# Tjekker kun maksimum
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# Men minimum kan være 0.01
await sugar.buy_market("EURUSD", volume=volume)  # Mislykkes
```

**Løsning:** Tjek både min og max
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**Faldgrube 3: At overskride med en lille afrundingsfejl**
```python
# Beregningen kan overskride en smule på grund af floating point
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# Streng sammenligning mislykkes
if calculated > max_vol:
    # Runder unødvendigt ned
```

**Løsning:** Rund til volume step først
```python
info = await sugar.get_symbol_info("EURUSD")

# Rund til step
volume = round(calculated / info.volume_step) * info.volume_step

# Begræns derefter
volume = min(volume, info.volume_max)
```

---

## Pro Tips

**Tip 1: Volumenvalidator-hjælper**
```python
async def validate_volume(sugar, symbol, volume):
    """Valider og justér volumen til begrænsningerne."""
    info = await sugar.get_symbol_info(symbol)

    # Rund til step
    volume = round(volume / info.volume_step) * info.volume_step

    # Begræns til intervallet
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# Brug
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"Justeret fra {desired} til {safe_volume}")
```

**Tip 2: Hent alle volumenbegrænsninger**
```python
async def get_volume_constraints(sugar, symbol):
    """Hent alle volumenrelaterede begrænsninger."""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# Brug
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"Volumeninterval: {constraints['range']}")
print(f"Step: {constraints['step']}")
print(f"Mulige værdier: {constraints['step_count']}")

# Output:
# Volumeninterval: 0.01 - 100.0
# Step: 0.01
# Mulige værdier: 9991
```

**Tip 3: Sikker volumenberegner**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """Beregn volumen, så alle begrænsninger overholdes."""
    info = await sugar.get_symbol_info(symbol)

    # Rund til step
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # Begræns til intervallet
    if volume < info.volume_min:
        print(f"Volumen {desired_volume} under minimum {info.volume_min}, bruger minimum")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"Volumen {desired_volume} over maksimum {info.volume_max}, bruger maksimum")
        volume = info.volume_max

    # Endelig validering
    if volume != desired_volume:
        print(f"Justeret volumen: {desired_volume} → {volume}")

    return volume

# Brug
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Output: Volumen 150.0 over maksimum 100.0, bruger maksimum
# Output: Justeret volumen: 150.0 → 100.0
```

---

## 📚 Se også

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Hent komplet symbolinfo (inkluderer volume_max)
- [calculate_position_size](calculate_position_size.md) - Beregn positionsstørrelse med risiko
- [can_open_position](can_open_position.md) - Valider, om en position kan åbnes

# Hämta största lotstorlek (`get_max_lot_size`)

> **Sugar-metod:** Returnerar största tillåtna positionsstorlek för en handelssymbol.

**API-information:**

* **Metod:** `sugar.get_max_lot_size(symbol)`
* **Returnerar:** Största volym i lots (float)
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (t.ex. "EURUSD") |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `float` | Största volym i lots (t.ex. 100.0 för de flesta forex-par) |

---

## 🏛️ Grundläggande

**Vad den gör:**

- Hämtar brokerns största tillåtna lotstorlek
- Symbolspecifik begränsning
- Nödvändig för volymvalidering
- Del av symbolens handelsparametrar

**Viktiga beteenden:**

- Returnerar det maximum som brokern definierat
- Vanligtvis 100.0 lots för forex-majors
- Kan variera efter symboltyp
- Att överskrida denna gräns leder till att ordern avvisas
- Samma som SymbolInfo.volume_max

---

## ⚡ Bakom kulisserna

```
MT5Sugar.get_max_lot_size()
    ↓ anropar
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ anropar
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ MT5-terminalen
    ↓ returnerar största volym
```

**Anropskedja:**

1. Sugar anropar Service.get_symbol_double() med egenskapen SYMBOL_VOLUME_MAX
2. Service vidarebefordrar till Account.symbol_info_double()
3. Account skickar en gRPC-begäran med egenskapens enum
4. Terminalen hämtar största volym för symbolen
5. Returnerar ett float-värde (största antal lots)

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## När du ska använda den

**Använd `get_max_lot_size()` när:**

- Du validerar stora positionsstorlekar
- Du bygger validerare för positionsstorlek
- Du kontrollerar handelsgränser
- Du begränsar beräknade volymer
- Du bygger riskhanteringssystem

**Använd den inte när:**

- Du redan har SymbolInfo (använd info.volume_max)
- Du handlar små positioner (osannolikt att nå gränsen)
- Maximum är hårdkodat och känt
- Du inte validerar volymer

---

## 🔗 Exempel

### Exempel 1: Kontrollera största lotstorlek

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

    print("Största lotstorlekar:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# Output:
# Största lotstorlekar:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### Exempel 2: Validera volym före handel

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
    desired_volume = 150.0  # För stor

    # Hämta maximum
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"FEL: {desired_volume} lots överskrider maximum på {max_volume}")
        print(f"Minskar till maximum: {max_volume}")
        desired_volume = max_volume

    # Nu är det säkert att handla
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"Order lagd: {ticket} ({desired_volume} lots)")

# Output:
# FEL: 150.0 lots överskrider maximum på 100.0
# Minskar till maximum: 100.0
# Order lagd: 123456789 (100.0 lots)
```

### Exempel 3: Begränsa en beräknad volym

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

    # Beräkna positionsstorlek baserat på risk
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # Hög risk
        sl_pips=10  # Snäv SL
    )

    print(f"Beräknad volym: {calculated_volume} lots")

    # Hämta gränser
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # Begränsa till intervallet
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"Volymen begränsad till: {final_volume} lots")

    # Handla med säker volym
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"Order lagd: {ticket}")

# Output:
# Beräknad volym: 200.0 lots
# Volymen begränsad till: 100.0 lots
# Order lagd: 123456789
```

---

## Vanliga fallgropar

**Fallgrop 1: Att anta samma maximum för alla symboler**
```python
# FEL: Maximum varierar efter symbol
max_forex = 100.0  # Hårdkodat för forex

# Krypto kan ha ett annat maximum
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # Kan misslyckas
```

**Lösning:** Hämta alltid dynamiskt
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**Fallgrop 2: Att inte kontrollera minimum också**
```python
# Kontrollerar bara maximum
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# Men minimum kan vara 0.01
await sugar.buy_market("EURUSD", volume=volume)  # Misslyckas
```

**Lösning:** Kontrollera både min och max
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**Fallgrop 3: Att överskrida med ett litet avrundningsfel**
```python
# Beräkningen kan överskrida något på grund av flyttal
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# Strikt jämförelse misslyckas
if calculated > max_vol:
    # Avrundar nedåt i onödan
```

**Lösning:** Avrunda till volymsteget först
```python
info = await sugar.get_symbol_info("EURUSD")

# Avrunda till steget
volume = round(calculated / info.volume_step) * info.volume_step

# Begränsa sedan
volume = min(volume, info.volume_max)
```

---

## Proffstips

**Tips 1: Hjälpfunktion för volymvalidering**
```python
async def validate_volume(sugar, symbol, volume):
    """Validera och justera volymen till begränsningarna."""
    info = await sugar.get_symbol_info(symbol)

    # Avrunda till steget
    volume = round(volume / info.volume_step) * info.volume_step

    # Begränsa till intervallet
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# Användning
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"Justerad från {desired} till {safe_volume}")
```

**Tips 2: Hämta alla volymbegränsningar**
```python
async def get_volume_constraints(sugar, symbol):
    """Hämta alla volymrelaterade begränsningar."""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# Användning
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"Volymintervall: {constraints['range']}")
print(f"Steg: {constraints['step']}")
print(f"Möjliga värden: {constraints['step_count']}")

# Output:
# Volymintervall: 0.01 - 100.0
# Steg: 0.01
# Möjliga värden: 9991
```

**Tips 3: Säker volymberäknare**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """Beräkna en volym som uppfyller alla begränsningar."""
    info = await sugar.get_symbol_info(symbol)

    # Avrunda till steget
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # Begränsa till intervallet
    if volume < info.volume_min:
        print(f"Volymen {desired_volume} under minimum {info.volume_min}, använder minimum")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"Volymen {desired_volume} över maximum {info.volume_max}, använder maximum")
        volume = info.volume_max

    # Slutlig validering
    if volume != desired_volume:
        print(f"Justerad volym: {desired_volume} → {volume}")

    return volume

# Användning
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Output: Volymen 150.0 över maximum 100.0, använder maximum
# Output: Justerad volym: 150.0 → 100.0
```

---

## 📚 Se även

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Hämta fullständig symbolinformation (inkluderar volume_max)
- [calculate_position_size](calculate_position_size.md) - Beräkna positionsstorlek med risk
- [can_open_position](can_open_position.md) - Validera om en position kan öppnas

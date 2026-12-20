# Symboolinformatie ophalen (`get_symbol_info`)

> **Sugar-methode:** retourneert de volledige handelsparameters voor een symbool.

**API-informatie:**

* **Methode:** `sugar.get_symbol_info(symbol)`
* **Retourneert:** `SymbolInfo`-dataclass met handelsparameters
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 Invoerparameters

| Parameter | Type | Vereist | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbool (bijv. "EURUSD") |

---

## Retourwaarde

`SymbolInfo`-dataclass met de volgende velden:

| Veld | Type | Beschrijving |
|-------|------|-------------|
| `name` | `str` | Symboolnaam |
| `bid` | `float` | Huidige BID-prijs |
| `ask` | `float` | Huidige ASK-prijs |
| `spread` | `int` | Huidige spread in points |
| `digits` | `int` | Aantal decimalen in de prijs |
| `point` | `float` | Minimale prijsverandering (0.00001 voor EURUSD) |
| `volume_min` | `float` | Minimumvolume in lots |
| `volume_max` | `float` | Maximumvolume in lots |
| `volume_step` | `float` | Volumestap (bijv. 0.01) |
| `contract_size` | `float` | Contractgrootte (100.000 voor standaard forex) |

**Veroorzaakt:**

- `ValueError` als het symbool niet wordt gevonden

---

## 🏛️ Essentiële begrippen

**Wat het doet:**

- Haalt de volledige symboolparameters op in één aanroep
- Retourneert een gestructureerd SymbolInfo-object
- Efficiënter dan meerdere afzonderlijke aanroepen
- Bevat de huidige prijzen en handelsbeperkingen

**Belangrijkste gedrag:**

- Veroorzaakt ValueError als het symbool niet bestaat
- Retourneert de huidige prijzen (bid/ask)
- Bevat volumebeperkingen voor validatie
- Contractgrootte voor marge-/pipberekeningen

---

## ⚡ Onder de motorkap

```
MT5Sugar.get_symbol_info()
    ↓ roept aan
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ roept aan
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5-terminal
    ↓ extraheert 10 belangrijke velden naar SymbolInfo
```

**Aanroepketen:**

1. Sugar roept Service.get_symbol_params_many() aan met het symboolfilter
2. Service stuurt door naar Account.symbol_params_many()
3. Account verstuurt een gRPC-verzoek naar de terminal
4. Sugar extraheert 10 belangrijke velden uit SymbolParams
5. Retourneert de SymbolInfo-dataclass

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- SymbolInfo-dataclass: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Wanneer te gebruiken

**Gebruik `get_symbol_info()` wanneer:**

- Je meerdere symboolparameters nodig hebt
- Je het volume valideert vóór het handelen
- Je pipwaarden berekent
- Je prijzen opmaakt met het juiste aantal decimalen
- Je handelsbeperkingen controleert

**Gebruik het niet wanneer:**

- Je alleen de huidige prijs nodig hebt (gebruik `get_bid()`/`get_ask()`)
- Je alleen één parameter nodig hebt (gebruik specifieke methodes)
- Je alle symbolen nodig hebt (gebruik `get_all_symbols()`)

---

## 🔗 Voorbeelden

### Voorbeeld 1: basis-symboolinformatie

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

    # Haal de EURUSD-informatie op
    info = await sugar.get_symbol_info("EURUSD")

    print(f"Symbool: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"Digits: {info.digits}")
    print(f"Point: {info.point}")
    print(f"Volumelimieten: {info.volume_min} - {info.volume_max}")
    print(f"Volumestap: {info.volume_step}")
    print(f"Contractgrootte: {info.contract_size}")

# Uitvoer:
# Symbool: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# Digits: 5
# Point: 0.00001
# Volumelimieten: 0.01 - 100.0
# Volumestap: 0.01
# Contractgrootte: 100000.0
```

### Voorbeeld 2: volumevalidatie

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

    # Haal de symboolinfo op
    info = await sugar.get_symbol_info(symbol)

    # Valideer het volume
    if desired_volume < info.volume_min:
        print(f"Volume te klein (min: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"Volume te groot (max: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # Rond af naar de dichtstbijzijnde stap
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"Volume aangepast: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # Nu veilig om te verhandelen
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### Voorbeeld 3: pipwaarde berekenen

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

    # Bereken de pipwaarde voor 1 lot
    # Voor forex: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} pipwaarde (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  Contractgrootte: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # Voor 0.1 lot
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: ${pip_value_mini:.2f} per pip")

# Uitvoer:
# EURUSD pipwaarde (1 lot):
#   Point: 1e-05
#   Contractgrootte: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 per pip
```

---

## Veelgemaakte fouten

**Fout 1: ValueError niet afhandelen**
```python
# FOUT: symbool bestaat niet
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**Oplossing:** omring met try-except of controleer eerst
```python
# Controleer eerst of het bestaat
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**Fout 2: verouderde prijzen gebruiken**
```python
# De prijzen in SymbolInfo zijn een momentopname
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid en info.ask zijn nu 60 seconden oud!
```

**Oplossing:** ververs de info of gebruik get_bid()/get_ask()
```python
# Gebruik voor de huidige prijs speciale methodes
current_bid = await sugar.get_bid("EURUSD")

# Of ververs de symboolinfo
info = await sugar.get_symbol_info("EURUSD")
```

**Fout 3: point en pip verwarren**
```python
# Point != Pip
info = await sugar.get_symbol_info("EURUSD")

# Point = minimale prijsverandering (0.00001)
# Pip = 10 points (0.0001)

# Bereken pips uit points
spread_pips = info.spread / 10  # Converteer points naar pips
```

---

## Pro-tips

**Tip 1: prijzen correct opmaken**
```python
info = await sugar.get_symbol_info("EURUSD")

# Gebruik digits voor de opmaak
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Prijs: {formatted}")  # 1.08432 (5 decimalen)
```

**Tip 2: volume valideren en aanpassen**
```python
def adjust_volume(desired, info):
    """Pas het volume aan de symboolbeperkingen aan."""
    # Begrens tot min/max
    volume = max(info.volume_min, min(desired, info.volume_max))

    # Rond af naar de stap
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**Tip 3: symboolinfo cachen**
```python
# Cache veelgebruikte symbolen
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Haal symboolinfo op met caching."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# Gebruik de gecachete info
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 Zie ook

- [get_all_symbols](get_all_symbols.md) - Alle beschikbare symbolen weergeven
- [is_symbol_available](is_symbol_available.md) - Controleren of een symbool bestaat
- [get_symbol_digits](get_symbol_digits.md) - Alleen het aantal decimalen ophalen
- [get_min_stop_level](get_min_stop_level.md) - Minimale SL/TP-afstand ophalen

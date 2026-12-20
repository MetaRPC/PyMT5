# Maximale lotgrootte ophalen (`get_max_lot_size`)

> **Sugar-methode:** retourneert de maximaal toegestane positiegrootte voor een handelssymbool.

**API-informatie:**

* **Methode:** `sugar.get_max_lot_size(symbol)`
* **Retourneert:** maximumvolume in lots (float)
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 Invoerparameters

| Parameter | Type | Vereist | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbool (bijv. "EURUSD") |

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `float` | Maximumvolume in lots (bijv. 100.0 voor de meeste forexparen) |

---

## 🏛️ Essentiële begrippen

**Wat het doet:**

- Haalt de maximaal toegestane lotgrootte van de broker op
- Symboolspecifieke beperking
- Essentieel voor volumevalidatie
- Onderdeel van de handelsparameters van het symbool

**Belangrijkste gedrag:**

- Retourneert het door de broker gedefinieerde maximum
- Doorgaans 100.0 lots voor forex-majors
- Kan per symbooltype verschillen
- Overschrijding van deze limiet leidt tot afwijzing van de order
- Hetzelfde als SymbolInfo.volume_max

---

## ⚡ Onder de motorkap

```
MT5Sugar.get_max_lot_size()
    ↓ roept aan
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ roept aan
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ MT5-terminal
    ↓ retourneert het maximumvolume
```

**Aanroepketen:**

1. Sugar roept Service.get_symbol_double() aan met de eigenschap SYMBOL_VOLUME_MAX
2. Service stuurt door naar Account.symbol_info_double()
3. Account verstuurt een gRPC-verzoek met de eigenschap-enum
4. De terminal haalt het maximumvolume voor het symbool op
5. Retourneert een float-waarde (maximum lots)

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## Wanneer te gebruiken

**Gebruik `get_max_lot_size()` wanneer:**

- Je grote positiegroottes valideert
- Je positiegrootte-validators bouwt
- Je handelslimieten controleert
- Je berekende volumes begrenst
- Je risicobeheersystemen bouwt

**Gebruik het niet wanneer:**

- Je al SymbolInfo hebt (gebruik info.volume_max)
- Je kleine posities verhandelt (zult de limiet waarschijnlijk niet raken)
- Het maximum is hardgecodeerd en bekend
- Je geen volumes valideert

---

## 🔗 Voorbeelden

### Voorbeeld 1: de maximale lotgrootte controleren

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

    print("Maximale lotgroottes:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# Uitvoer:
# Maximale lotgroottes:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### Voorbeeld 2: volume valideren vóór het handelen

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
    desired_volume = 150.0  # Te groot

    # Haal het maximum op
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"FOUT: {desired_volume} lots overschrijdt het maximum van {max_volume}")
        print(f"Verlagen naar het maximum: {max_volume}")
        desired_volume = max_volume

    # Nu veilig om te verhandelen
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"Order geplaatst: {ticket} ({desired_volume} lots)")

# Uitvoer:
# FOUT: 150.0 lots overschrijdt het maximum van 100.0
# Verlagen naar het maximum: 100.0
# Order geplaatst: 123456789 (100.0 lots)
```

### Voorbeeld 3: het berekende volume begrenzen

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

    # Bereken de positiegrootte op basis van risico
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # Hoog risico
        sl_pips=10  # Krappe SL
    )

    print(f"Berekend volume: {calculated_volume} lots")

    # Haal de limieten op
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # Begrens tot het bereik
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"Volume begrensd tot: {final_volume} lots")

    # Verhandel met een veilig volume
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"Order geplaatst: {ticket}")

# Uitvoer:
# Berekend volume: 200.0 lots
# Volume begrensd tot: 100.0 lots
# Order geplaatst: 123456789
```

---

## Veelgemaakte fouten

**Fout 1: aannemen dat het maximum voor alle symbolen gelijk is**
```python
# FOUT: het maximum verschilt per symbool
max_forex = 100.0  # Hardgecodeerd voor forex

# Crypto kan een ander maximum hebben
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # Kan mislukken
```

**Oplossing:** haal het altijd dynamisch op
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**Fout 2: het minimum niet ook controleren**
```python
# Alleen het maximum controleren
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# Maar het minimum kan 0.01 zijn
await sugar.buy_market("EURUSD", volume=volume)  # Mislukt
```

**Oplossing:** controleer zowel min als max
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**Fout 3: overschrijding door een kleine afrondingsfout**
```python
# De berekening kan door floating point net iets overschrijden
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# Strikte vergelijking mislukt
if calculated > max_vol:
    # Rondt onnodig naar beneden af
```

**Oplossing:** rond eerst af naar de volume-step
```python
info = await sugar.get_symbol_info("EURUSD")

# Rond af naar de stap
volume = round(calculated / info.volume_step) * info.volume_step

# Begrens daarna
volume = min(volume, info.volume_max)
```

---

## Pro-tips

**Tip 1: hulpfunctie voor volumevalidatie**
```python
async def validate_volume(sugar, symbol, volume):
    """Valideer en pas het volume aan de beperkingen aan."""
    info = await sugar.get_symbol_info(symbol)

    # Rond af naar de stap
    volume = round(volume / info.volume_step) * info.volume_step

    # Begrens tot het bereik
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# Gebruik
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"Aangepast van {desired} naar {safe_volume}")
```

**Tip 2: alle volumebeperkingen ophalen**
```python
async def get_volume_constraints(sugar, symbol):
    """Haal alle volumegerelateerde beperkingen op."""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# Gebruik
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"Volumebereik: {constraints['range']}")
print(f"Stap: {constraints['step']}")
print(f"Mogelijke waarden: {constraints['step_count']}")

# Uitvoer:
# Volumebereik: 0.01 - 100.0
# Stap: 0.01
# Mogelijke waarden: 9991
```

**Tip 3: veilige volume-calculator**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """Bereken het volume met inachtneming van alle beperkingen."""
    info = await sugar.get_symbol_info(symbol)

    # Rond af naar de stap
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # Begrens tot het bereik
    if volume < info.volume_min:
        print(f"Volume {desired_volume} onder het minimum {info.volume_min}, minimum wordt gebruikt")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"Volume {desired_volume} boven het maximum {info.volume_max}, maximum wordt gebruikt")
        volume = info.volume_max

    # Eindvalidatie
    if volume != desired_volume:
        print(f"Aangepast volume: {desired_volume} → {volume}")

    return volume

# Gebruik
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Uitvoer: Volume 150.0 boven het maximum 100.0, maximum wordt gebruikt
# Uitvoer: Aangepast volume: 150.0 → 100.0
```

---

## 📚 Zie ook

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Volledige symboolinfo ophalen (inclusief volume_max)
- [calculate_position_size](calculate_position_size.md) - Positiegrootte berekenen met risico
- [can_open_position](can_open_position.md) - Valideren of een positie kan worden geopend

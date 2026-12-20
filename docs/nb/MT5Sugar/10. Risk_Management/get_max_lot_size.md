# Hent største lot-størrelse (`get_max_lot_size`)

> **Sugar-metode:** returnerer største tillatte posisjonsstørrelse for handelssymbolet.

**API-informasjon:**

* **Metode:** `sugar.get_max_lot_size(symbol)`
* **Returverdi:** største volum i lot (float)
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (f.eks. "EURUSD") |

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `float` | Største volum i lot (f.eks. 100.0 for de fleste valutapar) |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Henter brokerens største tillatte lot-størrelse
- Begrensning som er spesifikk for symbolet
- Nødvendig for volumvalidering
- Del av symbolets handelsparametere

**Viktig oppførsel:**

- Returnerer maksimum satt av broker
- Vanligvis 100.0 lot for store valutapar
- Kan variere etter symboltype
- Å overskride denne grensen fører til at ordren avvises
- Samme som SymbolInfo.volume_max

---

## ⚡ Under panseret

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

**Kallkjede:**

1. Sugar kaller Service.get_symbol_double() med egenskapen SYMBOL_VOLUME_MAX
2. Service sender videre til Account.symbol_info_double()
3. Account sender en gRPC-forespørsel med egenskaps-enum
4. Terminalen henter største volum for symbolet
5. Returnerer float-verdi (største lot)

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## Når du bruker den

**Bruk `get_max_lot_size()` når:**

- du validerer store posisjonsstørrelser
- du bygger validatorer for posisjonsstørrelse
- du sjekker handelsgrenser
- du begrenser beregnede volum
- du bygger systemer for risikostyring

**Ikke bruk den når:**

- du allerede har SymbolInfo (bruk info.volume_max)
- du handler små posisjoner (lite sannsynlig å treffe grensen)
- maksimum er hardkodet og kjent
- du ikke validerer volum

---

## 🔗 Eksempler

### Eksempel 1: sjekk største lot-størrelse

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

    print("Største lot-størrelser:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lot")

# Utdata:
# Største lot-størrelser:
#   EURUSD: 100.0 lot
#   XAUUSD: 50.0 lot
#   BTCUSD: 10.0 lot
```

### Eksempel 2: valider volum før handel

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
    desired_volume = 150.0  # For stort

    # Hent maksimum
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"FEIL: {desired_volume} lot overstiger maksimum på {max_volume}")
        print(f"Reduserer til maksimum: {max_volume}")
        desired_volume = max_volume

    # Nå trygt å handle
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"Ordre lagt inn: {ticket} ({desired_volume} lot)")

# Utdata:
# FEIL: 150.0 lot overstiger maksimum på 100.0
# Reduserer til maksimum: 100.0
# Ordre lagt inn: 123456789 (100.0 lot)
```

### Eksempel 3: begrens beregnet volum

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

    # Beregn posisjonsstørrelse ut fra risiko
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # Høy risiko
        sl_pips=10  # Tett SL
    )

    print(f"Beregnet volum: {calculated_volume} lot")

    # Hent grenser
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # Begrens til intervallet
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"Volum begrenset til: {final_volume} lot")

    # Handle med trygt volum
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"Ordre lagt inn: {ticket}")

# Utdata:
# Beregnet volum: 200.0 lot
# Volum begrenset til: 100.0 lot
# Ordre lagt inn: 123456789
```

---

## Vanlige feil

**Feil 1: anta samme maksimum for alle symboler**
```python
# FEIL: Maksimum varierer etter symbol
max_forex = 100.0  # Hardkodet for valuta

# Krypto kan ha et annet maksimum
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # Kan feile
```

**Løsning:** hent alltid dynamisk
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**Feil 2: ikke sjekke minimum også**
```python
# Sjekker bare maksimum
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# Men minimum kan være 0.01
await sugar.buy_market("EURUSD", volume=volume)  # Feiler
```

**Løsning:** sjekk både min og maks
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**Feil 3: overskride med liten avrundingsfeil**
```python
# Beregningen kan overskride litt på grunn av flyttall
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# Streng sammenligning feiler
if calculated > max_vol:
    # Avrunder ned unødvendig
```

**Løsning:** avrund først til volumsteg
```python
info = await sugar.get_symbol_info("EURUSD")

# Avrund til steg
volume = round(calculated / info.volume_step) * info.volume_step

# Deretter begrens
volume = min(volume, info.volume_max)
```

---

## Tips

**Tips 1: hjelpefunksjon for volumvalidering**
```python
async def validate_volume(sugar, symbol, volume):
    """Valider og juster volum til begrensningene."""
    info = await sugar.get_symbol_info(symbol)

    # Avrund til steg
    volume = round(volume / info.volume_step) * info.volume_step

    # Begrens til intervallet
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# Bruk
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"Justert fra {desired} til {safe_volume}")
```

**Tips 2: hent alle volumbegrensninger**
```python
async def get_volume_constraints(sugar, symbol):
    """Hent alle volumrelaterte begrensninger."""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# Bruk
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"Volumintervall: {constraints['range']}")
print(f"Steg: {constraints['step']}")
print(f"Mulige verdier: {constraints['step_count']}")

# Utdata:
# Volumintervall: 0.01 - 100.0
# Steg: 0.01
# Mulige verdier: 9991
```

**Tips 3: trygg volumberegning**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """Beregn volum som oppfyller alle begrensninger."""
    info = await sugar.get_symbol_info(symbol)

    # Avrund til steg
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # Begrens til intervallet
    if volume < info.volume_min:
        print(f"Volum {desired_volume} under minimum {info.volume_min}, bruker minimum")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"Volum {desired_volume} over maksimum {info.volume_max}, bruker maksimum")
        volume = info.volume_max

    # Endelig validering
    if volume != desired_volume:
        print(f"Justert volum: {desired_volume} → {volume}")

    return volume

# Bruk
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Utdata: Volum 150.0 over maksimum 100.0, bruker maksimum
# Utdata: Justert volum: 150.0 → 100.0
```

---

## 📚 Se også

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) — hent fullstendig symbolinfo (inkluderer volume_max)
- [calculate_position_size](calculate_position_size.md) — beregn posisjonsstørrelse med risiko
- [can_open_position](can_open_position.md) — valider om posisjonen kan åpnes

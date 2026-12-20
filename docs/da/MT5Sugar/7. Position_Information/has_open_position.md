# Tjek om der findes positioner (`has_open_position`)

> **Sugar-metode:** Hurtigt tjek af, om der er åbne positioner (kan valgfrit filtreres efter symbol).

**API-information:**

* **Metode:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **Returnerer:** `True` hvis der findes positioner, ellers `False`
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Filtrér efter symbol (None = tjek ethvert symbol) |

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `bool` | `True` hvis der findes positioner (som matcher filteret), ellers `False` |

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Tjekker, om der findes nogen åbne positioner
- Kan valgfrit filtrere efter symbol
- Returnerer en boolean (True/False)
- Effektivt tjek uden at hente fulde detaljer

**Nøgleadfærd:**

- Uden symbol: tjekker for ENHVER åben position
- Med symbol: tjekker kun positioner for det pågældende symbol
- Symbolmatchning skelner mellem store og små bogstaver
- Returnerer False, hvis der ikke er positioner

---

## ⚡ Under motorhjelmen

```
MT5Sugar.has_open_position()
    ↓ kalder
MT5Service.get_opened_orders(sort_mode=0)
    ↓ tjekker len(position_infos) > 0
    ↓ eller any(pos.symbol == symbol)
    ↓ returnerer boolean
```

**Kaldkæde:**

1. Sugar kalder Service.get_opened_orders()
2. Hvis intet symbol: tjekker, om længden af position_infos > 0
3. Hvis symbol angivet: tjekker, om en position matcher symbolet
4. Returnerer True, hvis fundet, ellers False

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## Hvornår skal den bruges

**Brug `has_open_position()`, når:**

- Du vil lave et hurtigt eksistenstjek før operationer
- Du validerer, at der ikke er positioner før en handling
- Betinget logik baseret på positioner
- Pre-flight-tjek

**Brug den ikke, når:**

- Du har brug for positionsantallet (brug `count_open_positions()`)
- Du har brug for positionsdetaljer (brug `get_open_positions()`)
- Du har brug for en bestemt position (brug `get_position_by_ticket()`)

---

## 🔗 Eksempler

### Eksempel 1: Tjek før åbning

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Åbn kun, hvis der ikke er positioner
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Åbnede position #{ticket}")
    else:
        print("Har allerede åbne positioner, springer over")
```

### Eksempel 2: Symbolspecifikt tjek

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Tjek et bestemt symbol
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"EURUSD-positioner: {'Ja' if has_eurusd else 'Nej'}")
    print(f"GBPUSD-positioner: {'Ja' if has_gbpusd else 'Nej'}")

    # Åbn kun, hvis der ikke er EURUSD
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### Eksempel 3: Vent indtil alt er lukket

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Luk alle positioner
    await sugar.close_all_positions()

    print("Venter på, at alle positioner lukkes...")

    # Vent, indtil der ikke er flere positioner
    while await sugar.has_open_position():
        print("Har stadig åbne positioner...")
        await asyncio.sleep(2)

    print("Alle positioner lukket")
```

---

## Almindelige faldgruber

**Faldgrube 1: Symbol skelner mellem store og små bogstaver**
```python
# FEJL: Store/små bogstaver i symbolet betyder noget
has_pos = await sugar.has_open_position("eurusd")
# Returnerer False, hvis positionerne er "EURUSD"
```

**Løsning:** Brug symboler med store bogstaver
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**Faldgrube 2: At forveksle med count**
```python
# has_open_position returnerer bool, ikke et antal
if await sugar.has_open_position():
    # Ved ikke HVOR MANGE positioner
    pass
```

**Løsning:** Brug count, hvis du har brug for antallet
```python
count = await sugar.count_open_positions()
print(f"Har {count} positioner")
```

**Faldgrube 3: Ikke at bruge await (async-metode)**
```python
# FEJL: Glemmer await
if sugar.has_open_position():  # Mangler await
    pass
```

**Løsning:** Brug altid await på async-metoder
```python
if await sugar.has_open_position():
    pass
```

---

## Pro-tips

**Tip 1: Hurtigt pre-check-mønster**
```python
# Almindeligt mønster: tjek før handling
if await sugar.has_open_position("EURUSD"):
    print("Handler allerede EURUSD")
else:
    # Sikkert at åbne en ny position
    await sugar.buy_market("EURUSD", volume=0.1)
```

**Tip 2: Tjek af flere symboler**
```python
# Tjek flere symboler effektivt
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: handler")
    else:
        print(f"{symbol}: flad")
```

**Tip 3: Brug som assertion**
```python
# Sikr, at der ikke er positioner før en test
assert not await sugar.has_open_position(), "Skal starte uden positioner"

# Kør testlogik
ticket = await sugar.buy_market(volume=0.01)

# Verificér, at positionen blev åbnet
assert await sugar.has_open_position(), "Position bør være åben"
```

---

## 📚 Se også

- [count_open_positions](count_open_positions.md) - Hent positionsantal
- [get_open_positions](get_open_positions.md) - Hent alle positioner
- [get_positions_by_symbol](get_positions_by_symbol.md) - Hent positioner for et symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Luk alle

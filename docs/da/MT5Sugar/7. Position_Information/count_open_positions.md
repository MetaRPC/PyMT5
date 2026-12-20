# Tæl åbne positioner (`count_open_positions`)

> **Sugar-metode:** Returnerer antallet af åbne positioner (kan valgfrit filtreres efter symbol).

**API-information:**

* **Metode:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **Returnerer:** Antal positioner som heltal
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Filtrér efter symbol (None = tæl alle) |

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `int` | Antal åbne positioner (0 hvis ingen) |

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Tæller åbne positioner
- Kan valgfrit filtrere efter symbol
- Returnerer et heltalsantal
- Returnerer 0 hvis der ikke er nogen positioner

**Nøgleadfærd:**

- Uden symbol: tæller ALLE positioner
- Med symbol: tæller kun det pågældende symbol
- Symbolmatchning skelner mellem store og små bogstaver
- Returnerer altid et heltal (aldrig None)

---

## ⚡ Under motorhjelmen

```
MT5Sugar.count_open_positions()
    ↓ kalder
MT5Service.get_opened_orders(sort_mode=0)
    ↓ tæller len(position_infos)
    ↓ eller sum(1 for pos if pos.symbol == symbol)
    ↓ returnerer antal
```

**Kaldkæde:**

1. Sugar kalder Service.get_opened_orders()
2. Hvis intet symbol: returnerer len(position_infos)
3. Hvis symbol angivet: tæller matchende positioner
4. Returnerer heltalsantal

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## Hvornår skal den bruges

**Brug `count_open_positions()`, når:**

- Du har brug for antallet af positioner
- Du begrænser det maksimale antal positioner
- Du overvåger positionsantallet
- Statistik og rapportering

**Brug den ikke, når:**

- Du kun tjekker for eksistens (brug `has_open_position()`)
- Du har brug for positionsdetaljer (brug `get_open_positions()`)
- Du har brug for en bestemt position (brug `get_position_by_ticket()`)

---

## 🔗 Eksempler

### Eksempel 1: Grundlæggende positionsoptælling

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Tæl alle positioner
    total = await sugar.count_open_positions()
    print(f"Åbne positioner i alt: {total}")

    # Tæl efter symbol
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### Eksempel 2: Begræns det maksimale antal positioner

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # Tjek før åbning
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Åbnede position #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"Maksimalt antal positioner nået ({max_positions})")
```

### Eksempel 3: Symbolspecifikke grænser

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # Tæl EURUSD-positioner
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Åbnede {symbol}-position ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"Maks. antal {symbol}-positioner nået")
```

---

## Almindelige faldgruber

**Faldgrube 1: Symbol skelner mellem store og små bogstaver**
```python
# FEJL: Store/små bogstaver i symbolet betyder noget
count = await sugar.count_open_positions("eurusd")
# Returnerer 0, hvis positionerne er "EURUSD"
```

**Løsning:** Brug symboler med store bogstaver
```python
count = await sugar.count_open_positions("EURUSD")
```

**Faldgrube 2: At forvente None i stedet for 0**
```python
# count_open_positions returnerer 0, ikke None
count = await sugar.count_open_positions()

if count:  # Dette virker (0 er falsy)
    print("Har positioner")
```

**Løsning:** Sammenlign eksplicit eller brug truthiness
```python
# Begge virker
if count > 0:
    print("Har positioner")

if count:
    print("Har positioner")
```

**Faldgrube 3: Ikke at cache antallet**
```python
# Ineffektivt: tæller gentagne gange i en løkke
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # Henter alle positioner i hver iteration
        pass
```

**Løsning:** Cache antallet, hvis du tjekker flere gange
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # Brug den cachede værdi
        pass
```

---

## Pro-tips

**Tip 1: Tjek af positionskapacitet**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """Find ud af, hvor mange flere positioner der kan åbnes."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# Brug
remaining = await get_remaining_capacity(sugar)
print(f"Kan åbne {remaining} flere positioner")
```

**Tip 2: Analyse af symbolfordeling**
```python
# Analysér positionsfordeling på tværs af symboler
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} positioner")
```

**Tip 3: Vent, indtil antallet når målet**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """Vent, indtil positionsantallet når det forventede."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"Nåede {current} positioner")
            break

        print(f"Venter... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 Se også

- [has_open_position](has_open_position.md) - Tjek om der findes positioner
- [get_open_positions](get_open_positions.md) - Hent alle positioner
- [get_positions_by_symbol](get_positions_by_symbol.md) - Hent positioner for et symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Luk alle

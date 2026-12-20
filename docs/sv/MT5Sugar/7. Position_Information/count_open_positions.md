# Räkna öppna positioner (`count_open_positions`)

> **Sugar-metod:** Returnerar antalet öppna positioner (valfritt filtrerat efter symbol).

**API-information:**

* **Metod:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **Returnerar:** Antal positioner som heltal
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Krävs | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Filtrera efter symbol (None = räkna alla) |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `int` | Antal öppna positioner (0 om inga) |

---

## 🏛️ Grunderna

**Vad den gör:**

- Räknar öppna positioner
- Filtrerar valfritt efter symbol
- Returnerar ett heltal
- Returnerar 0 om inga positioner finns

**Viktiga beteenden:**

- Ingen symbol: räknar ALLA positioner
- Med symbol: räknar endast den symbolen
- Skiftlägeskänslig symbolmatchning
- Returnerar alltid ett heltal (aldrig None)

---

## ⚡ Under huven

```
MT5Sugar.count_open_positions()
    ↓ anropar
MT5Service.get_opened_orders(sort_mode=0)
    ↓ räknar len(position_infos)
    ↓ eller sum(1 for pos if pos.symbol == symbol)
    ↓ returnerar antalet
```

**Anropskedja:**

1. Sugar anropar Service.get_opened_orders()
2. Om ingen symbol: returnerar len(position_infos)
3. Om en symbol anges: räknar matchande positioner
4. Returnerar heltalsantalet

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## När du ska använda den

**Använd `count_open_positions()` när:**

- Du behöver antalet positioner
- Du begränsar det maximala antalet positioner
- Du övervakar positionsantalet
- Statistik och rapportering

**Använd den inte när:**

- Du bara kontrollerar förekomst (använd `has_open_position()`)
- Du behöver positionsdetaljer (använd `get_open_positions()`)
- Du behöver en specifik position (använd `get_position_by_ticket()`)

---

## 🔗 Exempel

### Exempel 1: Grundläggande positionsräkning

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

    # Räkna alla positioner
    total = await sugar.count_open_positions()
    print(f"Totalt antal öppna positioner: {total}")

    # Räkna efter symbol
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### Exempel 2: Begränsa det maximala antalet positioner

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

    # Kontrollera innan du öppnar
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Öppnade position #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"Maximalt antal positioner uppnått ({max_positions})")
```

### Exempel 3: Gränser per symbol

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

    # Räkna EURUSD-positioner
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Öppnade {symbol}-position ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"Max antal {symbol}-positioner uppnått")
```

---

## Vanliga fallgropar

**Fallgrop 1: Skiftlägeskänslig symbol**
```python
# FEL: Symbolens skiftläge spelar roll
count = await sugar.count_open_positions("eurusd")
# Returnerar 0 om positionerna är "EURUSD"
```

**Lösning:** Använd symboler med versaler
```python
count = await sugar.count_open_positions("EURUSD")
```

**Fallgrop 2: Förvänta sig None i stället för 0**
```python
# count_open_positions returnerar 0, inte None
count = await sugar.count_open_positions()

if count:  # Detta fungerar (0 är falskt)
    print("Har positioner")
```

**Lösning:** Jämför uttryckligen eller använd sanningsvärde
```python
# Båda fungerar
if count > 0:
    print("Har positioner")

if count:
    print("Har positioner")
```

**Fallgrop 3: Att inte cacha antalet**
```python
# Ineffektivt: räknar upprepade gånger i en loop
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # Hämtar alla positioner vid varje iteration
        pass
```

**Lösning:** Cacha antalet om du kontrollerar flera gånger
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # Använd det cachade värdet
        pass
```

---

## Proffstips

**Tips 1: Kontroll av positionskapacitet**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """Hämta hur många fler positioner som kan öppnas."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# Användning
remaining = await get_remaining_capacity(sugar)
print(f"Kan öppna {remaining} fler positioner")
```

**Tips 2: Analys av symbolfördelning**
```python
# Analysera positionsfördelningen över symboler
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} positioner")
```

**Tips 3: Vänta tills antalet når ett mål**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """Vänta tills positionsantalet når det förväntade."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"Nådde {current} positioner")
            break

        print(f"Väntar... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 Se även

- [has_open_position](has_open_position.md) - Kontrollera om positioner finns
- [get_open_positions](get_open_positions.md) - Hämta alla positioner
- [get_positions_by_symbol](get_positions_by_symbol.md) - Hämta positioner för en symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Stäng alla

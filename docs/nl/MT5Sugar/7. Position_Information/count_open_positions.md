# Open posities tellen (`count_open_positions`)

> **Sugar-methode:** retourneert het aantal open posities (optioneel gefilterd op symbool).

**API-informatie:**

* **Methode:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **Retourneert:** aantal posities als integer
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Invoerparameters

| Parameter | Type | Vereist | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nee | `None` | Filter op symbool (None = alles tellen) |

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `int` | Aantal open posities (0 als er geen zijn) |

---

## 🏛️ Essentiële begrippen

**Wat het doet:**

- Telt open posities
- Filtert optioneel op symbool
- Retourneert een geheeltallig aantal
- Retourneert 0 als er geen posities zijn

**Belangrijkste gedrag:**

- Geen symbool: telt ALLE posities
- Met symbool: telt alleen dat symbool
- Hoofdlettergevoelige symboolvergelijking
- Retourneert altijd een integer (nooit None)

---

## ⚡ Onder de motorkap

```
MT5Sugar.count_open_positions()
    ↓ roept aan
MT5Service.get_opened_orders(sort_mode=0)
    ↓ telt len(position_infos)
    ↓ of sum(1 for pos if pos.symbol == symbol)
    ↓ retourneert het aantal
```

**Aanroepketen:**

1. Sugar roept Service.get_opened_orders() aan
2. Zonder symbool: retourneert len(position_infos)
3. Met opgegeven symbool: telt de overeenkomende posities
4. Retourneert een geheeltallig aantal

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## Wanneer te gebruiken

**Gebruik `count_open_positions()` wanneer:**

- Je het aantal posities nodig hebt
- Je het maximale aantal posities beperkt
- Je het aantal posities bewaakt
- Voor statistieken en rapportage

**Gebruik het niet wanneer:**

- Je alleen het bestaan controleert (gebruik `has_open_position()`)
- Je positiedetails nodig hebt (gebruik `get_open_positions()`)
- Je een specifieke positie nodig hebt (gebruik `get_position_by_ticket()`)

---

## 🔗 Voorbeelden

### Voorbeeld 1: posities eenvoudig tellen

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

    # Tel alle posities
    total = await sugar.count_open_positions()
    print(f"Totaal aantal open posities: {total}")

    # Tel per symbool
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### Voorbeeld 2: het maximale aantal posities beperken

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

    # Controleer vóór het openen
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Positie geopend #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"Maximum aantal posities bereikt ({max_positions})")
```

### Voorbeeld 3: limieten per symbool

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

    # Tel de EURUSD-posities
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"{symbol}-positie geopend ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"Maximum aantal {symbol}-posities bereikt")
```

---

## Veelgemaakte fouten

**Fout 1: hoofdlettergevoelig symbool**
```python
# FOUT: hoofdlettergebruik van het symbool is belangrijk
count = await sugar.count_open_positions("eurusd")
# Retourneert 0 als de posities "EURUSD" zijn
```

**Oplossing:** gebruik symbolen in hoofdletters
```python
count = await sugar.count_open_positions("EURUSD")
```

**Fout 2: None verwachten in plaats van 0**
```python
# count_open_positions retourneert 0, niet None
count = await sugar.count_open_positions()

if count:  # Dit werkt (0 is falsy)
    print("Posities aanwezig")
```

**Oplossing:** vergelijk expliciet of gebruik truthiness
```python
# Beide werken
if count > 0:
    print("Posities aanwezig")

if count:
    print("Posities aanwezig")
```

**Fout 3: het aantal niet cachen**
```python
# Inefficiënt: herhaald tellen in een lus
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # Haalt elke iteratie alle posities op
        pass
```

**Oplossing:** cache het aantal als je het meerdere keren controleert
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # Gebruik de gecachete waarde
        pass
```

---

## Pro-tips

**Tip 1: controle van de positiecapaciteit**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """Bepaal hoeveel posities er nog geopend kunnen worden."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# Gebruik
remaining = await get_remaining_capacity(sugar)
print(f"Er kunnen nog {remaining} posities geopend worden")
```

**Tip 2: analyse van de symboolverdeling**
```python
# Analyseer de verdeling van posities over symbolen
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} posities")
```

**Tip 3: wachten tot het aantal het doel bereikt**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """Wacht tot het aantal posities het verwachte aantal bereikt."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"{current} posities bereikt")
            break

        print(f"Wachten... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 Zie ook

- [has_open_position](has_open_position.md) - Controleren of er posities bestaan
- [get_open_positions](get_open_positions.md) - Alle posities ophalen
- [get_positions_by_symbol](get_positions_by_symbol.md) - Posities per symbool ophalen
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Alles sluiten

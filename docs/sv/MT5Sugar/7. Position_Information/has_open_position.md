# Kontrollera om positioner finns (`has_open_position`)

> **Sugar-metod:** Snabb kontroll av om några positioner är öppna (valfritt filtrerat efter symbol).

**API-information:**

* **Metod:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **Returnerar:** `True` om positioner finns, annars `False`
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Krävs | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Filtrera efter symbol (None = kontrollera alla symboler) |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `bool` | `True` om positioner finns (som matchar filtret), annars `False` |

---

## 🏛️ Grunderna

**Vad den gör:**

- Kontrollerar om några öppna positioner finns
- Filtrerar valfritt efter symbol
- Returnerar ett booleskt värde (True/False)
- Effektiv kontroll utan att hämta fullständiga detaljer

**Viktiga beteenden:**

- Ingen symbol: kontrollerar OM NÅGON öppen position finns
- Med symbol: kontrollerar endast positioner för den symbolen
- Skiftlägeskänslig symbolmatchning
- Returnerar False om inga positioner finns

---

## ⚡ Under huven

```
MT5Sugar.has_open_position()
    ↓ anropar
MT5Service.get_opened_orders(sort_mode=0)
    ↓ kontrollerar len(position_infos) > 0
    ↓ eller any(pos.symbol == symbol)
    ↓ returnerar booleskt värde
```

**Anropskedja:**

1. Sugar anropar Service.get_opened_orders()
2. Om ingen symbol: kontrollerar om längden på position_infos > 0
3. Om en symbol anges: kontrollerar om någon position matchar symbolen
4. Returnerar True om den hittas, annars False

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## När du ska använda den

**Använd `has_open_position()` när:**

- Snabb förekomstkontroll före operationer
- Validera att inga positioner finns före en åtgärd
- Villkorlig logik baserad på positioner
- Förkontroller

**Använd den inte när:**

- Du behöver positionsantalet (använd `count_open_positions()`)
- Du behöver positionsdetaljer (använd `get_open_positions()`)
- Du behöver en specifik position (använd `get_position_by_ticket()`)

---

## 🔗 Exempel

### Exempel 1: Kontrollera innan du öppnar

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

    # Öppna endast om inga positioner finns
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Öppnade position #{ticket}")
    else:
        print("Har redan öppna positioner, hoppar över")
```

### Exempel 2: Symbolspecifik kontroll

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

    # Kontrollera en specifik symbol
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"EURUSD-positioner: {'Ja' if has_eurusd else 'Nej'}")
    print(f"GBPUSD-positioner: {'Ja' if has_gbpusd else 'Nej'}")

    # Öppna endast om ingen EURUSD finns
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### Exempel 3: Vänta tills alla är stängda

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

    # Stäng alla positioner
    await sugar.close_all_positions()

    print("Väntar på att alla positioner ska stängas...")

    # Vänta tills inga positioner återstår
    while await sugar.has_open_position():
        print("Har fortfarande öppna positioner...")
        await asyncio.sleep(2)

    print("Alla positioner stängda")
```

---

## Vanliga fallgropar

**Fallgrop 1: Skiftlägeskänslig symbol**
```python
# FEL: Symbolens skiftläge spelar roll
has_pos = await sugar.has_open_position("eurusd")
# Returnerar False om positionerna är "EURUSD"
```

**Lösning:** Använd symboler med versaler
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**Fallgrop 2: Att förväxla med antal**
```python
# has_open_position returnerar bool, inte ett antal
if await sugar.has_open_position():
    # Vet inte HUR MÅNGA positioner
    pass
```

**Lösning:** Använd count om du behöver antalet
```python
count = await sugar.count_open_positions()
print(f"Har {count} positioner")
```

**Fallgrop 3: Att inte använda await (asynkron metod)**
```python
# FEL: Att glömma await
if sugar.has_open_position():  # Saknar await
    pass
```

**Lösning:** Använd alltid await på asynkrona metoder
```python
if await sugar.has_open_position():
    pass
```

---

## Proffstips

**Tips 1: Mönster för snabb förkontroll**
```python
# Vanligt mönster: kontrollera före en åtgärd
if await sugar.has_open_position("EURUSD"):
    print("Handlar redan EURUSD")
else:
    # Säkert att öppna en ny position
    await sugar.buy_market("EURUSD", volume=0.1)
```

**Tips 2: Kontroll av flera symboler**
```python
# Kontrollera flera symboler effektivt
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: handlas")
    else:
        print(f"{symbol}: flat")
```

**Tips 3: Använd som assertion**
```python
# Säkerställ att inga positioner finns före ett test
assert not await sugar.has_open_position(), "Måste börja utan positioner"

# Kör testlogiken
ticket = await sugar.buy_market(volume=0.01)

# Verifiera att positionen öppnades
assert await sugar.has_open_position(), "Positionen bör vara öppen"
```

---

## 📚 Se även

- [count_open_positions](count_open_positions.md) - Hämta positionsantalet
- [get_open_positions](get_open_positions.md) - Hämta alla positioner
- [get_positions_by_symbol](get_positions_by_symbol.md) - Hämta positioner för en symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Stäng alla

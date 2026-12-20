# Controleren of er posities bestaan (`has_open_position`)

> **Sugar-methode:** snelle controle of er posities open zijn (optioneel gefilterd op symbool).

**API-informatie:**

* **Methode:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **Retourneert:** `True` als er posities bestaan, anders `False`
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 Invoerparameters

| Parameter | Type | Vereist | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nee | `None` | Filter op symbool (None = elk symbool controleren) |

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `bool` | `True` als er posities bestaan (die aan het filter voldoen), anders `False` |

---

## 🏛️ Essentiële begrippen

**Wat het doet:**

- Controleert of er open posities bestaan
- Filtert optioneel op symbool
- Retourneert een boolean (True/False)
- Efficiënte controle zonder de volledige details op te halen

**Belangrijkste gedrag:**

- Geen symbool: controleert op ELKE open positie
- Met symbool: controleert alleen posities voor dat symbool
- Hoofdlettergevoelige symboolvergelijking
- Retourneert False als er geen posities zijn

---

## ⚡ Onder de motorkap

```
MT5Sugar.has_open_position()
    ↓ roept aan
MT5Service.get_opened_orders(sort_mode=0)
    ↓ controleert len(position_infos) > 0
    ↓ of any(pos.symbol == symbol)
    ↓ retourneert een boolean
```

**Aanroepketen:**

1. Sugar roept Service.get_opened_orders() aan
2. Zonder symbool: controleert of de lengte van position_infos > 0 is
3. Met opgegeven symbool: controleert of een positie overeenkomt met het symbool
4. Retourneert True als gevonden, anders False

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## Wanneer te gebruiken

**Gebruik `has_open_position()` wanneer:**

- Je snel het bestaan wilt controleren vóór bewerkingen
- Je valideert dat er geen posities zijn vóór een actie
- Je voorwaardelijke logica op basis van posities toepast
- Voor controles vooraf

**Gebruik het niet wanneer:**

- Je het aantal posities nodig hebt (gebruik `count_open_positions()`)
- Je positiedetails nodig hebt (gebruik `get_open_positions()`)
- Je een specifieke positie nodig hebt (gebruik `get_position_by_ticket()`)

---

## 🔗 Voorbeelden

### Voorbeeld 1: controleren vóór het openen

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

    # Open alleen als er geen posities zijn
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Positie geopend #{ticket}")
    else:
        print("Er zijn al open posities, overslaan")
```

### Voorbeeld 2: controle per symbool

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

    # Controleer een specifiek symbool
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"EURUSD-posities: {'Ja' if has_eurusd else 'Nee'}")
    print(f"GBPUSD-posities: {'Ja' if has_gbpusd else 'Nee'}")

    # Open alleen als er geen EURUSD is
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### Voorbeeld 3: wachten tot alles gesloten is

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

    # Sluit alle posities
    await sugar.close_all_positions()

    print("Wachten tot alle posities gesloten zijn...")

    # Wacht tot er geen posities meer over zijn
    while await sugar.has_open_position():
        print("Er zijn nog open posities...")
        await asyncio.sleep(2)

    print("Alle posities gesloten")
```

---

## Veelgemaakte fouten

**Fout 1: hoofdlettergevoelig symbool**
```python
# FOUT: hoofdlettergebruik van het symbool is belangrijk
has_pos = await sugar.has_open_position("eurusd")
# Retourneert False als de posities "EURUSD" zijn
```

**Oplossing:** gebruik symbolen in hoofdletters
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**Fout 2: verwarring met het aantal**
```python
# has_open_position retourneert bool, geen aantal
if await sugar.has_open_position():
    # Je weet niet HOEVEEL posities
    pass
```

**Oplossing:** gebruik count als je een aantal nodig hebt
```python
count = await sugar.count_open_positions()
print(f"Aantal posities: {count}")
```

**Fout 3: niet awaiten (async-methode)**
```python
# FOUT: await vergeten
if sugar.has_open_position():  # await ontbreekt
    pass
```

**Oplossing:** await async-methodes altijd
```python
if await sugar.has_open_position():
    pass
```

---

## Pro-tips

**Tip 1: patroon voor een snelle voorafgaande controle**
```python
# Veelvoorkomend patroon: controleer vóór de actie
if await sugar.has_open_position("EURUSD"):
    print("EURUSD wordt al verhandeld")
else:
    # Veilig om een nieuwe positie te openen
    await sugar.buy_market("EURUSD", volume=0.1)
```

**Tip 2: meerdere symbolen controleren**
```python
# Controleer meerdere symbolen efficiënt
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: in handel")
    else:
        print(f"{symbol}: flat")
```

**Tip 3: gebruik als assertion**
```python
# Zorg dat er geen posities zijn vóór de test
assert not await sugar.has_open_position(), "Moet beginnen zonder posities"

# Voer de testlogica uit
ticket = await sugar.buy_market(volume=0.01)

# Controleer of de positie is geopend
assert await sugar.has_open_position(), "Positie zou open moeten zijn"
```

---

## 📚 Zie ook

- [count_open_positions](count_open_positions.md) - Aantal posities ophalen
- [get_open_positions](get_open_positions.md) - Alle posities ophalen
- [get_positions_by_symbol](get_positions_by_symbol.md) - Posities per symbool ophalen
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Alles sluiten

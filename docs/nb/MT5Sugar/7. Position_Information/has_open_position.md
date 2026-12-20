# Sjekk om posisjoner finnes (`has_open_position`)

> **Sugar-metode:** rask sjekk om noen posisjoner er åpne (valgfritt filtrert etter symbol).

**API-informasjon:**

* **Metode:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **Returverdi:** `True` hvis posisjoner finnes, ellers `False`
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `symbol` | `Optional[str]` | Nei | `None` | Filtrer etter symbol (None = sjekk hvilket som helst symbol) |

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `bool` | `True` hvis posisjoner finnes (som matcher filteret), ellers `False` |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Sjekker om det finnes åpne posisjoner
- Kan filtrere etter symbol
- Returnerer boolsk verdi (True/False)
- Effektiv sjekk uten å hente fulle detaljer

**Viktig oppførsel:**

- Uten symbol: sjekker om det finnes NOEN åpen posisjon
- Med symbol: sjekker bare posisjoner for det symbolet
- Symbolsammenligningen skiller mellom store og små bokstaver
- Returnerer False hvis det ikke finnes posisjoner

---

## ⚡ Under panseret

```
MT5Sugar.has_open_position()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ checks len(position_infos) > 0
    ↓ or any(pos.symbol == symbol)
    ↓ returns boolean
```

**Kallkjede:**

1. Sugar kaller Service.get_opened_orders()
2. Uten symbol: sjekker om lengden på position_infos er > 0
3. Med symbol: sjekker om noen posisjon matcher symbolet
4. Returnerer True ved treff, ellers False

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## Når du bruker den

**Bruk `has_open_position()` når:**

- du trenger en rask eksistenssjekk før operasjoner
- du vil bekrefte at det ikke finnes posisjoner før en handling
- du har betinget logikk basert på posisjoner
- du kjører sjekker før start

**Ikke bruk den når:**

- du trenger antall posisjoner (bruk `count_open_positions()`)
- du trenger posisjonsdetaljer (bruk `get_open_positions()`)
- du trenger én bestemt posisjon (bruk `get_position_by_ticket()`)

---

## 🔗 Eksempler

### Eksempel 1: sjekk før du åpner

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

    # Åpne bare hvis det ikke finnes posisjoner
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Åpnet posisjon #{ticket}")
    else:
        print("Har allerede åpne posisjoner, hopper over")
```

### Eksempel 2: sjekk per symbol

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

    # Sjekk et bestemt symbol
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"EURUSD-posisjoner: {'Ja' if has_eurusd else 'Nei'}")
    print(f"GBPUSD-posisjoner: {'Ja' if has_gbpusd else 'Nei'}")

    # Åpne bare hvis det ikke finnes EURUSD
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### Eksempel 3: vent til alle er lukket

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

    # Lukk alle posisjoner
    await sugar.close_all_positions()

    print("Venter til alle posisjoner er lukket...")

    # Vent til ingen posisjoner gjenstår
    while await sugar.has_open_position():
        print("Har fortsatt åpne posisjoner...")
        await asyncio.sleep(2)

    print("Alle posisjoner er lukket")
```

---

## Vanlige feil

**Feil 1: store og små bokstaver i symbolet**
```python
# FEIL: Store og små bokstaver i symbolet betyr noe
has_pos = await sugar.has_open_position("eurusd")
# Returnerer False hvis posisjonene er "EURUSD"
```

**Løsning:** bruk symboler med store bokstaver
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**Feil 2: forveksler med telling**
```python
# has_open_position returnerer bool, ikke antall
if await sugar.has_open_position():
    # Du vet ikke HVOR MANGE posisjoner
    pass
```

**Løsning:** bruk telling hvis du trenger antallet
```python
count = await sugar.count_open_positions()
print(f"Har {count} posisjoner")
```

**Feil 3: mangler await (asynkron metode)**
```python
# FEIL: Glemmer await
if sugar.has_open_position():  # Mangler await
    pass
```

**Løsning:** bruk alltid await på asynkrone metoder
```python
if await sugar.has_open_position():
    pass
```

---

## Tips

**Tips 1: rask forhåndssjekk**
```python
# Vanlig mønster: sjekk før handling
if await sugar.has_open_position("EURUSD"):
    print("Handler allerede EURUSD")
else:
    # Trygt å åpne ny posisjon
    await sugar.buy_market("EURUSD", volume=0.1)
```

**Tips 2: sjekk flere symboler**
```python
# Sjekk flere symboler effektivt
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: handler")
    else:
        print(f"{symbol}: flat")
```

**Tips 3: bruk som påstand**
```python
# Sørg for at det ikke finnes posisjoner før testen
assert not await sugar.has_open_position(), "Må starte uten posisjoner"

# Kjør testlogikk
ticket = await sugar.buy_market(volume=0.01)

# Bekreft at posisjonen ble åpnet
assert await sugar.has_open_position(), "Posisjonen skal være åpen"
```

---

## 📚 Se også

- [count_open_positions](count_open_positions.md) — hent antall posisjoner
- [get_open_positions](get_open_positions.md) — hent alle posisjoner
- [get_positions_by_symbol](get_positions_by_symbol.md) — hent posisjoner for symbolet
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — lukk alle

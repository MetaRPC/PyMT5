# Tell åpne posisjoner (`count_open_positions`)

> **Sugar-metode:** returnerer antall åpne posisjoner (valgfritt filtrert etter symbol).

**API-informasjon:**

* **Metode:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **Returverdi:** antall posisjoner som heltall
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `symbol` | `Optional[str]` | Nei | `None` | Filtrer etter symbol (None = tell alle) |

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `int` | Antall åpne posisjoner (0 hvis ingen) |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Teller åpne posisjoner
- Kan filtrere etter symbol
- Returnerer antallet som heltall
- Returnerer 0 hvis det ikke finnes posisjoner

**Viktig oppførsel:**

- Uten symbol: teller ALLE posisjoner
- Med symbol: teller bare det symbolet
- Symbolsammenligningen skiller mellom store og små bokstaver
- Returnerer alltid et heltall (aldri None)

---

## ⚡ Under panseret

```
MT5Sugar.count_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ counts len(position_infos)
    ↓ or sum(1 for pos if pos.symbol == symbol)
    ↓ returns count
```

**Kallkjede:**

1. Sugar kaller Service.get_opened_orders()
2. Uten symbol: returnerer len(position_infos)
3. Med symbol: teller treffende posisjoner
4. Returnerer antallet som heltall

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## Når du bruker den

**Bruk `count_open_positions()` når:**

- du trenger antall posisjoner
- du begrenser maksimalt antall posisjoner
- du overvåker antall posisjoner
- du lager statistikk og rapporter

**Ikke bruk den når:**

- du bare sjekker om posisjoner finnes (bruk `has_open_position()`)
- du trenger posisjonsdetaljer (bruk `get_open_positions()`)
- du trenger én bestemt posisjon (bruk `get_position_by_ticket()`)

---

## 🔗 Eksempler

### Eksempel 1: enkel telling av posisjoner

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

    # Tell alle posisjoner
    total = await sugar.count_open_positions()
    print(f"Totalt åpne posisjoner: {total}")

    # Tell etter symbol
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### Eksempel 2: begrens maksimalt antall posisjoner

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

    # Sjekk før du åpner
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Åpnet posisjon #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"Maksimalt antall posisjoner er nådd ({max_positions})")
```

### Eksempel 3: grenser per symbol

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

    # Tell EURUSD-posisjoner
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Åpnet {symbol}-posisjon ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"Maks antall {symbol}-posisjoner er nådd")
```

---

## Vanlige feil

**Feil 1: store og små bokstaver i symbolet**
```python
# FEIL: Store og små bokstaver i symbolet betyr noe
count = await sugar.count_open_positions("eurusd")
# Returnerer 0 hvis posisjonene er "EURUSD"
```

**Løsning:** bruk symboler med store bokstaver
```python
count = await sugar.count_open_positions("EURUSD")
```

**Feil 2: forventer None i stedet for 0**
```python
# count_open_positions returnerer 0, ikke None
count = await sugar.count_open_positions()

if count:  # Dette virker (0 er falsy)
    print("Har posisjoner")
```

**Løsning:** sammenlign eksplisitt, eller bruk sannhetsverdi
```python
# Begge virker
if count > 0:
    print("Har posisjoner")

if count:
    print("Har posisjoner")
```

**Feil 3: mellomlagrer ikke antallet**
```python
# Ineffektivt: teller om og om igjen i en løkke
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # Henter alle posisjoner ved hver iterasjon
        pass
```

**Løsning:** mellomlagre antallet hvis du sjekker flere ganger
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # Bruk den mellomlagrede verdien
        pass
```

---

## Tips

**Tips 1: sjekk ledig kapasitet for posisjoner**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """Hent hvor mange flere posisjoner som kan åpnes."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# Bruk
remaining = await get_remaining_capacity(sugar)
print(f"Kan åpne {remaining} flere posisjoner")
```

**Tips 2: analyse av fordeling per symbol**
```python
# Analyser hvordan posisjonene fordeler seg på symboler
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} posisjoner")
```

**Tips 3: vent til antallet når målet**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """Vent til antallet posisjoner når det forventede."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"Nådde {current} posisjoner")
            break

        print(f"Venter... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 Se også

- [has_open_position](has_open_position.md) — sjekk om posisjoner finnes
- [get_open_positions](get_open_positions.md) — hent alle posisjoner
- [get_positions_by_symbol](get_positions_by_symbol.md) — hent posisjoner for symbolet
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — lukk alle

# Lukk alle posisjoner (`close_all_positions`)

> **Sugar-metode:** lukker alle åpne posisjoner, valgfritt filtrert etter symbol.

**API-informasjon:**

* **Metode:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **Returverdi:** antall lukkede posisjoner (`int`)
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `symbol` | `Optional[str]` | Nei | `None` | Hvis angitt, lukk bare posisjoner for dette symbolet |

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `int` | Antall posisjoner som ble lukket |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Henter alle åpne posisjoner fra terminalen
- Lukker hver posisjon én etter én
- Filtrerer valgfritt etter symbol
- Fortsetter å lukke selv om noen feiler

**Viktig oppførsel:**

- Returnerer antall posisjoner som ble lukket
- Filtrerer etter symbol hvis det er angitt
- Fortsetter ved enkeltfeil (feilen logges)
- Trygg for tom posisjonsliste (returnerer 0)

---

## ⚡ Under panseret

```
MT5Sugar.close_all_positions()
    ↓ fetches all positions
MT5Service.get_opened_orders()
    ↓ iterates and closes each
MT5Sugar.close_position() (for each)
    ↓ calls
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**Kallkjede:**

1. Sugar kaller Service.get_opened_orders() for å hente alle posisjoner
2. Sugar går gjennom listen position_infos
3. Hvis symbolfilter er angitt, hoppes posisjoner som ikke matcher symbolet over
4. For hver posisjon kalles close_position() inne i Sugar
5. Teller vellykkede lukkinger (der close_position returnerte True)
6. Fortsetter selv om enkeltlukkinger feiler (logger feilen)
7. Returnerer totalt antall vellykkede lukkinger

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Lukking inne i Sugar: `src/pymt5/mt5_sugar.py:1141`

---

## Når du bruker den

**Bruk `close_all_positions()` når:**

- du rydder opp ved slutten av handelsdagen eller økten
- du trenger nødutgang fra alle posisjoner
- du tilbakestiller eller starter strategien på nytt
- du styrer risiko for hele kontoen

**Ikke bruk den når:**

- du vil lukke en bestemt posisjon (bruk `close_position()`)
- du trenger delvise lukkinger (bruk `close_position_partial()`)
- du vil beholde noen posisjoner åpne

---

## 🔗 Eksempler

### Eksempel 1: lukk alle posisjoner (uten filter)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Åpne flere posisjoner
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"Åpnede posisjoner: #{ticket1}, #{ticket2}, #{ticket3}")

    # Lukk alle posisjoner
    closed_count = await sugar.close_all_positions()

    print(f"Lukket {closed_count} posisjoner")

# Utdata:
# Åpnede posisjoner: #123456, #123457, #123458
# Lukket 3 posisjoner
```

### Eksempel 2: lukk posisjoner for et bestemt symbol

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Åpne posisjoner på ulike symboler
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # Lukk bare EURUSD-posisjoner
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"Lukket {eurusd_closed} EURUSD-posisjoner")
    print("GBPUSD-posisjonen er fortsatt åpen")

# Utdata:
# Lukket 2 EURUSD-posisjoner
# GBPUSD-posisjonen er fortsatt åpen
```

### Eksempel 3: opprydding ved dagens slutt

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Handelslogikk i løpet av dagen...
    # (åpne posisjoner, overvåke, osv.)

    # Kl. 17:00, lukk alle posisjoner
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 17:00

        if now >= close_time:
            print("Dagens slutt — lukker alle posisjoner")

            closed_count = await sugar.close_all_positions()
            print(f"Lukket {closed_count} posisjoner")

            # Vis endelig saldo
            balance = await sugar.get_balance()
            print(f"Endelig saldo: ${balance}")

            break

        await asyncio.sleep(60)  # Sjekk hvert minutt
```

---

## Vanlige feil

**Feil 1: forventer at alle posisjoner lukkes**
```python
# Noen posisjoner kan feile ved lukking
closed = await sugar.close_all_positions()

# Hvis du hadde 5 posisjoner, kan closed være 4 eller 3
# (noen kan feile på grunn av markedsforhold, osv.)
```

**Løsning:** sjekk returverdien og verifiser
```python
# Hent antall før lukking
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# Lukk alle
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"Advarsel: Bare {closed_count}/{initial_count} lukket")
    # Prøv på nytt eller undersøk
```

**Feil 2: lukker posisjoner mens ventende ordre ligger igjen**
```python
# close_all_positions() lukker bare POSISJONER, ikke VENTENDE ORDRE
await sugar.buy_limit(price=1.0840)  # Ventende ordre
await sugar.buy_market()              # Åpen posisjon

closed = await sugar.close_all_positions()  # Lukker bare posisjonen
# Den ventende ordren er fortsatt aktiv!
```

**Løsning:** avbryt ventende ordre separat
```python
# Lukk posisjoner
await sugar.close_all_positions()

# Merk: close_all_positions() lukker bare åpne posisjoner; ventende ordre
# påvirkes ikke og må avbrytes via service-/account-laget.
```

**Feil 3: delvise feil håndteres ikke**
```python
# Hvis 1 av 5 feiler, merker du det kanskje ikke
closed = await sugar.close_all_positions()
# Fortsetter stille, returnerer 4 i stedet for 5
```

**Løsning:** logg og sjekk
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"Kunne ikke lukke {initial - closed} posisjoner")

    # Sjekk hvilke posisjoner som gjenstår
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"Posisjon #{pos.ticket} er fortsatt åpen")
```

---

## Tips

**Tips 1: hent total gevinst før lukking**
```python
# Sjekk total gevinst/tap før du lukker alt
total_profit = await sugar.get_floating_profit()

print(f"Total P&L: ${total_profit:.2f}")

# Lukk alle posisjoner
closed = await sugar.close_all_positions()

print(f"Lukket {closed} posisjoner med ${total_profit:.2f} P&L")
```

**Tips 2: lukk etter symbol i rekkefølge**
```python
# Lukk posisjoner symbol for symbol for bedre kontroll
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: lukket {count} posisjoner")
    total_closed += count

print(f"Totalt lukket: {total_closed}")
```

**Tips 3: prøv på nytt ved delvis feil**
```python
# Prøv å lukke gjenværende posisjoner på nytt
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("Alle posisjoner lukket")
        break

    print(f"Forsøk {attempt + 1}: Lukker {remaining} posisjoner")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("Alle posisjoner lukket")
        break

    await asyncio.sleep(2)  # Vent før nytt forsøk
```

---

## 📚 Se også

- [close_position](close_position.md) — lukk en bestemt posisjon etter ticket
- [close_position_partial](close_position_partial.md) — lukk posisjon delvis
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) — hent total urealisert gevinst

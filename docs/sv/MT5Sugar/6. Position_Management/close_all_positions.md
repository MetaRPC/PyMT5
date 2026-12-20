# Stäng alla positioner (`close_all_positions`)

> **Sugar-metod:** Stänger alla öppna positioner, valfritt filtrerat efter symbol.

**API-information:**

* **Metod:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **Returnerar:** Antal stängda positioner (`int`)
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standardvärde | Beskrivning |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nej | `None` | Om angiven, stäng endast positioner för denna symbol |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `int` | Antal positioner som stängts framgångsrikt |

---

## 🏛️ Grunderna

**Vad den gör:**

- Hämtar alla öppna positioner från terminalen
- Stänger varje position en i taget
- Filtrerar valfritt efter symbol
- Fortsätter att stänga även om några misslyckas

**Viktiga beteenden:**

- Returnerar antalet framgångsrikt stängda positioner
- Filtrerar efter symbol om det anges
- Fortsätter vid enskilda fel (fel loggas)
- Säker för tom positionslista (returnerar 0)

---

## ⚡ Under huven

```
MT5Sugar.close_all_positions()
    ↓ hämtar alla positioner
MT5Service.get_opened_orders()
    ↓ itererar och stänger var och en
MT5Sugar.close_position() (för varje)
    ↓ anropar
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5-terminal
```

**Anropskedja:**

1. Sugar anropar Service.get_opened_orders() för att hämta alla positioner
2. Sugar itererar genom listan position_infos
3. Om ett symbolfilter anges hoppar den över positioner som inte matchar symbolen
4. För varje position anropas close_position() internt
5. Räknar framgångsrika stängningar (där close_position returnerade True)
6. Fortsätter även om enskilda stängningar misslyckas (loggar fel)
7. Returnerar det totala antalet framgångsrika stängningar

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Intern stängning: `src/pymt5/mt5_sugar.py:1141`

---

## När du ska använda den

**Använd `close_all_positions()` när:**

- Städning i slutet av handelsdagen/sessionen
- Nödutgång ur alla positioner
- Återställning eller omstart av strategi
- Riskhantering för hela kontot

**Använd den inte när:**

- Du vill stänga en specifik position (använd `close_position()`)
- Du behöver delvis stängning (använd `close_position_partial()`)
- Du vill hålla några positioner öppna

---

## 🔗 Exempel

### Exempel 1: Stäng alla positioner (inget filter)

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

    # Öppna flera positioner
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"Öppnade positioner: #{ticket1}, #{ticket2}, #{ticket3}")

    # Stäng alla positioner
    closed_count = await sugar.close_all_positions()

    print(f"Stängde {closed_count} positioner")

# Output:
# Öppnade positioner: #123456, #123457, #123458
# Stängde 3 positioner
```

### Exempel 2: Stäng positioner för en specifik symbol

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

    # Öppna positioner på olika symboler
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # Stäng endast EURUSD-positioner
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"Stängde {eurusd_closed} EURUSD-positioner")
    print("GBPUSD-positionen är fortfarande öppen")

# Output:
# Stängde 2 EURUSD-positioner
# GBPUSD-positionen är fortfarande öppen
```

### Exempel 3: Städning i slutet av dagen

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

    # Handelslogik under dagen...
    # (öppna positioner, övervaka osv.)

    # Klockan 17, stäng alla positioner
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 17:00

        if now >= close_time:
            print("Slut på dagen - stänger alla positioner")

            closed_count = await sugar.close_all_positions()
            print(f"Stängde {closed_count} positioner")

            # Visa slutligt saldo
            balance = await sugar.get_balance()
            print(f"Slutligt saldo: ${balance}")

            break

        await asyncio.sleep(60)  # Kontrollera varje minut
```

---

## Vanliga fallgropar

**Fallgrop 1: Att förvänta sig att alla positioner stängs**
```python
# Vissa positioner kan misslyckas med att stängas
closed = await sugar.close_all_positions()

# Om du hade 5 positioner kan closed vara 4 eller 3
# (vissa kan misslyckas på grund av marknadsförhållanden osv.)
```

**Lösning:** Kontrollera returvärdet och verifiera
```python
# Hämta antalet före stängning
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# Stäng alla
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"Varning: Endast {closed_count}/{initial_count} stängda")
    # Försök igen eller undersök
```

**Fallgrop 2: Att stänga positioner med väntande order**
```python
# close_all_positions() stänger endast POSITIONER, inte VÄNTANDE ORDER
await sugar.buy_limit(price=1.0840)  # Väntande order
await sugar.buy_market()              # Öppen position

closed = await sugar.close_all_positions()  # Stänger endast positionen
# Väntande order fortfarande aktiv!
```

**Lösning:** Avbryt väntande order separat
```python
# Stäng positioner
await sugar.close_all_positions()

# Obs: close_all_positions() stänger endast öppna positioner; väntande order
# påverkas inte och måste avbrytas via service/account-lagret.
```

**Fallgrop 3: Att inte hantera partiella fel**
```python
# Om 1 av 5 misslyckas kanske du inte märker det
closed = await sugar.close_all_positions()
# Fortsätter tyst, returnerar 4 i stället för 5
```

**Lösning:** Logga och kontrollera
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"Misslyckades med att stänga {initial - closed} positioner")

    # Kontrollera vilka positioner som återstår
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"Position #{pos.ticket} fortfarande öppen")
```

---

## Proffstips

**Tips 1: Hämta total vinst före stängning**
```python
# Kontrollera total vinst/förlust innan allt stängs
total_profit = await sugar.get_floating_profit()

print(f"Total P&L: ${total_profit:.2f}")

# Stäng alla positioner
closed = await sugar.close_all_positions()

print(f"Stängde {closed} positioner med ${total_profit:.2f} P&L")
```

**Tips 2: Stäng symbol för symbol i sekvens**
```python
# Stäng positioner symbol för symbol för bättre kontroll
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: stängde {count} positioner")
    total_closed += count

print(f"Totalt stängda: {total_closed}")
```

**Tips 3: Försök igen vid partiellt fel**
```python
# Försök att stänga återstående positioner igen
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("Alla positioner stängda")
        break

    print(f"Försök {attempt + 1}: Stänger {remaining} positioner")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("Alla positioner stängda")
        break

    await asyncio.sleep(2)  # Vänta före nytt försök
```

---

## 📚 Se även

- [close_position](close_position.md) - Stäng en specifik position via ticket
- [close_position_partial](close_position_partial.md) - Stäng en position delvis
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Hämta total orealiserad vinst

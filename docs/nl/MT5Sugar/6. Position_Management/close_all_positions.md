# Alle posities sluiten (`close_all_positions`)

> **Sugar-methode:** sluit alle open posities, optioneel gefilterd op symbool.

**API-informatie:**

* **Methode:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **Retourneert:** aantal gesloten posities (`int`)
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Invoerparameters

| Parameter | Type | Vereist | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nee | `None` | Indien opgegeven, worden alleen posities voor dit symbool gesloten |

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `int` | Aantal succesvol gesloten posities |

---

## 🏛️ Essentiële begrippen

**Wat het doet:**

- Haalt alle open posities op uit de terminal
- Sluit elke positie één voor één
- Filtert optioneel op symbool
- Gaat door met sluiten, ook als sommige mislukken

**Belangrijkste gedrag:**

- Retourneert het aantal succesvol gesloten posities
- Filtert op symbool indien opgegeven
- Gaat door bij individuele mislukkingen (fout wordt gelogd)
- Veilig bij een lege positielijst (retourneert 0)

---

## ⚡ Onder de motorkap

```
MT5Sugar.close_all_positions()
    ↓ haalt alle posities op
MT5Service.get_opened_orders()
    ↓ doorloopt en sluit elke positie
MT5Sugar.close_position() (voor elke positie)
    ↓ roept aan
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5-terminal
```

**Aanroepketen:**

1. Sugar roept Service.get_opened_orders() aan om alle posities op te halen
2. Sugar doorloopt de position_infos-lijst
3. Als er een symboolfilter is opgegeven, slaat het posities over die niet overeenkomen met het symbool
4. Voor elke positie roept het intern close_position() aan
5. Telt de geslaagde sluitingen (waarbij close_position True retourneerde)
6. Gaat door, ook als individuele sluitingen mislukken (logt de fout)
7. Retourneert het totale aantal geslaagde sluitingen

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Interne sluiting: `src/pymt5/mt5_sugar.py:1141`

---

## Wanneer te gebruiken

**Gebruik `close_all_positions()` wanneer:**

- Je aan het eind van de handelsdag of -sessie opruimt
- Je met spoed alle posities wilt afsluiten
- Je een strategie reset of herstart
- Je het risico van de hele account beheert

**Gebruik het niet wanneer:**

- Je een specifieke positie wilt sluiten (gebruik `close_position()`)
- Je gedeeltelijke sluitingen nodig hebt (gebruik `close_position_partial()`)
- Je sommige posities open wilt houden

---

## 🔗 Voorbeelden

### Voorbeeld 1: alle posities sluiten (geen filter)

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

    # Open meerdere posities
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"Geopende posities: #{ticket1}, #{ticket2}, #{ticket3}")

    # Sluit alle posities
    closed_count = await sugar.close_all_positions()

    print(f"{closed_count} posities gesloten")

# Uitvoer:
# Geopende posities: #123456, #123457, #123458
# 3 posities gesloten
```

### Voorbeeld 2: posities van een specifiek symbool sluiten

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

    # Open posities op verschillende symbolen
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # Sluit alleen de EURUSD-posities
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"{eurusd_closed} EURUSD-posities gesloten")
    print("GBPUSD-positie nog open")

# Uitvoer:
# 2 EURUSD-posities gesloten
# GBPUSD-positie nog open
```

### Voorbeeld 3: opruimen aan het eind van de dag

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

    # Handelslogica gedurende de dag...
    # (posities openen, bewaken, enz.)

    # Om 17:00 uur alle posities sluiten
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 17:00 uur

        if now >= close_time:
            print("Einde van de dag - alle posities sluiten")

            closed_count = await sugar.close_all_positions()
            print(f"{closed_count} posities gesloten")

            # Toon het eindsaldo
            balance = await sugar.get_balance()
            print(f"Eindsaldo: ${balance}")

            break

        await asyncio.sleep(60)  # Controleer elke minuut
```

---

## Veelgemaakte fouten

**Fout 1: verwachten dat alle posities sluiten**
```python
# Sommige posities sluiten mogelijk niet
closed = await sugar.close_all_positions()

# Als je 5 posities had, kan closed 4 of 3 zijn
# (sommige kunnen mislukken door marktomstandigheden, enz.)
```

**Oplossing:** controleer de retourwaarde en verifieer
```python
# Haal het aantal op vóór het sluiten
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# Sluit alles
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"Waarschuwing: slechts {closed_count}/{initial_count} gesloten")
    # Opnieuw proberen of onderzoeken
```

**Fout 2: posities sluiten terwijl er pending orders zijn**
```python
# close_all_positions() sluit alleen POSITIES, geen PENDING ORDERS
await sugar.buy_limit(price=1.0840)  # Pending order
await sugar.buy_market()              # Open positie

closed = await sugar.close_all_positions()  # Sluit alleen de positie
# Pending order nog actief!
```

**Oplossing:** annuleer pending orders apart
```python
# Sluit posities
await sugar.close_all_positions()

# Let op: close_all_positions() sluit alleen open posities; pending orders
# worden niet beïnvloed en moeten via de service-/account-laag worden geannuleerd.
```

**Fout 3: gedeeltelijke mislukkingen niet afhandelen**
```python
# Als 1 van de 5 mislukt, merk je het misschien niet
closed = await sugar.close_all_positions()
# Gaat stilletjes door, retourneert 4 in plaats van 5
```

**Oplossing:** log en controleer
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"Kon {initial - closed} posities niet sluiten")

    # Controleer welke posities overblijven
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"Positie #{pos.ticket} nog open")
```

---

## Pro-tips

**Tip 1: haal de totale winst op vóór het sluiten**
```python
# Controleer de totale winst/verlies vóór je alles sluit
total_profit = await sugar.get_floating_profit()

print(f"Totale P&L: ${total_profit:.2f}")

# Sluit alle posities
closed = await sugar.close_all_positions()

print(f"{closed} posities gesloten met ${total_profit:.2f} P&L")
```

**Tip 2: sluit op symbool in volgorde**
```python
# Sluit posities symbool voor symbool voor meer controle
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: {count} posities gesloten")
    total_closed += count

print(f"Totaal gesloten: {total_closed}")
```

**Tip 3: opnieuw proberen bij gedeeltelijke mislukking**
```python
# Probeer de resterende posities opnieuw te sluiten
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("Alle posities gesloten")
        break

    print(f"Poging {attempt + 1}: {remaining} posities sluiten")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("Alle posities gesloten")
        break

    await asyncio.sleep(2)  # Wacht vóór een nieuwe poging
```

---

## 📚 Zie ook

- [close_position](close_position.md) - Specifieke positie sluiten via ticket
- [close_position_partial](close_position_partial.md) - Een positie gedeeltelijk sluiten
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Totale niet-gerealiseerde winst opvragen

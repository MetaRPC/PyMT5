# Totale floating winst ophalen (`get_total_profit`)

> **Sugar-methode:** retourneert de totale niet-gerealiseerde winst/verlies over alle open posities.

**API-informatie:**

* **Methode:** `sugar.get_total_profit()`
* **Retourneert:** totale floating P&L als float
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def get_total_profit(self) -> float
```

---

## 🔽 Invoerparameters

Geen

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `float` | Totale floating winst/verlies in de accountvaluta (positief = winst, negatief = verlies) |

---

## 🏛️ Essentiële begrippen

**Wat het doet:**

- Telt winst/verlies op van alle open posities
- Retourneert de totale niet-gerealiseerde P&L
- Retourneert 0.0 als er geen posities zijn
- Berekend in de accountvaluta (USD, EUR, enz.)

**Belangrijkste gedrag:**

- Bevat ALLE open posities
- Positief = totale winst
- Negatief = totaal verlies
- Retourneert 0.0 als er geen posities zijn (niet None)
- Alleen floating (niet-gerealiseerde) P&L

---

## ⚡ Onder de motorkap

```
MT5Sugar.get_total_profit()
    ↓ roept aan
MT5Service.get_opened_orders(sort_mode=0)
    ↓ telt alle pos.profit-waarden op
    ↓ retourneert het totaal
```

**Aanroepketen:**

1. Sugar roept Service.get_opened_orders() aan
2. Sugar doorloopt position_infos
3. Telt pos.profit op voor elke positie
4. Retourneert de totale som

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## Wanneer te gebruiken

**Gebruik `get_total_profit()` wanneer:**

- Je de algehele prestatie van de account bewaakt
- Voor risicobeheer (alles sluiten als het verlies te hoog is)
- Voor dagelijkse winst/verlies-tracking
- Voor P&L-limieten op accountniveau

**Gebruik het niet wanneer:**

- Je de winst voor een specifiek symbool nodig hebt (gebruik `get_profit_by_symbol()`)
- Je de gerealiseerde winst nodig hebt (gebruik de history-methodes)
- Je de floating profit-eigenschap nodig hebt (gebruik `get_floating_profit()`)

---

## 🔗 Voorbeelden

### Voorbeeld 1: eenvoudige P&L-controle

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Haal de totale winst op
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"Totale winst: ${total:.2f}")
    elif total < 0:
        print(f"Totaal verlies: ${abs(total):.2f}")
    else:
        print("Breakeven of geen posities")
```

### Voorbeeld 2: Stop Loss voor alle posities

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # Sluit alles als het verlies $100 overschrijdt

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"Huidige P&L: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"Max. verlies bereikt (${total_profit:.2f}), alle posities sluiten")
            closed = await sugar.close_all_positions()
            print(f"{closed} posities gesloten")
            break

        await asyncio.sleep(5)
```

### Voorbeeld 3: winstdoel

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Open meerdere posities
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"Bewaken op ${target_profit} totale winst...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"Doel bereikt: ${total:.2f}")

            # Sluit alles en zet de winst vast
            await sugar.close_all_positions()
            break

        print(f"Huidig: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## Veelgemaakte fouten

**Fout 1: verwarring met de floating_profit-eigenschap**
```python
# Beide doen hetzelfde, maar met andere syntaxis
total1 = await sugar.get_total_profit()      # Methode
total2 = await sugar.get_floating_profit()   # Ook een methode (Account_Properties)

# Gebruik get_floating_profit() uit de Account_Properties-groep
```

**Fout 2: None verwachten in plaats van 0**
```python
# Retourneert 0.0 als er geen posities zijn, niet None
profit = await sugar.get_total_profit()

if profit:  # 0.0 is falsy, maar geldig
    print("Winst/verlies aanwezig")
```

**Oplossing:** vergelijk expliciet
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("Geen P&L of geen posities")
```

**Fout 3: gebruiken voor gerealiseerde winst**
```python
# FOUT: get_total_profit() toont alleen OPEN posities
# Winst van gesloten posities niet meegerekend
profit = await sugar.get_total_profit()
# Dit is alleen floating (niet-gerealiseerde) winst
```

**Oplossing:** gebruik de history-methodes voor gerealiseerde winst
```python
# Floating winst (open posities)
floating = await sugar.get_total_profit()

# Gerealiseerde winst (vandaag gesloten)
# realized = await sugar.get_profit_today()

print(f"Floating: ${floating:.2f}")
# print(f"Gerealiseerd: ${realized:.2f}")
```

---

## Pro-tips

**Tip 1: het winstpercentage berekenen**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"Floating P&L: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**Tip 2: vergelijken met de gebruikte marge**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"Rendement op marge: {return_on_margin:+.2f}%")
```

**Tip 3: winstveranderingen loggen**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # Log als de verandering >= $1
            print(f"P&L gewijzigd: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 Zie ook

- [get_profit_by_symbol](get_profit_by_symbol.md) - Winst voor een specifiek symbool
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Hetzelfde als get_total_profit
- [get_open_positions](get_open_positions.md) - Alle posities ophalen
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Alles sluiten

# Hämta total flytande vinst (`get_total_profit`)

> **Sugar-metod:** Returnerar total orealiserad vinst/förlust över alla öppna positioner.

**API-information:**

* **Metod:** `sugar.get_total_profit()`
* **Returnerar:** Total flytande P&L som float
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def get_total_profit(self) -> float
```

---

## 🔽 Indataparametrar

Inga

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `float` | Total flytande vinst/förlust i kontovalutan (positivt = vinst, negativt = förlust) |

---

## 🏛️ Grunderna

**Vad den gör:**

- Summerar vinst/förlust från alla öppna positioner
- Returnerar total orealiserad P&L
- Returnerar 0.0 om inga positioner finns
- Beräknas i kontovalutan (USD, EUR osv.)

**Viktiga beteenden:**

- Inkluderar ALLA öppna positioner
- Positivt = total vinst
- Negativt = total förlust
- Returnerar 0.0 om inga positioner finns (inte None)
- Endast flytande (orealiserad) P&L

---

## ⚡ Under huven

```
MT5Sugar.get_total_profit()
    ↓ anropar
MT5Service.get_opened_orders(sort_mode=0)
    ↓ summerar alla pos.profit-värden
    ↓ returnerar totalen
```

**Anropskedja:**

1. Sugar anropar Service.get_opened_orders()
2. Sugar itererar genom position_infos
3. Summerar pos.profit för varje position
4. Returnerar totalsumman

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## När du ska använda den

**Använd `get_total_profit()` när:**

- Du övervakar kontots övergripande prestanda
- Riskhantering (stäng allt om förlusten är för hög)
- Daglig vinst/förlust-spårning
- Kontoomfattande P&L-gränser

**Använd den inte när:**

- Du behöver vinst för en specifik symbol (använd `get_profit_by_symbol()`)
- Du behöver realiserad vinst (använd historikmetoder)
- Du behöver egenskapen flytande vinst (använd `get_floating_profit()`)

---

## 🔗 Exempel

### Exempel 1: Grundläggande P&L-kontroll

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

    # Hämta total vinst
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"Total vinst: ${total:.2f}")
    elif total < 0:
        print(f"Total förlust: ${abs(total):.2f}")
    else:
        print("På noll eller inga positioner")
```

### Exempel 2: Stop loss för alla positioner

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

    max_loss = -100.0  # Stäng allt om förlusten överstiger $100

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"Aktuell P&L: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"Maxförlust uppnådd (${total_profit:.2f}), stänger alla positioner")
            closed = await sugar.close_all_positions()
            print(f"Stängde {closed} positioner")
            break

        await asyncio.sleep(5)
```

### Exempel 3: Vinstmål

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

    # Öppna flera positioner
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"Övervakar för ${target_profit} total vinst...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"Mål uppnått: ${total:.2f}")

            # Stäng allt och säkra vinsten
            await sugar.close_all_positions()
            break

        print(f"Aktuellt: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## Vanliga fallgropar

**Fallgrop 1: Att förväxla med egenskapen floating_profit**
```python
# Båda gör samma sak, men med olika syntax
total1 = await sugar.get_total_profit()      # Metod
total2 = await sugar.get_floating_profit()   # Också en metod (Account_Properties)

# Använd get_floating_profit() från gruppen Account_Properties
```

**Fallgrop 2: Förvänta sig None i stället för 0**
```python
# Returnerar 0.0 om inga positioner finns, inte None
profit = await sugar.get_total_profit()

if profit:  # 0.0 är falskt, men giltigt
    print("Har vinst/förlust")
```

**Lösning:** Jämför uttryckligen
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("Ingen P&L eller inga positioner")
```

**Fallgrop 3: Att använda den för realiserad vinst**
```python
# FEL: get_total_profit() visar endast ÖPPNA positioner
# Vinst för stängda positioner inkluderas inte
profit = await sugar.get_total_profit()
# Detta är endast flytande (orealiserad) vinst
```

**Lösning:** Använd historikmetoder för realiserad vinst
```python
# Flytande vinst (öppna positioner)
floating = await sugar.get_total_profit()

# Realiserad vinst (stängda idag)
# realized = await sugar.get_profit_today()

print(f"Flytande: ${floating:.2f}")
# print(f"Realiserad: ${realized:.2f}")
```

---

## Proffstips

**Tips 1: Beräkna vinstprocent**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"Flytande P&L: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**Tips 2: Jämför med använd marginal**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"Avkastning på marginal: {return_on_margin:+.2f}%")
```

**Tips 3: Logga vinständringar**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # Logga om ändringen >= $1
            print(f"P&L ändrades: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 Se även

- [get_profit_by_symbol](get_profit_by_symbol.md) - Vinst för en specifik symbol
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Samma som get_total_profit
- [get_open_positions](get_open_positions.md) - Hämta alla positioner
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Stäng alla

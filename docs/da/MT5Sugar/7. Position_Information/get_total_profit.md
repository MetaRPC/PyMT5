# Hent samlet floating profit (`get_total_profit`)

> **Sugar-metode:** Returnerer den samlede urealiserede profit/tab på tværs af alle åbne positioner.

**API-information:**

* **Metode:** `sugar.get_total_profit()`
* **Returnerer:** Samlet floating P&L som float
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def get_total_profit(self) -> float
```

---

## 🔽 Inputparametre

Ingen

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `float` | Samlet floating profit/tab i kontovaluta (positiv = profit, negativ = tab) |

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Summerer profit/tab fra alle åbne positioner
- Returnerer den samlede urealiserede P&L
- Returnerer 0.0, hvis der ikke er positioner
- Beregnet i kontovaluta (USD, EUR osv.)

**Nøgleadfærd:**

- Inkluderer ALLE åbne positioner
- Positiv = samlet profit
- Negativ = samlet tab
- Returnerer 0.0, hvis der ikke er positioner (ikke None)
- Kun floating (urealiseret) P&L

---

## ⚡ Under motorhjelmen

```
MT5Sugar.get_total_profit()
    ↓ kalder
MT5Service.get_opened_orders(sort_mode=0)
    ↓ summerer alle pos.profit-værdier
    ↓ returnerer total
```

**Kaldkæde:**

1. Sugar kalder Service.get_opened_orders()
2. Sugar itererer gennem position_infos
3. Summerer pos.profit for hver position
4. Returnerer den samlede sum

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## Hvornår skal den bruges

**Brug `get_total_profit()`, når:**

- Du overvåger den samlede kontoperformance
- Risikostyring (luk alt, hvis tabet bliver for stort)
- Daglig profit/tab-sporing
- Kontoomfattende P&L-grænser

**Brug den ikke, når:**

- Du har brug for profit for et bestemt symbol (brug `get_profit_by_symbol()`)
- Du har brug for realiseret profit (brug history-metoder)
- Du har brug for floating profit-egenskaben (brug `get_floating_profit()`)

---

## 🔗 Eksempler

### Eksempel 1: Grundlæggende P&L-tjek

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

    # Hent samlet profit
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"Samlet profit: ${total:.2f}")
    elif total < 0:
        print(f"Samlet tab: ${abs(total):.2f}")
    else:
        print("Breakeven eller ingen positioner")
```

### Eksempel 2: Stop loss på alle positioner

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

    max_loss = -100.0  # Luk alt, hvis tabet overstiger $100

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"Aktuel P&L: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"Maks. tab nået (${total_profit:.2f}), lukker alle positioner")
            closed = await sugar.close_all_positions()
            print(f"Lukkede {closed} positioner")
            break

        await asyncio.sleep(5)
```

### Eksempel 3: Profitmål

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

    # Åbn flere positioner
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"Overvåger efter ${target_profit} samlet profit...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"Mål nået: ${total:.2f}")

            # Luk alt og lås profitten fast
            await sugar.close_all_positions()
            break

        print(f"Aktuel: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## Almindelige faldgruber

**Faldgrube 1: At forveksle med floating_profit-egenskaben**
```python
# Begge gør det samme, men med forskellig syntaks
total1 = await sugar.get_total_profit()      # Metode
total2 = await sugar.get_floating_profit()   # Også en metode (Account_Properties)

# Brug get_floating_profit() fra Account_Properties-gruppen
```

**Faldgrube 2: At forvente None i stedet for 0**
```python
# Returnerer 0.0, hvis der ikke er positioner, ikke None
profit = await sugar.get_total_profit()

if profit:  # 0.0 er falsy, men gyldig
    print("Har profit/tab")
```

**Løsning:** Sammenlign eksplicit
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("Ingen P&L eller ingen positioner")
```

**Faldgrube 3: At bruge den til realiseret profit**
```python
# FEJL: get_total_profit() viser kun ÅBNE positioner
# Profit fra lukkede positioner er ikke inkluderet
profit = await sugar.get_total_profit()
# Dette er kun floating (urealiseret) profit
```

**Løsning:** Brug history-metoder til realiseret profit
```python
# Floating profit (åbne positioner)
floating = await sugar.get_total_profit()

# Realiseret profit (lukket i dag)
# realized = await sugar.get_profit_today()

print(f"Floating: ${floating:.2f}")
# print(f"Realiseret: ${realized:.2f}")
```

---

## Pro-tips

**Tip 1: Beregn profit i procent**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"Floating P&L: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**Tip 2: Sammenlign med brugt margin**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"Afkast på margin: {return_on_margin:+.2f}%")
```

**Tip 3: Log profitændringer**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # Log hvis ændring >= $1
            print(f"P&L ændret: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 Se også

- [get_profit_by_symbol](get_profit_by_symbol.md) - Profit for et bestemt symbol
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Samme som get_total_profit
- [get_open_positions](get_open_positions.md) - Hent alle positioner
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Luk alle

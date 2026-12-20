# Get Total Floating Profit (`get_total_profit`)

> **Sugar metoda:** Vrací celkový nerealizovaný zisk/ztrátu napříč všemi otevřenými pozicemi.

**Informace o API:**

* **Metoda:** `sugar.get_total_profit()`
* **Vrací:** Celkový floating P&L jako float
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def get_total_profit(self) -> float
```

---

## 🔽 Vstupní parametry

Žádné

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `float` | Celkový floating zisk/ztráta v měně účtu (kladné = zisk, záporné = ztráta) |

---

## 🏛️ Základy

**Co dělá:**

- Sčítá zisk/ztrátu ze všech otevřených pozic
- Vrací celkový nerealizovaný P&L
- Vrací 0.0, pokud nejsou žádné pozice
- Vypočítáno v měně účtu (USD, EUR atd.)

**Klíčové chování:**

- Zahrnuje VŠECHNY otevřené pozice
- Kladné = celkový zisk
- Záporné = celková ztráta
- Vrací 0.0, pokud nejsou žádné pozice (ne None)
- Pouze floating (nerealizovaný) P&L

---

## ⚡ Pod kapotou

```
MT5Sugar.get_total_profit()
    ↓ volá
MT5Service.get_opened_orders(sort_mode=0)
    ↓ sčítá všechny hodnoty pos.profit
    ↓ vrací součet
```

**Řetězec volání:**

1. Sugar volá Service.get_opened_orders()
2. Sugar prochází position_infos
3. Sčítá pos.profit pro každou pozici
4. Vrací celkový součet

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kdy použít

**Použijte `get_total_profit()`, když:**

- Sledujete celkovou výkonnost účtu
- Řízení rizik (zavřít vše, pokud je ztráta příliš vysoká)
- Denní sledování zisku/ztráty
- Limity P&L pro celý účet

**Nepoužívejte, když:**

- Potřebujete zisk pro konkrétní symbol (použijte `get_profit_by_symbol()`)
- Potřebujete realizovaný zisk (použijte metody historie)
- Potřebujete vlastnost floating profit (použijte `get_floating_profit()`)

---

## 🔗 Příklady

### Příklad 1: Základní kontrola P&L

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

    # Získat celkový zisk
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"Celkový zisk: ${total:.2f}")
    elif total < 0:
        print(f"Celková ztráta: ${abs(total):.2f}")
    else:
        print("Na nule nebo žádné pozice")
```

### Příklad 2: Stop loss pro všechny pozice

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

    max_loss = -100.0  # Zavřít vše, pokud ztráta přesáhne $100

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"Aktuální P&L: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"Dosažena maximální ztráta (${total_profit:.2f}), zavírám všechny pozice")
            closed = await sugar.close_all_positions()
            print(f"Zavřeno {closed} pozic")
            break

        await asyncio.sleep(5)
```

### Příklad 3: Cílový zisk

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

    # Otevřít více pozic
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"Sleduji celkový zisk ${target_profit}...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"Cíl dosažen: ${total:.2f}")

            # Zavřít vše a zajistit zisk
            await sugar.close_all_positions()
            break

        print(f"Aktuálně: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## Časté chyby

**Chyba 1: Záměna s vlastností floating_profit**
```python
# Obojí dělá totéž, ale s jinou syntaxí
total1 = await sugar.get_total_profit()      # Metoda
total2 = await sugar.get_floating_profit()   # Také metoda (Account_Properties)

# Použijte get_floating_profit() ze skupiny Account_Properties
```

**Chyba 2: Očekávání None místo 0**
```python
# Vrací 0.0, pokud nejsou žádné pozice, ne None
profit = await sugar.get_total_profit()

if profit:  # 0.0 je nepravdivé, ale platné
    print("Máme zisk/ztrátu")
```

**Řešení:** Porovnávejte explicitně
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("Žádný P&L nebo žádné pozice")
```

**Chyba 3: Použití pro realizovaný zisk**
```python
# CHYBA: get_total_profit() zobrazuje pouze OTEVŘENÉ pozice
# Zisk ze zavřených pozic není zahrnut
profit = await sugar.get_total_profit()
# Toto je pouze floating (nerealizovaný) zisk
```

**Řešení:** Pro realizovaný zisk použijte metody historie
```python
# Floating zisk (otevřené pozice)
floating = await sugar.get_total_profit()

# Realizovaný zisk (zavřené dnes)
# realized = await sugar.get_profit_today()

print(f"Floating: ${floating:.2f}")
# print(f"Realizovaný: ${realized:.2f}")
```

---

## Profi tipy

**Tip 1: Výpočet procenta zisku**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"Floating P&L: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**Tip 2: Porovnání s použitou marží**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"Výnos na marži: {return_on_margin:+.2f}%")
```

**Tip 3: Logování změn zisku**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # Logovat, pokud je změna >= $1
            print(f"P&L se změnil: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 Viz také

- [get_profit_by_symbol](get_profit_by_symbol.md) - Zisk pro konkrétní symbol
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Totéž jako get_total_profit
- [get_open_positions](get_open_positions.md) - Získat všechny pozice
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Zavřít vše

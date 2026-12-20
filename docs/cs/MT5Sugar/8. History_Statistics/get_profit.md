# Získání historického zisku (`get_profit`)

> **Sugar metoda:** Vypočítá celkový realizovaný zisk/ztrátu za zadané časové období.

**Informace o API:**

* **Metoda:** `sugar.get_profit(period, from_date, to_date)`
* **Vrací:** Celkový zisk jako float
* **Vrstva:** VYSOKÁ (MT5Sugar)

---

## Signatura metody

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | Ne | `Period.TODAY` | Enum časového období (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | Ne | `None` | Počáteční datum (povinné, pokud period=CUSTOM) |
| `to_date` | `Optional[date]` | Ne | `None` | Koncové datum (povinné, pokud period=CUSTOM) |

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `float` | Celkový realizovaný zisk/ztráta v měně účtu (kladné = zisk, záporné = ztráta) |

---

## 🏛️ Základy

**Co dělá:**

- Načítá uzavřené pozice za období
- Sčítá pole profit ze všech obchodů
- Vrací celkové realizované P&L
- Vrací 0.0, pokud nejsou žádné obchody

**Klíčové chování:**

- Pouze uzavřené pozice (realizovaný zisk)
- Zahrnuje zisky i ztráty
- NEodečítá commission/swap (pro čistý zisk použijte `get_daily_stats`)
- Vrací 0.0, pokud nejsou žádné obchody (ne None)

---

## ⚡ Pod kapotou

```
MT5Sugar.get_profit()
    ↓ volá
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ sčítá order.profit pro všechny obchody
    ↓ vrací celek
```

**Řetězec volání:**

1. Sugar volá get_deals() pro načtení pozic
2. Sugar sčítá pole order.profit ze všech pozic
3. Vrací celkový součet

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- Volá get_deals: `src/pymt5/mt5_sugar.py:1437`

---

## Pohodlné metody

Všechny tyto metody interně volají `get_profit()` s různými obdobími:

```python
# Dnešní zisk
profit = await sugar.get_profit_today()
# Totéž jako: await sugar.get_profit(Period.TODAY)

# Zisk tohoto týdne (od pondělí do dneška)
profit = await sugar.get_profit_this_week()
# Totéž jako: await sugar.get_profit(Period.THIS_WEEK)

# Zisk tohoto měsíce
profit = await sugar.get_profit_this_month()
# Totéž jako: await sugar.get_profit(Period.THIS_MONTH)

# Vlastní rozsah dat
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Kdy použít

**Použijte `get_profit()`, když:**

- Chcete rychlou kontrolu zisku za období
- Sledujete denní/týdenní/měsíční výkonnost
- Porovnáváte ziskovost napříč obdobími
- Tvoříte reporty výkonnosti

**Nepoužívejte, když:**

- Potřebujete podrobnosti obchodů (použijte `get_deals()`)
- Potřebujete rozpad commission/swap (použijte `get_daily_stats()`)
- Potřebujete plovoucí zisk (použijte `get_total_profit()`)

---

## 🔗 Příklady

### Příklad 1: Dnešní výkonnost

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def daily_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Získání dnešního zisku
    profit = await sugar.get_profit(Period.TODAY)
    # Nebo: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"Dnešní zisk: ${profit:.2f}")
    elif profit < 0:
        print(f"Dnešní ztráta: ${abs(profit):.2f}")
    else:
        print("Bez zisku/ztráty nebo žádné obchody dnes")

# Výstup:
# Dnešní zisk: $125.50
```

### Příklad 2: Sledování týdenního pokroku

```python
async def weekly_progress():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Získání zisku tohoto týdne
    weekly = await sugar.get_profit_this_week()

    # Získání zůstatku pro výpočet procent
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"Výkonnost tohoto týdne:")
    print(f"  Zisk: ${weekly:.2f}")
    print(f"  Výnos: {weekly_pct:+.2f}%")
```

### Příklad 3: Porovnání měsíců

```python
from datetime import date

async def compare_months():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Porovnání posledních 3 měsíců
    months = [
        ("Leden", date(2024, 1, 1), date(2024, 1, 31)),
        ("Únor", date(2024, 2, 1), date(2024, 2, 29)),
        ("Březen", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("Měsíční výkonnost:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# Výstup:
# Měsíční výkonnost:
#   Leden: $+250.30
#   Únor: $-45.20
#   Březen: $+180.50
```

---

## Časté chyby

**Chyba 1: Záměna s plovoucím ziskem**
```python
# get_profit() = REALIZOVANÝ zisk (uzavřené pozice)
realized = await sugar.get_profit_today()

# get_total_profit() = PLOVOUCÍ zisk (otevřené pozice)
floating = await sugar.get_total_profit()

# Jsou to různé věci!
print(f"Realizovaný: ${realized:.2f}")
print(f"Plovoucí: ${floating:.2f}")
```

**Chyba 2: Očekávání None místo 0**
```python
# Vrací 0.0, pokud nejsou žádné obchody, ne None
profit = await sugar.get_profit_today()

if profit:  # 0.0 je nepravdivé, ale platné
    print("Vznikl zisk/ztráta")
```

**Řešení:** Porovnávejte explicitně
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"Zisk: ${profit:.2f}")
elif profit < 0:
    print(f"Ztráta: ${abs(profit):.2f}")
else:
    print("Žádné obchody nebo bez zisku/ztráty")
```

**Chyba 3: Nezohlednění commission/swap**
```python
# get_profit() sčítá pouze pole order.profit
# Neodečítá commission a swap zvlášť
profit = await sugar.get_profit_today()
# Toto je hrubý zisk, ne čistý
```

**Řešení:** Pro rozpad použijte get_daily_stats
```python
stats = await sugar.get_daily_stats()
print(f"Hrubý zisk: ${stats.total_profit:.2f}")
print(f"Commission: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"Čistý zisk: ${stats.net_profit:.2f}")
```

---

## Tipy pro profíky

**Tip 1: Denní cíl zisku**
```python
# Nastavení denního cíle zisku
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"Cíl dosažen: ${profit:.2f}")

    # Ukončení obchodování pro dnešní den
    await sugar.close_all_positions()
```

**Tip 2: Porovnání dneška se včerejškem**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"Dnes: ${today:.2f}")
print(f"Včera: ${yesterday:.2f}")
print(f"Změna: ${change:+.2f}")
```

**Tip 3: Zisk podle dne v týdnu**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """Vypočítá průměrný zisk podle dne v týdnu."""
    from collections import defaultdict

    # Získání dat za poslední měsíc
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=po, 6=ne
        by_weekday[weekday].append(deal.profit)

    days = ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ${avg:.2f} průměr")
```

---

## 📚 Viz také

- [get_deals](get_deals.md) - Získání historických obchodů (pozic)
- [get_daily_stats](get_daily_stats.md) - Komplexní denní statistiky s commission/swap
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Plovoucí zisk (otevřené pozice)

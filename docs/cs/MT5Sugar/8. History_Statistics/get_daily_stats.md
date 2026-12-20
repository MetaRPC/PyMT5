# Získání denních statistik (`get_daily_stats`)

> **Sugar metoda:** Vrací komplexní obchodní statistiky pro konkrétní den.

**Informace o API:**

* **Metoda:** `sugar.get_daily_stats(target_date)`
* **Vrací:** Dataclass `DailyStats` s úplnými statistikami
* **Vrstva:** VYSOKÁ (MT5Sugar)

---

## Signatura metody

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | Ne | `None` | Datum, pro které získat statistiky (None = dnes) |

---

## Návratová hodnota

Dataclass `DailyStats` s následujícími poli:

| Pole | Typ | Popis |
|-------|------|-------------|
| `date` | `date` | Datum těchto statistik |
| `deals_count` | `int` | Počet uzavřených pozic |
| `profit` | `float` | Celkový hrubý zisk/ztráta |
| `commission` | `float` | Celkem zaplacená commission |
| `swap` | `float` | Celkový swap (rollover) |
| `volume` | `float` | Celkový obchodovaný objem v lots |

**Vypočítané pole:**

- `net_profit = profit + commission + swap` (vypočítejte ručně)

---

## 🏛️ Základy

**Co dělá:**

- Načítá všechny uzavřené pozice za zadaný den
- Počítá komplexní statistiky
- Vrací strukturovaný objekt DailyStats
- Zahrnuje rozpad commission a swap

**Klíčové chování:**

- Výchozí hodnotou je dnešek, pokud není zadáno datum
- Načítá až 10 000 pozic
- Commission je obvykle záporná
- Swap může být kladný i záporný
- Vrací statistiky i bez obchodů (všechny nuly)

---

## ⚡ Pod kapotou

```
MT5Sugar.get_daily_stats()
    ↓ převádí datum na datetime rozsah
    ↓ volá
MT5Service.get_positions_history()
    ↓ iteruje pozice
    ↓ sčítá profit, commission, swap, volume
    ↓ vrací dataclass DailyStats
```

**Řetězec volání:**

1. Sugar převádí datum na datetime rozsah (00:00:00 až 23:59:59)
2. Sugar volá Service.get_positions_history() pro daný den
3. Sugar iteruje přes history_positions
4. Sugar sčítá: profit, commission, swap, volume
5. Vrací dataclass DailyStats s výsledky

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## Kdy použít

**Použijte `get_daily_stats()`, když:**

- Potřebujete úplný denní rozpad
- Sledujete náklady na commission
- Analyzujete čistý zisk po poplatcích
- Tvoříte denní reporty výkonnosti
- Analyzujete objem

**Nepoužívejte, když:**

- Potřebujete pouze hrubý zisk (použijte `get_profit()`)
- Potřebujete podrobnosti obchodů (použijte `get_deals()`)
- Potřebujete statistiky za více dní (volejte vícekrát)

---

## 🔗 Příklady

### Příklad 1: Dnešní úplné statistiky

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def daily_report():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Získání dnešních statistik
    stats = await sugar.get_daily_stats()

    # Výpočet čistého zisku
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"Denní report za {stats.date}:")
    print(f"  Obchody: {stats.deals_count}")
    print(f"  Objem: {stats.volume} lots")
    print(f"  Hrubý zisk: ${stats.profit:.2f}")
    print(f"  Commission: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  Čistý zisk: ${net_profit:.2f}")

# Výstup:
# Denní report za 2026-02-03:
#   Obchody: 12
#   Objem: 1.5 lots
#   Hrubý zisk: $180.50
#   Commission: $-15.30
#   Swap: $-2.10
#   Čistý zisk: $163.10
```

### Příklad 2: Porovnání více dní

```python
from datetime import date, timedelta

async def compare_days():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Získání posledních 5 dní
    print("Výkonnost za posledních 5 dní:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} obchodů, "
              f"${net:+.2f} čisté P&L")

# Výstup:
# Výkonnost za posledních 5 dní:
# 2026-02-03: 12 obchodů, $+163.10 čisté P&L
# 2026-02-02: 8 obchodů, $-45.20 čisté P&L
# 2026-02-01: 15 obchodů, $+220.50 čisté P&L
```

### Příklad 3: Analýza nákladů

```python
async def cost_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    stats = await sugar.get_daily_stats()

    if stats.deals_count > 0:
        # Výpočet nákladů na obchod
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"Analýza nákladů:")
        print(f"  Průměrná commission na obchod: ${avg_commission:.2f}")
        print(f"  Celkové obchodní náklady: ${total_costs:.2f}")
        print(f"  Náklady jako % hrubého zisku: {costs_pct:.1f}%")
```

---

## Časté chyby

**Chyba 1: Zapomenutí, že commission je záporná**
```python
stats = await sugar.get_daily_stats()

# CHYBA: Commission je již záporná, neodečítejte ji znovu
net_profit = stats.profit - stats.commission  # ŠPATNĚ!

# SPRÁVNĚ: Commission je záporná, takže ji přičtěte
net_profit = stats.profit + stats.commission  # SPRÁVNĚ
```

**Chyba 2: Nekontrolování deals_count**
```python
stats = await sugar.get_daily_stats()

# Výpočet průměru bez kontroly nuly
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError, pokud nejsou obchody
```

**Řešení:** Vždy nejprve zkontrolujte deals_count
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**Chyba 3: Očekávání, že historická data existují**
```python
# Dotaz na datum před existencí účtu
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# Vrací samé nuly, ne chybu
```

**Řešení:** Zkontrolujte, zda data existují
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("K tomuto datu žádné obchody")
```

---

## Tipy pro profíky

**Tip 1: Pomocná funkce pro výpočet čistého zisku**
```python
def calculate_net(stats):
    """Vypočítá čistý zisk z DailyStats."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"Čistý zisk: ${net:.2f}")
```

**Tip 2: Týdenní souhrn**
```python
from datetime import date, timedelta

async def weekly_summary():
    """Agreguje týdenní statistiky."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # Získání posledních 7 dní
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"Týdenní souhrn:")
    print(f"  Celkem obchodů: {total_deals}")
    print(f"  Celkový objem: {total_volume} lots")
    print(f"  Čistý zisk: ${net_profit:.2f}")
```

**Tip 3: Výpočet profit factoru**
```python
async def profit_factor():
    """Vypočítá profit factor (hrubý zisk / hrubá ztráta)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # Získání tohoto měsíce
    for i in range(30):
        target = date.today() - timedelta(days=i)
        deals = await sugar.get_deals(Period.CUSTOM, target, target)

        for deal in deals:
            if deal.profit > 0:
                gross_profit += deal.profit
            else:
                gross_loss += abs(deal.profit)

    if gross_loss > 0:
        pf = gross_profit / gross_loss
        print(f"Profit Factor: {pf:.2f}")
    else:
        print("Žádné ztrátové obchody")
```

---

## 📚 Viz také

- [get_deals](get_deals.md) - Získání historických obchodů
- [get_profit](get_profit.md) - Získání hrubého zisku za období
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Plovoucí zisk

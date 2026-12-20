# Získání historických obchodů (`get_deals`)

> **Sugar metoda:** Načítá uzavřené pozice (obchody) za zadané časové období.

**Informace o API:**

* **Metoda:** `sugar.get_deals(period, from_date, to_date)`
* **Vrací:** Seznam objektů uzavřených pozic
* **Vrstva:** VYSOKÁ (MT5Sugar)

---

## Signatura metody

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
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
| `List` | Seznam objektů uzavřených pozic (prázdný seznam, pokud nejsou žádné obchody) |

---

## 🏛️ Základy

**Co dělá:**

- Načítá uzavřené pozice z historie
- Podporuje předdefinovaná období přes enum Period
- Vrací úplné podrobnosti pozic (ticket, symbol, profit, commission, swap atd.)
- Načítá až 10 000 pozic na požadavek

**Klíčové chování:**

- Používá positions_history (zahrnuje profit/commission/swap)
- Seřazeno vzestupně podle času otevření
- Vrací prázdný seznam, pokud nejsou žádné obchody
- Období CUSTOM vyžaduje from_date a to_date

---

## ⚡ Pod kapotou

```
MT5Sugar.get_deals()
    ↓ převádí období na datetime rozsah
MT5Sugar._get_period_range()
    ↓ volá
MT5Service.get_positions_history()
    ↓ volá
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ terminál MT5
```

**Řetězec volání:**

1. Sugar převádí enum Period na datetime rozsah
2. Sugar volá Service.get_positions_history() s rozsahem dat
3. Service předává dál na Account.positions_history()
4. Account odesílá gRPC požadavek do terminálu
5. Vrací seznam history_positions (až 10 000)

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## Pohodlné metody

Všechny tyto metody interně volají `get_deals()` s různými obdobími:

```python
# Dnešní obchody
deals = await sugar.get_deals_today()
# Totéž jako: await sugar.get_deals(Period.TODAY)

# Včerejší obchody
deals = await sugar.get_deals_yesterday()
# Totéž jako: await sugar.get_deals(Period.YESTERDAY)

# Obchody tohoto týdne (od pondělí do dneška)
deals = await sugar.get_deals_this_week()
# Totéž jako: await sugar.get_deals(Period.THIS_WEEK)

# Obchody tohoto měsíce
deals = await sugar.get_deals_this_month()
# Totéž jako: await sugar.get_deals(Period.THIS_MONTH)

# Vlastní rozsah dat
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# Totéž jako: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Kdy použít

**Použijte `get_deals()`, když:**

- Analyzujete historii obchodování
- Počítáte statistiky (úspěšnost, průměrný zisk atd.)
- Procházíte minulé obchody
- Vytváříte obchodní deník

**Nepoužívejte, když:**

- Potřebujete pouze celkový zisk (použijte `get_profit()`)
- Potřebujete aktuální otevřené pozice (použijte `get_open_positions()`)
- Potřebujete data v reálném čase (toto je historické)

---

## 🔗 Příklady

### Příklad 1: Dnešní obchody

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def todays_deals():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Získání dnešních obchodů
    deals = await sugar.get_deals(Period.TODAY)
    # Nebo: deals = await sugar.get_deals_today()

    print(f"Dnešní obchody: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"Zisk: ${deal.profit:.2f}")

# Výstup:
# Dnešní obchody: 5
# #123456: EURUSD 0.1 lots, Zisk: $12.50
# #123457: GBPUSD 0.05 lots, Zisk: -$3.20
```

### Příklad 2: Výkonnost tohoto týdne

```python
from datetime import date

async def weekly_performance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Získání obchodů tohoto týdne
    deals = await sugar.get_deals_this_week()

    if deals:
        # Výpočet statistik
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"Výkonnost tohoto týdne:")
        print(f"  Celkem obchodů: {total_trades}")
        print(f"  Úspěšnost: {win_rate:.1f}%")
        print(f"  Celkové P&L: ${total_profit:.2f}")
```

### Příklad 3: Analýza vlastního rozsahu dat

```python
from datetime import date

async def january_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Získání obchodů za leden 2024
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # Nebo: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # Analýza podle symbolu
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("Leden 2024 podle symbolu:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} obchodů, ${profit:.2f}")
```

---

## Časté chyby

**Chyba 1: Chybějící from_date/to_date pro období CUSTOM**
```python
# CHYBA: CUSTOM vyžaduje data
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**Řešení:** Pro CUSTOM vždy zadávejte data
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**Chyba 2: Předpoklad, že seznam není nikdy prázdný**
```python
# CHYBA: Spadne, pokud nejsou žádné obchody
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError, pokud je prázdný
```

**Řešení:** Zkontrolujte, zda je seznam prázdný
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("Dnes žádné obchody")
```

**Chyba 3: Překročení limitu 10 000 pozic**
```python
# Získání obchodů za celý rok
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# Vrací maximálně 10 000 pozic
```

**Řešení:** Rozdělte velká rozmezí dat
```python
# Pro velká rozmezí získávejte obchody po měsících
from datetime import date, timedelta

all_deals = []
start = date(2023, 1, 1)
end = date(2023, 12, 31)

current = start
while current <= end:
    month_end = min(current.replace(day=28) + timedelta(days=4), end)
    month_end = month_end.replace(day=1) - timedelta(days=1)

    deals = await sugar.get_deals(Period.CUSTOM, current, month_end)
    all_deals.extend(deals)

    current = month_end + timedelta(days=1)
```

---

## Tipy pro profíky

**Tip 1: Výpočet úspěšnosti**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"Úspěšnost: {win_rate:.1f}%")
```

**Tip 2: Nalezení nejlepšího/nejhoršího obchodu**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"Nejlepší obchod: #{best.ticket} ${best.profit:.2f}")
    print(f"Nejhorší obchod: #{worst.ticket} ${worst.profit:.2f}")
```

**Tip 3: Průměrný zisk na obchod**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"Průměr na obchod: ${avg_profit:.2f}")
```

---

## 📚 Viz také

- [get_profit](get_profit.md) - Získání celkového zisku za období
- [get_daily_stats](get_daily_stats.md) - Komplexní denní statistiky
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - Aktuální pozice

# Kunin ang Pang-araw-araw na Estadistika (`get_daily_stats`)

> **Metodong Sugar:** Bumubuo ng pang-araw-araw na ulat ng trade (bilang, volume, komisyon, net P&L).

**Impormasyon ng API:**

* **Metode:** `sugar.get_daily_stats(target_date)`
* **Ibinabalik:** `DailyStats` dataclass na may kumpletong estadistika
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | Hindi | `None` | Petsa ng estadistika (None = ngayong araw) |

---

## Halagang Ibinabalik

Ang `DailyStats` dataclass ay may mga field na ito:

| Field | Uri | Paglalarawan |
|-------|------|-------------|
| `date` | `date` | Petsa ng estadistikang ito |
| `deals_count` | `int` | Bilang ng nakasarang posisyon |
| `profit` | `float` | Kabuuang gross profit/loss |
| `commission` | `float` | Kabuuang commission na binayaran |
| `swap` | `float` | Kabuuang swap (rollover) |
| `volume` | `float` | Kabuuang volume na na-trade sa lot |

**Kinakalkulang field:**

- `net_profit = profit + commission + swap` (kalkulahin nang manual)

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Kinukuha ang lahat ng nakasarang posisyon sa tinukoy na araw
- Kinakalkula ang kumpletong estadistika
- Ibinabalik ang `DailyStats` object
- May breakdown ng commission at swap

**Mahahalagang asal:**

- Ngayong araw ang default kung walang petsa
- Hanggang 10,000 posisyon bawat request
- Kadalasang negatibo ang commission
- Puwedeng positibo o negatibo ang swap
- Nagbabalik pa rin ng stats kahit walang deal (lahat zero)

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.get_daily_stats()
    ↓ kino-convert ang petsa sa saklaw ng datetime
    ↓ tumatawag sa
MT5Service.get_positions_history()
    ↓ umiikot sa mga posisyon
    ↓ pinagsasama ang profit, commission, swap, volume
    ↓ nagbabalik ng DailyStats dataclass
```

**Kadena ng tawag:**

1. Kino-convert ng Sugar ang petsa sa saklaw ng datetime (00:00:00 hanggang 23:59:59)
2. Tinatawag ng Sugar ang `Service.get_positions_history()` para sa araw na iyon
3. Umiikot ang Sugar sa `history_positions`
4. Pinagsasama ng Sugar ang: profit, commission, swap, volume
5. Ibinabalik ang `DailyStats` dataclass na may resulta

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## Kailan Gamitin

**Gamitin ang `get_daily_stats()` kapag:**

- Kumpletong breakdown sa isang araw
- Subaybayan ang gastos sa commission
- I-analyze ang net profit pagkatapos ng fees
- Pang-araw-araw na ulat ng performance
- Pagsusuri ng volume

**Huwag gamitin kapag:**

- Gross profit lang (gamitin ang `get_profit()`)
- Detalye ng deal (gamitin ang `get_deals()`)
- Estadistika sa maraming araw (tawagin nang maraming beses)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Kumpletong Stats Ngayong Araw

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

    # Get today's statistics
    stats = await sugar.get_daily_stats()

    # Calculate net profit
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"Daily Report for {stats.date}:")
    print(f"  Trades: {stats.deals_count}")
    print(f"  Volume: {stats.volume} lots")
    print(f"  Gross Profit: ${stats.profit:.2f}")
    print(f"  Commission: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  Net Profit: ${net_profit:.2f}")

# Output:
# Daily Report for 2026-02-03:
#   Trades: 12
#   Volume: 1.5 lots
#   Gross Profit: $180.50
#   Commission: $-15.30
#   Swap: $-2.10
#   Net Profit: $163.10
```

### Halimbawa 2: Ihambing ang Maraming Araw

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

    # Get last 5 days
    print("Last 5 Days Performance:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} trades, "
              f"${net:+.2f} net P&L")

# Output:
# Last 5 Days Performance:
# 2026-02-03: 12 trades, $+163.10 net P&L
# 2026-02-02: 8 trades, $-45.20 net P&L
# 2026-02-01: 15 trades, $+220.50 net P&L
```

### Halimbawa 3: Pagsusuri ng Gastos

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
        # Calculate costs per trade
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"Cost Analysis:")
        print(f"  Average commission per trade: ${avg_commission:.2f}")
        print(f"  Total trading costs: ${total_costs:.2f}")
        print(f"  Costs as % of gross profit: {costs_pct:.1f}%")
```

---

## Karaniwang Mali

**Karaniwang Mali 1: Nakalimutang negatibo ang commission**
```python
stats = await sugar.get_daily_stats()

# ERROR: negatibo na ang commission, huwag ibawas muli
net_profit = stats.profit - stats.commission  # MALI!

# TAMA: negatibo ang commission, kaya idagdag ito
net_profit = stats.profit + stats.commission  # TAMA
```

**Karaniwang Mali 2: Hindi sinusuri ang deals_count**
```python
stats = await sugar.get_daily_stats()

# Kinakalkula ang average nang hindi sinusuri ang zero
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError kung walang deal
```

**Solusyon:** Laging suriin muna ang deals_count
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**Karaniwang Mali 3: Inaasahang may makasaysayang data**
```python
# Humihingi ng petsa bago pa umiral ang account
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# Nagbabalik ng puro zero, hindi error
```

**Solusyon:** Suriin kung may data
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("No trades on this date")
```

---

## Mga Tip

**Tip 1: Helper para sa net profit**
```python
def calculate_net(stats):
    """Kalkulahin ang net profit mula sa DailyStats."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"Net profit: ${net:.2f}")
```

**Tip 2: Lingguhang buod**
```python
from datetime import date, timedelta

async def weekly_summary():
    """Pagsama-samahin ang lingguhang estadistika."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # Kunin ang huling 7 araw
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"Weekly Summary:")
    print(f"  Total trades: {total_deals}")
    print(f"  Total volume: {total_volume} lots")
    print(f"  Net profit: ${net_profit:.2f}")
```

**Tip 3: Kalkulasyon ng profit factor**
```python
async def profit_factor():
    """Kalkulahin ang profit factor (gross profit / gross loss)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # Kunin ang buwang ito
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
        print("No losing trades")
```

---

## 📚 Tingnan Din

- [get_deals](get_deals.md) — kunin ang historical deals
- [get_profit](get_profit.md) — gross profit sa panahon
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) — floating profit

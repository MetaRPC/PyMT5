# Kunin ang Makasaysayang Deals (`get_deals`)

> **Metodong Sugar:** Kumukuha ng listahan ng historical deals sa napiling panahon.

**Impormasyon ng API:**

* **Metode:** `sugar.get_deals(period, from_date, to_date)`
* **Ibinabalik:** Listahan ng mga nakasarang posisyon
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | Hindi | `Period.TODAY` | Time period enum (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | Hindi | `None` | Start date (required if period=CUSTOM) |
| `to_date` | `Optional[date]` | Hindi | `None` | End date (required if period=CUSTOM) |

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `List` | Listahan ng mga nakasarang posisyon (walang laman na list kung walang deal) |

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Kinukuha ang nakasarang posisyon mula sa history
- Sinusuportahan ang predefined period sa pamamagitan ng `Period` enum
- Buong detalye ng posisyon (ticket, symbol, profit, commission, swap, atbp.)
- Hanggang 10,000 posisyon bawat request

**Mahahalagang asal:**

- Gumagamit ng `positions_history` (may profit/commission/swap)
- Naka-sort ayon sa oras ng pagbukas (pataas)
- Walang laman na list kung walang deal
- Kailangan ang `from_date` at `to_date` kapag `CUSTOM`

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.get_deals()
    ↓ kino-convert ang period sa saklaw ng datetime
MT5Sugar._get_period_range()
    ↓ tumatawag sa
MT5Service.get_positions_history()
    ↓ tumatawag sa
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ MT5 Terminal
```

**Kadena ng tawag:**

1. Kino-convert ng Sugar ang `Period` enum sa saklaw ng datetime
2. Tinatawag ng Sugar ang `Service.get_positions_history()` na may saklaw ng petsa
3. Ipinapasa ng Service sa `Account.positions_history()`
4. Nagpapadala ang Account ng gRPC request sa terminal
5. Ibinabalik ang listahan ng `history_positions` (hanggang 10,000)

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## Mga Convenience Method

Lahat ng metode sa ibaba ay tumatawag sa `get_deals()` na may iba't ibang period:

```python
# Mga deal ngayong araw
deals = await sugar.get_deals_today()
# Katulad ng: await sugar.get_deals(Period.TODAY)

# Mga deal kahapon
deals = await sugar.get_deals_yesterday()
# Katulad ng: await sugar.get_deals(Period.YESTERDAY)

# Mga deal ngayong linggo (Lunes hanggang ngayon)
deals = await sugar.get_deals_this_week()
# Katulad ng: await sugar.get_deals(Period.THIS_WEEK)

# Mga deal ngayong buwan
deals = await sugar.get_deals_this_month()
# Katulad ng: await sugar.get_deals(Period.THIS_MONTH)

# Custom na saklaw ng petsa
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# Katulad ng: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Kailan Gamitin

**Gamitin ang `get_deals()` kapag:**

- Pag-analyze ng trading history
- Kinakalkula ang estadistika (win rate, avg profit, atbp.)
- Pagrepaso sa mga nakaraang trade
- Pagbuo ng trading journal

**Huwag gamitin kapag:**

- Kabuuang kita lang (gamitin ang `get_profit()`)
- Kasalukuyang bukas na posisyon (gamitin ang `get_open_positions()`)
- Real-time data (makasaysayan ito)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Mga Deal Ngayong Araw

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

    # Get today's deals
    deals = await sugar.get_deals(Period.TODAY)
    # Or: deals = await sugar.get_deals_today()

    print(f"Today's deals: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"Profit: ${deal.profit:.2f}")

# Output:
# Mga deal ngayong araw: 5
# #123456: EURUSD 0.1 lots, Profit: $12.50
# #123457: GBPUSD 0.05 lots, Profit: -$3.20
```

### Halimbawa 2: Performance Ngayong Linggo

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

    # Get this week's deals
    deals = await sugar.get_deals_this_week()

    if deals:
        # Calculate statistics
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"This Week's Performance:")
        print(f"  Total trades: {total_trades}")
        print(f"  Win rate: {win_rate:.1f}%")
        print(f"  Total P&L: ${total_profit:.2f}")
```

### Halimbawa 3: Pagsusuri sa Custom na Petsa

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

    # Get January 2024 deals
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # Or: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # Analyze by symbol
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("January 2024 by Symbol:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} trades, ${profit:.2f}")
```

---

## Karaniwang Mali

**Karaniwang Mali 1: Kulang ang from_date/to_date para sa CUSTOM na period**
```python
# ERROR: kailangan ang mga petsa para sa CUSTOM
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**Solusyon:** Laging magbigay ng petsa para sa CUSTOM
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**Karaniwang Mali 2: Inaakalang hindi kailanman walang laman ang list**
```python
# ERROR: mag-crash kung walang deal
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError kung walang laman
```

**Solusyon:** Suriin kung walang laman ang list
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("No deals today")
```

**Karaniwang Mali 3: Lumampas sa limit na 10,000 posisyon**
```python
# Kunin ang mga deal para sa buong taon
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# Pinakamataas na 10,000 posisyon ang ibinabalik
```

**Solusyon:** Hatiin ang malalaking saklaw ng petsa
```python
# Kunin ang mga deal buwan-buwan para sa malawak na saklaw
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

## Mga Tip

**Tip 1: Kalkulahin ang win rate**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"Win rate: {win_rate:.1f}%")
```

**Tip 2: Hanapin ang pinakamahusay/pinakamasamang trade**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"Best trade: #{best.ticket} ${best.profit:.2f}")
    print(f"Worst trade: #{worst.ticket} ${worst.profit:.2f}")
```

**Tip 3: Average na kita bawat trade**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"Average per trade: ${avg_profit:.2f}")
```

---

## 📚 Tingnan Din

- [get_profit](get_profit.md) — kabuuang kita sa panahon
- [get_daily_stats](get_daily_stats.md) — kumpletong pang-araw-araw na estadistika
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) — kasalukuyang posisyon

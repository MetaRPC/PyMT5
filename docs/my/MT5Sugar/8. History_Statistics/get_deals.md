# သမိုင်း deal ယူခြင်း (`get_deals`)

> **Sugar မက်သဒ်:** သတ်မှတ် ကာလ အတွက် ပိတ်ပြီးသား position (deal) တွေ ကို ယူတယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_deals(period, from_date, to_date)`
* **ပြန်လာတဲ့ တန်ဖိုး:** ပိတ်ပြီးသား position object စာရင်း
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | မဟုတ် | `Period.TODAY` | အချိန် ကာလ enum (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | မဟုတ် | `None` | စတင် ရက် (period=CUSTOM ဆိုရင် လိုတယ်) |
| `to_date` | `Optional[date]` | မဟုတ် | `None` | ဆုံး ရက် (period=CUSTOM ဆိုရင် လိုတယ်) |

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `List` | ပိတ်ပြီးသား position object စာရင်း (deal မရှိရင် ဗလာ စာရင်း) |

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- သမိုင်း ကနေ ပိတ်ပြီးသား position တွေ ယူတယ်
- Period enum နဲ့ ကြိုသတ်မှတ် ကာလ တွေ သုံးလို့ ရတယ်
- position အသေးစိတ် အပြည့် ပြန်တယ် (ticket, symbol, အမြတ်, ကော်မရှင်, swap စသည်)
- တောင်းဆိုမှု တစ်ခု မှာ position 10,000 အထိ ယူတယ်

**အဓိက လုပ်ပုံ:**

- positions_history သုံးတယ် (အမြတ်/ကော်မရှင်/swap ပါ)
- ဖွင့်ချိန် အစဉ် တက် နဲ့ စီတယ်
- deal မရှိရင် ဗလာ စာရင်း ပြန်တယ်
- CUSTOM ကာလ ဆိုရင် from_date နဲ့ to_date လိုတယ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.get_deals()
    ↓ converts period to datetime range
MT5Sugar._get_period_range()
    ↓ calls
MT5Service.get_positions_history()
    ↓ calls
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ MT5 Terminal
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က Period enum ကို datetime အပိုင်းအခြား ပြောင်းတယ်
2. Sugar က ရက် အပိုင်းအခြား နဲ့ Service.get_positions_history() ခေါ်တယ်
3. Service က Account.positions_history() ဆီ ပို့တယ်
4. Account က terminal ဆီ gRPC တောင်းဆိုမှု ပို့တယ်
5. history_positions စာရင်း ပြန်တယ် (10,000 အထိ)

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## အဆင်ပြေ မက်သဒ်

ဒီ မက်သဒ် အားလုံး က အတွင်းမှာ `get_deals()` ကို ကာလ မတူအောင် ခေါ်တယ်:

```python
# ဒီနေ့ deal
deals = await sugar.get_deals_today()
# အတူတူ: await sugar.get_deals(Period.TODAY)

# မနေ့ deal
deals = await sugar.get_deals_yesterday()
# အတူတူ: await sugar.get_deals(Period.YESTERDAY)

# ဒီအပတ် deal (တနင်္လာ ကနေ ဒီနေ့)
deals = await sugar.get_deals_this_week()
# အတူတူ: await sugar.get_deals(Period.THIS_WEEK)

# ဒီလ deal
deals = await sugar.get_deals_this_month()
# အတူတူ: await sugar.get_deals(Period.THIS_MONTH)

# ကိုယ်တိုင် ရက်ပိုင်း
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# အတူတူ: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## ဘယ်အချိန် သုံးမလဲ

**`get_deals()` ကို ဒီအချိန် သုံးပါ:**

- အရောင်းအဝယ် သမိုင်း လေ့လာ
- စာရင်း တွက် (အနိုင် နှုန်း, ပျမ်းမျှ အမြတ် စသည်)
- အရင် အရောင်းအဝယ် ပြန်ကြည့်
- အရောင်းအဝယ် မှတ်တမ်း ဆောက်

**မသုံးပါနဲ့:**

- အမြတ် စုစုပေါင်း ပဲ လို (`get_profit()` သုံးပါ)
- လက်ရှိ ဖွင့်ထားတဲ့ position လို (`get_open_positions()` သုံးပါ)
- ချက်ချင်း ရောက်လာတဲ့ ဒေတာ လို (ဒါက သမိုင်း ဒေတာ)

---

## 🔗 ဥပမာ

### ဥပမာ 1: ဒီနေ့ ရဲ့ deal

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

    # ဒီနေ့ deal ယူ
    deals = await sugar.get_deals(Period.TODAY)
    # ဒါမှမဟုတ်: deals = await sugar.get_deals_today()

    print(f"ဒီနေ့ deal: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"အမြတ်: ${deal.profit:.2f}")

# Output:
# ဒီနေ့ deal: 5
# #123456: EURUSD 0.1 lots, အမြတ်: $12.50
# #123457: GBPUSD 0.05 lots, အမြတ်: -$3.20
```

### ဥပမာ 2: ဒီအပတ် ရဲ့ ရလဒ်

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

    # ဒီအပတ် deal ယူ
    deals = await sugar.get_deals_this_week()

    if deals:
        # စာရင်း တွက်
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"ဒီအပတ် စွမ်းဆောင်ရည်:")
        print(f"  အရောင်းအဝယ် စုစုပေါင်း: {total_trades}")
        print(f"  အနိုင်နှုန်း: {win_rate:.1f}%")
        print(f"  အမြတ်/အရှုံး စုစုပေါင်း: ${total_profit:.2f}")
```

### ဥပမာ 3: ကိုယ်တိုင် သတ်မှတ် ရက် အပိုင်းအခြား လေ့လာ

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

    # 2024 ဇန်နဝါရီ deal ယူ
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # ဒါမှမဟုတ်: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # symbol အလိုက် ကြည့်
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("2024 ဇန်နဝါရီ symbol အလိုက်:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: အရောင်းအဝယ် {len(symbol_deals)}, ${profit:.2f}")
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: CUSTOM ကာလ အတွက် from_date/to_date မပါ**
```python
# အမှား: CUSTOM ဆို ရက် လိုတယ်
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # CUSTOM အတွက် from_date နဲ့ to_date လိုတယ်
```

**ဖြေရှင်းနည်း:** CUSTOM ဆိုရင် ရက် တွေ အမြဲ ပေးပါ
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**အမှား 2: စာရင်း ဗလာ မဖြစ်ဘူး လို့ ယူဆ**
```python
# အမှား: deal မရှိရင် ပျက်
deals = await sugar.get_deals_today()
first_deal = deals[0]  # အလွတ် ဆိုရင် IndexError
```

**ဖြေရှင်းနည်း:** စာရင်း ဗလာ ဖြစ်မဖြစ် စစ်ပါ
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("ဒီနေ့ deal မရှိ")
```

**အမှား 3: position 10,000 ကန့်သတ် ကျော်**
```python
# တစ်နှစ်လုံး deal ယူ
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# အများဆုံး position 10,000 ပြန်
```

**ဖြေရှင်းနည်း:** ရက် အပိုင်းအခြား ကြီး ကို ခွဲပါ
```python
# ကြာတဲ့ ကာလ ဆိုရင် လ တစ်လ ခွဲပြီး ယူ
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

## အကြံပြုချက်

**အကြံ 1: အနိုင် နှုန်း တွက်**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"အနိုင်နှုန်း: {win_rate:.1f}%")
```

**အကြံ 2: အကောင်းဆုံး/အဆိုးဆုံး အရောင်းအဝယ် ရှာ**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"အကောင်းဆုံး အရောင်းအဝယ်: #{best.ticket} ${best.profit:.2f}")
    print(f"အဆိုးဆုံး အရောင်းအဝယ်: #{worst.ticket} ${worst.profit:.2f}")
```

**အကြံ 3: အရောင်းအဝယ် တစ်ခု ချင်း ပျမ်းမျှ အမြတ်**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"အရောင်းအဝယ် တစ်ခု ပျမ်းမျှ: ${avg_profit:.2f}")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_profit](get_profit.md) - ကာလ အတွက် အမြတ် စုစုပေါင်း ယူ
- [get_daily_stats](get_daily_stats.md) - နေ့စဉ် စာရင်း အပြည့်
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - လက်ရှိ position

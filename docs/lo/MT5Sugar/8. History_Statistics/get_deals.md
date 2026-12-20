# ດຶງ Deal ຈາກປະຫວັດ (`get_deals`)

> **Sugar method:** ດຶງ position ທີ່ປິດແລ້ວ (deal) ຕາມຊ່ວງເວລາທີ່ລະບຸ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_deals(period, from_date, to_date)`
* **ຄ່າທີ່ສົ່ງກັບ:** list ຂອງ object position ທີ່ປິດແລ້ວ
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບເມທອດ

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | ບໍ່ | `Period.TODAY` | enum ສຳລັບເລືອກຊ່ວງເວລາ (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | ບໍ່ | `None` | ວັນເລີ່ມ (ຈຳເປັນຖ້າ period=CUSTOM) |
| `to_date` | `Optional[date]` | ບໍ່ | `None` | ວັນສິ້ນສຸດ (ຈຳເປັນຖ້າ period=CUSTOM) |

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|------|-------------|
| `List` | list ຂອງ object position ທີ່ປິດແລ້ວ (ຖ້າບໍ່ມີ deal ຈະເປັນ list ວ່າງ) |

---

## 🏛️ ສິ່ງສຳຄັນ

**ໜ້າທີ່:**

- ດຶງ position ທີ່ປິດແລ້ວຈາກປະຫວັດ
- ຮອງຮັບຊ່ວງເວລາທີ່ກຳນົດໄວ້ຜ່ານ enum Period
- ສົ່ງລາຍລະອຽດ position ຄົບຖ້ວນ (ticket, symbol, profit, commission, swap, ແລະອື່ນໆ)
- ດຶງ position ໄດ້ສູງສຸດ 10,000 ລາຍການຕໍ່ request

**ພຶດຕິກຳຫຼັກ:**

- ໃຊ້ positions_history (ມີ profit/commission/swap)
- ຈັດລຽງຕາມເວລາເປີດຈາກເກົ່າໄປໃໝ່
- ສົ່ງ list ວ່າງກັບຖ້າບໍ່ມີ deal
- period=CUSTOM ຕ້ອງລະບຸ from_date ແລະ to_date

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.get_deals()
    ↓ ແປງ period ເປັນຊ່ວງ datetime
MT5Sugar._get_period_range()
    ↓ ເອີ້ນ
MT5Service.get_positions_history()
    ↓ ເອີ້ນ
MT5Account.positions_history()
    ↓ protobuf ຜ່ານ gRPC
AccountHelperService.PositionsHistory()
    ↓ MT5 Terminal
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ແປງ enum Period ເປັນຊ່ວງ datetime
2. Sugar ເອີ້ນ Service.get_positions_history() ພ້ອມຊ່ວງວັນທີ
3. Service ສົ່ງຕໍ່ໄປຫາ Account.positions_history()
4. Account ສົ່ງ gRPC request ໄປຫາ terminal
5. ສົ່ງ list ຂອງ history_positions (ສູງສຸດ 10,000 ລາຍການ) ກັບ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## Method ທີ່ເອີ້ນໃຊ້ສະດວກ

Method ເຫຼົ່ານີ້ເອີ້ນ `get_deals()` ໂດຍກຳນົດ period ແຕກຕ່າງກັນ:

```python
# deal ມື້ນີ້
deals = await sugar.get_deals_today()
# ເທົ່າກັບ: await sugar.get_deals(Period.TODAY)

# deal ມື້ວານ
deals = await sugar.get_deals_yesterday()
# ເທົ່າກັບ: await sugar.get_deals(Period.YESTERDAY)

# deal ອາທິດນີ້ (ວັນຈັນຮອດມື້ນີ້)
deals = await sugar.get_deals_this_week()
# ເທົ່າກັບ: await sugar.get_deals(Period.THIS_WEEK)

# deal ເດືອນນີ້
deals = await sugar.get_deals_this_month()
# ເທົ່າກັບ: await sugar.get_deals(Period.THIS_MONTH)

# ກຳນົດຊ່ວງວັນທີເອງ
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# ເທົ່າກັບ: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `get_deals()` ເມື່ອ:**

- ວິເຄາະປະຫວັດການເທຣດ
- ຄຳນວນສະຖິຕິ (ອັດຕາຊະນະ, ກຳໄລສະເລ່ຍ ແລະອື່ນໆ)
- ກວດທົບທວນການເທຣດທີ່ຜ່ານມາ
- ສ້າງບັນທຶກການເທຣດ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການພຽງຍອດກຳໄລ (ໃຊ້ `get_profit()`)
- ຕ້ອງການ position ທີ່ເປີດຢູ່ຕອນນີ້ (ໃຊ້ `get_open_positions()`)
- ຕ້ອງການຂໍ້ມູນ real-time (method ນີ້ໃຫ້ຂໍ້ມູນປະຫວັດ)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: deal ຂອງມື້ນີ້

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

    # ດຶງ deal ຂອງມື້ນີ້
    deals = await sugar.get_deals(Period.TODAY)
    # ຫຼື: deals = await sugar.get_deals_today()

    print(f"deal ຂອງມື້ນີ້: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lot, "
              f"ກຳໄລ: ${deal.profit:.2f}")

# ຜົນລັບ:
# deal ຂອງມື້ນີ້: 5
# #123456: EURUSD 0.1 lot, ກຳໄລ: $12.50
# #123457: GBPUSD 0.05 lot, ກຳໄລ: -$3.20
```

### ຕົວຢ່າງ 2: ຜົນການເທຣດອາທິດນີ້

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

    # ດຶງ deal ຂອງອາທິດນີ້
    deals = await sugar.get_deals_this_week()

    if deals:
        # ຄຳນວນສະຖິຕິ
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"ຜົນການເທຣດອາທິດນີ້:")
        print(f"  ຈຳນວນການເທຣດລວມ: {total_trades}")
        print(f"  ອັດຕາຊະນະ: {win_rate:.1f}%")
        print(f"  P&L ລວມ: ${total_profit:.2f}")
```

### ຕົວຢ່າງ 3: ວິເຄາະຊ່ວງວັນທີທີ່ກຳນົດເອງ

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

    # ດຶງ deal ຂອງເດືອນມັງກອນ 2024
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # ຫຼື: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # ວິເຄາະແຍກຕາມ symbol
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("ຜົນຂອງແຕ່ລະ symbol ໃນເດືອນມັງກອນ 2024:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} ລາຍການ, ${profit:.2f}")
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ບໍ່ລະບຸ from_date/to_date ເມື່ອໃຊ້ CUSTOM**
```python
# ERROR: CUSTOM ຕ້ອງລະບຸວັນທີ
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # ສະແດງຂໍ້ຄວາມ error ຈິງຈາກ exception
```

**ວິທີແກ້:** ລະບຸວັນທີສະເໝີເມື່ອໃຊ້ CUSTOM
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**ຂໍ້ຜິດພາດ 2: ຄິດວ່າ list ຈະບໍ່ວ່າງ**
```python
# ERROR: ໂປຣແກຣມຈະຂັດຂ້ອງຖ້າບໍ່ມີ deal
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError ຖ້າ list ວ່າງ
```

**ວິທີແກ້:** ກວດວ່າ list ວ່າງຫຼືບໍ່
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("ມື້ນີ້ບໍ່ມີ deal")
```

**ຂໍ້ຜິດພາດ 3: ເກີນຂີດຈຳກັດ 10,000 position**
```python
# ດຶງ deal ຕະຫຼອດທັງປີ
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# ສົ່ງຄືນໄດ້ສູງສຸດ 10,000 position
```

**ວິທີແກ້:** ແບ່ງຊ່ວງວັນທີທີ່ຍາວອອກເປັນຊ່ວງຍ່ອຍ
```python
# ຖ້າຊ່ວງວັນທີກວ້າງ ໃຫ້ດຶງ deal ແຍກເປັນລາຍເດືອນ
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

## ເຄັດລັບ

**ເຄັດລັບ 1: ຄຳນວນອັດຕາຊະນະ**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"ອັດຕາຊະນະ: {win_rate:.1f}%")
```

**ເຄັດລັບ 2: ຊອກຫາການເທຣດທີ່ກຳໄລດີ/ຂາດທຶນຫຼາຍສຸດ**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"ການເທຣດທີ່ກຳໄລດີສຸດ: #{best.ticket} ${best.profit:.2f}")
    print(f"ການເທຣດທີ່ຂາດທຶນຫຼາຍສຸດ: #{worst.ticket} ${worst.profit:.2f}")
```

**ເຄັດລັບ 3: ຄຳນວນກຳໄລສະເລ່ຍຕໍ່ການເທຣດ**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"ຄ່າສະເລ່ຍຕໍ່ການເທຣດ: ${avg_profit:.2f}")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_profit](get_profit.md) - ດຶງກຳໄລລວມຕາມຊ່ວງເວລາ
- [get_daily_stats](get_daily_stats.md) - ສະຖິຕິລາຍວັນແບບຄົບຖ້ວນ
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - position ທີ່ເປີດຢູ່ຕອນນີ້

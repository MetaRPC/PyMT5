# ດຶງກຳໄລຈາກປະຫວັດ (`get_profit`)

> **Sugar method:** ຄຳນວນກຳໄລ/ຂາດທຶນທີ່ຮັບຮູ້ແລ້ວລວມຕາມຊ່ວງເວລາທີ່ລະບຸ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_profit(period, from_date, to_date)`
* **ຄ່າທີ່ສົ່ງກັບ:** ກຳໄລລວມເປັນ float
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບເມທອດ

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | ບໍ່ | `Period.TODAY` | enum ລະບຸຊ່ວງເວລາ (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | ບໍ່ | `None` | ວັນເລີ່ມ (ຈຳເປັນຖ້າ period=CUSTOM) |
| `to_date` | `Optional[date]` | ບໍ່ | `None` | ວັນສິ້ນສຸດ (ຈຳເປັນຖ້າ period=CUSTOM) |

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|------|-------------|
| `float` | ກຳໄລ/ຂາດທຶນທີ່ຮັບຮູ້ແລ້ວລວມໃນສະກຸນເງິນບັນຊີ (ຄ່າບວກ = ກຳໄລ, ຄ່າລົບ = ຂາດທຶນ) |

---

## 🏛️ ສິ່ງສຳຄັນ

**ໜ້າທີ່:**

- ດຶງ position ທີ່ປິດແລ້ວໃນຊ່ວງເວລານັ້ນ
- ລວມຄ່າ profit ຂອງ deal ທັງໝົດ
- ສົ່ງຍອດ P&L ທີ່ຮັບຮູ້ແລ້ວກັບ
- ສົ່ງ 0.0 ກັບຖ້າບໍ່ມີ deal

**ພຶດຕິກຳຫຼັກ:**

- ນັບສະເພາະ position ທີ່ປິດແລ້ວ (realized profit)
- ລວມທັງກຳໄລ ແລະຂາດທຶນ
- ບໍ່ໄດ້ຫັກ commission/swap (ໃຊ້ `get_daily_stats` ເພື່ອຫາຍອດສຸດທິ)
- ສົ່ງ 0.0 ກັບຖ້າບໍ່ມີ deal (ບໍ່ແມ່ນ None)

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.get_profit()
    ↓ ເອີ້ນ
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ ລວມ order.profit ຂອງ deal ທັງໝົດ
    ↓ ສົ່ງຍອດລວມກັບ
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ເອີ້ນ get_deals() ເພື່ອດຶງ position
2. Sugar ລວມຄ່າ order.profit ຈາກ position ທັງໝົດ
3. ສົ່ງຍອດລວມກັບ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- ເອີ້ນ get_deals: `src/pymt5/mt5_sugar.py:1437`

---

## Method ທີ່ເອີ້ນໃຊ້ສະດວກ

Method ເຫຼົ່ານີ້ເອີ້ນ `get_profit()` ໂດຍກຳນົດ period ແຕກຕ່າງກັນ:

```python
# ກຳໄລມື້ນີ້
profit = await sugar.get_profit_today()
# ເທົ່າກັບ: await sugar.get_profit(Period.TODAY)

# ກຳໄລອາທິດນີ້ (ວັນຈັນຮອດມື້ນີ້)
profit = await sugar.get_profit_this_week()
# ເທົ່າກັບ: await sugar.get_profit(Period.THIS_WEEK)

# ກຳໄລເດືອນນີ້
profit = await sugar.get_profit_this_month()
# ເທົ່າກັບ: await sugar.get_profit(Period.THIS_MONTH)

# ຊ່ວງວັນທີທີ່ກຳນົດເອງ
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `get_profit()` ເມື່ອ:**

- ກວດກຳໄລຂອງຊ່ວງເວລາຢ່າງໄວ
- ຕິດຕາມຜົນການເທຣດປະຈຳວັນ/ອາທິດ/ເດືອນ
- ປຽບທຽບກຳໄລລະຫວ່າງຊ່ວງເວລາ
- ຈັດເຮັດລາຍງານຜົນການເທຣດ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການລາຍລະອຽດ deal (ໃຊ້ `get_deals()`)
- ຕ້ອງການແຍກລາຍການ commission/swap (ໃຊ້ `get_daily_stats()`)
- ຕ້ອງການກຳໄລລອຍຕົວ (ໃຊ້ `get_total_profit()`)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ຜົນການເທຣດມື້ນີ້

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

    # ດຶງກຳໄລມື້ນີ້
    profit = await sugar.get_profit(Period.TODAY)
    # ຫຼື: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"ກຳໄລມື້ນີ້: ${profit:.2f}")
    elif profit < 0:
        print(f"ຂາດທຶນມື້ນີ້: ${abs(profit):.2f}")
    else:
        print("ບໍ່ມີກຳໄລ/ຂາດທຶນ ຫຼືບໍ່ມີການເທຣດມື້ນີ້")

# ຜົນລັບ:
# ກຳໄລມື້ນີ້: $125.50
```

### ຕົວຢ່າງ 2: ຕິດຕາມຜົນປະຈຳອາທິດ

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

    # ດຶງກຳໄລອາທິດນີ້
    weekly = await sugar.get_profit_this_week()

    # ດຶງຍອດເງິນເພື່ອຄຳນວນເປັນເປີເຊັນ
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"ຜົນການເທຣດອາທິດນີ້:")
    print(f"  ກຳໄລ: ${weekly:.2f}")
    print(f"  ຜົນຕອບແທນ: {weekly_pct:+.2f}%")
```

### ຕົວຢ່າງ 3: ປຽບທຽບລາຍເດືອນ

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

    # ປຽບທຽບສາມເດືອນຜ່ານມາ
    months = [
        ("ມັງກອນ", date(2024, 1, 1), date(2024, 1, 31)),
        ("ກຸມພາ", date(2024, 2, 1), date(2024, 2, 29)),
        ("ມີນາ", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("ຜົນການເທຣດລາຍເດືອນ:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# ຜົນລັບ:
# ຜົນການເທຣດລາຍເດືອນ:
#   ມັງກອນ: $+250.30
#   ກຸມພາ: $-45.20
#   ມີນາ: $+180.50
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ສັບສົນກຳໄລທີ່ປິດແລ້ວກັບກຳໄລລອຍຕົວ**
```python
# get_profit() = ກຳໄລທີ່ຮັບຮູ້ແລ້ວ (position ທີ່ປິດແລ້ວ)
realized = await sugar.get_profit_today()

# get_total_profit() = ກຳໄລລອຍຕົວ (position ທີ່ເປີດຢູ່)
floating = await sugar.get_total_profit()

# ສອງຄ່ານີ້ບໍ່ຄືກັນ!
print(f"ກຳໄລທີ່ຮັບຮູ້ແລ້ວ: ${realized:.2f}")
print(f"ກຳໄລລອຍຕົວ: ${floating:.2f}")
```

**ຂໍ້ຜິດພາດ 2: ຄາດວ່າຈະໄດ້ None ແທນ 0**
```python
# ສົ່ງ 0.0 ກັບຖ້າບໍ່ມີການເທຣດ, ບໍ່ແມ່ນ None
profit = await sugar.get_profit_today()

if profit:  # 0.0 ຖືເປັນ False ໃນເງື່ອນໄຂ ແຕ່ເປັນຄ່າທີ່ຖືກຕ້ອງ
    print("ມີກຳໄລ/ຂາດທຶນ")
```

**ວິທີແກ້:** ປຽບທຽບຄ່າໂດຍກົງ
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"ກຳໄລ: ${profit:.2f}")
elif profit < 0:
    print(f"ຂາດທຶນ: ${abs(profit):.2f}")
else:
    print("ບໍ່ມີການເທຣດ ຫຼືບໍ່ມີກຳໄລ/ຂາດທຶນ")
```

**ຂໍ້ຜິດພາດ 3: ບໍ່ຄິດໄລ່ commission/swap**
```python
# get_profit() ລວມສະເພາະຄ່າ order.profit
# ບໍ່ໄດ້ຫັກ commission ແລະ swap ແຍກຕ່າງຫາກ
profit = await sugar.get_profit_today()
# ນີ້ແມ່ນກຳໄລກ່ອນຫັກຄ່າໃຊ້ຈ່າຍ ບໍ່ແມ່ນກຳໄລສຸດທິ
```

**ວິທີແກ້:** ໃຊ້ get_daily_stats ເພື່ອເບິ່ງລາຍການແຍກ
```python
stats = await sugar.get_daily_stats()
print(f"ກຳໄລກ່ອນຫັກຄ່າໃຊ້ຈ່າຍ: ${stats.total_profit:.2f}")
print(f"ຄ່າ commission: ${stats.total_commission:.2f}")
print(f"ຄ່າ swap: ${stats.total_swap:.2f}")
print(f"ກຳໄລສຸດທິ: ${stats.net_profit:.2f}")
```

---

## ເຄັດລັບ

**ເຄັດລັບ 1: ກຳນົດເປົ້າກຳໄລລາຍວັນ**
```python
# ກຳນົດເປົ້າກຳໄລປະຈຳວັນ
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"ບັນລຸເປົ້າແລ້ວ: ${profit:.2f}")

    # ຢຸດເທຣດສຳລັບມື້ນີ້
    await sugar.close_all_positions()
```

**ເຄັດລັບ 2: ປຽບທຽບມື້ນີ້ກັບມື້ວານ**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"ມື້ນີ້: ${today:.2f}")
print(f"ມື້ວານ: ${yesterday:.2f}")
print(f"ການປ່ຽນແປງ: ${change:+.2f}")
```

**ເຄັດລັບ 3: ກຳໄລສະເລ່ຍແຍກຕາມມື້ໃນອາທິດ**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """ຄຳນວນກຳໄລສະເລ່ຍແຍກຕາມມື້ໃນອາທິດ."""
    from collections import defaultdict

    # ດຶງຂໍ້ມູນຂອງເດືອນຜ່ານມາ
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=ຈັນ, 6=ອາທິດ
        by_weekday[weekday].append(deal.profit)

    days = ['ຈັນ', 'ອັງຄານ', 'ພຸດ', 'ພະຫັດ', 'ສຸກ', 'ເສົາ', 'ອາທິດ']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ${avg:.2f} ສະເລ່ຍ")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_deals](get_deals.md) - ດຶງ deal ຈາກປະຫວັດ
- [get_daily_stats](get_daily_stats.md) - ສະຖິຕິລາຍວັນພ້ອມລາຍການ commission/swap
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - ກຳໄລລອຍຕົວ (position ທີ່ເປີດຢູ່)

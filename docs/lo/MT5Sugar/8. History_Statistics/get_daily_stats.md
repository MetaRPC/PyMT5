# ດຶງສະຖິຕິລາຍວັນ (`get_daily_stats`)

> **Sugar method:** ສົ່ງສະຖິຕິການເທຣດຂອງວັນທີ່ລະບຸຢ່າງຄົບຖ້ວນ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_daily_stats(target_date)`
* **ຄ່າທີ່ສົ່ງກັບ:** `DailyStats` dataclass ທີ່ມີສະຖິຕິຄົບຖ້ວນ
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບເມທອດ

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | ບໍ່ | `None` | ວັນທີທີ່ຈະດຶງສະຖິຕິ (None = ມື້ນີ້) |

---

## ຄ່າທີ່ສົ່ງກັບ

`DailyStats` dataclass ມີ field ດັ່ງຕໍ່ໄປນີ້:

| ຟິວ | ປະເພດ | ຄຳອະທິບາຍ |
|-------|------|-------------|
| `date` | `date` | ວັນທີຂອງສະຖິຕິນີ້ |
| `deals_count` | `int` | ຈຳນວນ position ທີ່ປິດແລ້ວ |
| `profit` | `float` | ກຳໄລ/ຂາດທຶນລວມກ່ອນຫັກຄ່າໃຊ້ຈ່າຍ |
| `commission` | `float` | ຄ່າ commission ທີ່ຈ່າຍລວມ |
| `swap` | `float` | ຄ່າ swap (ດອກເບ້ຍຂ້າມຄືນ) ລວມ |
| `volume` | `float` | ປະລິມານການເທຣດລວມເປັນ lot |

**Field ທີ່ຄຳນວນເອງ:**

- `net_profit = profit + commission + swap` (ຄຳນວນເອງ)

---

## 🏛️ ສິ່ງສຳຄັນ

**ໜ້າທີ່:**

- ດຶງ position ທີ່ປິດແລ້ວທັງໝົດຂອງມື້ທີ່ລະບຸ
- ຄຳນວນສະຖິຕິຢ່າງຄົບຖ້ວນ
- ສົ່ງ object DailyStats ທີ່ຈັດໂຄງສ້າງແລ້ວກັບ
- ມີລາຍການ commission ແລະ swap ແຍກຊັດເຈນ

**ພຶດຕິກຳຫຼັກ:**

- ໃຊ້ວັນນີ້ເປັນຄ່າເລີ່ມຕົ້ນ ຖ້າບໍ່ລະບຸວັນທີ
- ດຶງ position ໄດ້ສູງສຸດ 10,000 ລາຍການ
- commission ສ່ວນໃຫຍ່ເປັນຄ່າລົບ
- swap ເປັນຄ່າບວກຫຼືລົບກໍໄດ້
- ສົ່ງສະຖິຕິກັບເຖິງຈະບໍ່ມີ deal (ທຸກຄ່າເປັນສູນ)

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.get_daily_stats()
    ↓ ແປງ date ເປັນຊ່ວງ datetime
    ↓ ເອີ້ນ
MT5Service.get_positions_history()
    ↓ ວົນຜ່ານ position
    ↓ ລວມ profit, commission, swap ແລະ volume
    ↓ ສົ່ງຄ່າກັບ DailyStats dataclass
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ແປງ date ເປັນຊ່ວງ datetime (00:00:00 ຫາ 23:59:59)
2. Sugar ເອີ້ນ Service.get_positions_history() ສຳລັບມື້ນັ້ນ
3. Sugar ວົນຜ່ານ history_positions
4. Sugar ລວມ profit, commission, swap ແລະ volume
5. ສົ່ງ dataclass DailyStats ພ້ອມຜົນຄຳນວນກັບ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `get_daily_stats()` ເມື່ອ:**

- ຕ້ອງການລາຍລະອຽດລາຍວັນຄົບຖ້ວນ
- ຕິດຕາມຄ່າ commission
- ວິເຄາະກຳໄລສຸດທິຫຼັງຫັກຄ່າທຳນຽມ
- ຈັດເຮັດລາຍງານຜົນການເທຣດປະຈຳວັນ
- ວິເຄາະປະລິມານການເທຣດ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການພຽງກຳໄລກ່ອນຫັກຄ່າໃຊ້ຈ່າຍ (ໃຊ້ `get_profit()`)
- ຕ້ອງການລາຍລະອຽດ deal (ໃຊ້ `get_deals()`)
- ຕ້ອງການສະຖິຕິຫຼາຍມື້ (ເອີ້ນ method ຫຼາຍຄັ້ງ)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ສະຖິຕິມື້ນີ້ແບບຄົບຖ້ວນ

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

    # ດຶງສະຖິຕິຂອງມື້ນີ້
    stats = await sugar.get_daily_stats()

    # ຄຳນວນກຳໄລສຸດທິ
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"ລາຍງານປະຈຳວັນ {stats.date}:")
    print(f"  ຈຳນວນການເທຣດ: {stats.deals_count}")
    print(f"  ປະລິມານ: {stats.volume} lot")
    print(f"  ກຳໄລກ່ອນຫັກຄ່າໃຊ້ຈ່າຍ: ${stats.profit:.2f}")
    print(f"  ຄ່າ commission: ${stats.commission:.2f}")
    print(f"  ຄ່າ swap: ${stats.swap:.2f}")
    print(f"  ກຳໄລສຸດທິ: ${net_profit:.2f}")

# ຜົນລັບ:
# ລາຍງານປະຈຳວັນ 2026-02-03:
#   ຈຳນວນການເທຣດ: 12
#   ປະລິມານ: 1.5 lot
#   ກຳໄລກ່ອນຫັກຄ່າໃຊ້ຈ່າຍ: $180.50
#   Commission: $-15.30
#   Swap: $-2.10
#   ກຳໄລສຸດທິ: $163.10
```

### ຕົວຢ່າງ 2: ປຽບທຽບຫຼາຍວັນ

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

    # ດຶງຂໍ້ມູນ 5 ມື້ຜ່ານມາ
    print("ຜົນການເທຣດໃນ 5 ມື້ຜ່ານມາ:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} ລາຍການ, "
              f"${net:+.2f} P&L ສຸດທິ")

# ຜົນລັບ:
# ຜົນການເທຣດໃນ 5 ມື້ຜ່ານມາ:
# 2026-02-03: 12 ລາຍການ, $+163.10 P&L ສຸດທິ
# 2026-02-02: 8 ລາຍການ, $-45.20 P&L ສຸດທິ
# 2026-02-01: 15 ລາຍການ, $+220.50 P&L ສຸດທິ
```

### ຕົວຢ່າງ 3: ວິເຄາະຄ່າໃຊ້ຈ່າຍ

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
        # ຄຳນວນຄ່າໃຊ້ຈ່າຍສະເລ່ຍຕໍ່ການເທຣດ
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"ວິເຄາະຄ່າໃຊ້ຈ່າຍ:")
        print(f"  commission ສະເລ່ຍຕໍ່ການເທຣດ: ${avg_commission:.2f}")
        print(f"  ຄ່າໃຊ້ຈ່າຍການເທຣດລວມ: ${total_costs:.2f}")
        print(f"  ຄ່າໃຊ້ຈ່າຍເປັນ % ຂອງກຳໄລກ່ອນຫັກຄ່າໃຊ້ຈ່າຍ: {costs_pct:.1f}%")
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ລືມວ່າ commission ເປັນຄ່າລົບ**
```python
stats = await sugar.get_daily_stats()

# ຂໍ້ຜິດພາດ: commission ເປັນຄ່າລົບຢູ່ແລ້ວ, ຢ່າຫັກຊ້ຳ
net_profit = stats.profit - stats.commission  # WRONG!

# ຖືກຕ້ອງ: commission ເປັນຄ່າລົບ ຈຶ່ງຕ້ອງນຳມາບວກ
net_profit = stats.profit + stats.commission  # RIGHT
```

**ຂໍ້ຜິດພາດ 2: ບໍ່ກວດ deals_count**
```python
stats = await sugar.get_daily_stats()

# ຄຳນວນຄ່າສະເລ່ຍໂດຍບໍ່ກວດວ່າຈຳນວນເປັນສູນຫຼືບໍ່
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError ຖ້າບໍ່ມີ deal
```

**ວິທີແກ້:** ກວດ deals_count ກ່ອນສະເໝີ
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**ຂໍ້ຜິດພາດ 3: ຄາດວ່າຈະມີຂໍ້ມູນປະຫວັດສະເໝີ**
```python
# ຂໍຂໍ້ມູນກ່ອນວັນທີ່ສ້າງບັນຊີ
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# ສົ່ງຄ່າສູນທັງໝົດກັບ ແລະບໍ່ແມ່ນ error
```

**ວິທີແກ້:** ກວດກ່ອນວ່າມີຂໍ້ມູນຫຼືບໍ່
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("ບໍ່ມີການເທຣດໃນວັນນີ້")
```

---

## ເຄັດລັບ

**ເຄັດລັບ 1: ຄຳນວນກຳໄລສຸດທິ helper**
```python
def calculate_net(stats):
    """ຄຳນວນກຳໄລສຸດທິ ຈາກ DailyStats."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"ກຳໄລສຸດທິ: ${net:.2f}")
```

**ເຄັດລັບ 2: ສະຫຼຸບປະຈຳອາທິດ**
```python
from datetime import date, timedelta

async def weekly_summary():
    """ລວມສະຖິຕິປະຈຳອາທິດ."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # ດຶງຂໍ້ມູນ 7 ມື້ຜ່ານມາ
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"ສະຫຼຸບປະຈຳອາທິດ:")
    print(f"  ຈຳນວນການເທຣດລວມ: {total_deals}")
    print(f"  ປະລິມານລວມ: {total_volume} lot")
    print(f"  ກຳໄລສຸດທິ: ${net_profit:.2f}")
```

**ເຄັດລັບ 3: ຄຳນວນ profit factor**
```python
async def profit_factor():
    """ຄຳນວນ profit factor (ກຳໄລລວມ / ຂາດທຶນລວມ)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # ດຶງຂໍ້ມູນເດືອນນີ້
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
        print(f"ອັດຕາກຳໄລ: {pf:.2f}")
    else:
        print("ບໍ່ມີການເທຣດທີ່ຂາດທຶນ")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_deals](get_deals.md) - ດຶງ deal ຈາກປະຫວັດ
- [get_profit](get_profit.md) - ດຶງກຳໄລລວມຕາມຊ່ວງເວລາ
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - ກຳໄລລອຍຕົວ

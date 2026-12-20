## order_history — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີໃຊ້ asynchronous method ລະດັບຕ່ຳ `order_history()` ເພື່ອອ່ານ **ຂໍ້ມູນການຊື້ຂາຍໃນອະດີດຕາມຊ່ວງເວລາ** ແລະເຮັດ **ການວິເຄາະການຊື້ຂາຍຕາມເງື່ອນໄຂຂອງແອັບ** ຢູ່ຝັ່ງ client.

ໃນຕົວຢ່າງນີ້ ນຳ method ມາໃຊ້ເປັນແຫຼ່ງຂໍ້ມູນດິບ ເພື່ອຄຳນວນ:

* ຈຳນວນການຊື້ຂາຍທີ່ໄດ້ກຳໄລ
* ຈຳນວນການຊື້ຂາຍທີ່ຂາດທຶນ
* ອັດຕາຊະນະ
* ກຳໄລ ແລະຂາດທຶນລວມ

logic ສຳລັບວິເຄາະທັງໝົດຂຽນຢູ່ໃນ code ຂອງຜູ້ໃຊ້.

---

## ຊິກເນເຈີຂອງ method

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous ແລະເອີ້ນດ້ວຍ `await`
* `from_dt` / `to_dt` ກຳນົດຊ່ວງເວລາສຳລັບອ່ານປະຫວັດ
* `items_per_page=0` ປິດ pagination ແລະຄືນຂໍ້ມູນທັງໝົດໃນຄັ້ງດຽວ
* method ຄືນລາຍການປະຫວັດໂດຍບໍ່ວິເຄາະໃຫ້

---

## 🧩 ຕົວຢ່າງ code — ວິເຄາະການຊື້ຂາຍທີ່ໄດ້ກຳໄລ ແລະຂາດທຶນ

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """ວິເຄາະການຊື້ຂາຍທີ່ໄດ້ກຳໄລ ແລະຂາດທຶນ"""

    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print("ສະຖິຕິການຊື້ຂາຍ:")
    print(f"  ຈຳນວນທັງໝົດ: {total_trades}")
    print(f"  ໄດ້ກຳໄລ: {wins} ({win_rate:.1f}%)")
    print(f"  ຂາດທຶນ: {losses}")
    print(f"  ກຳໄລລວມ: ${total_win_profit:.2f}")
    print(f"  ຂາດທຶນລວມ: ${total_loss_profit:.2f}")
    print(f"  ກຳໄລ/ຂາດທຶນສຸດທິ: ${result['net_profit']:+.2f}")

    return result
```

ຕົວຢ່າງນີ້ສະແດງຂັ້ນຕອນວິເຄາະທີ່ຄົບຖ້ວນຢູ່ຝັ່ງຜູ້ໃຊ້ ໂດຍນຳຂໍ້ມູນປະຫວັດດິບມາໃຊ້.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ເອີ້ນ method order_history

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

ໃນຂັ້ນນີ້:

* ຈະສົ່ງ asynchronous request ໜຶ່ງຄັ້ງ
* server ຄືນລາຍການປະຫວັດທັງໝົດໃນຊ່ວງເວລາທີ່ລະບຸ
* ບໍ່ມີການກັ່ນຕອງ, ລວບລວມ ຫຼືຈັດປະເພດຂໍ້ມູນ

ຜົນລັບແມ່ນ **ຂໍ້ມູນການຊື້ຂາຍໃນອະດີດດິບໆ**.

---

### 2️⃣ ກຳນົດຄ່າເລີ່ມຕົ້ນຂອງຕົວນັບ ແລະຕົວສະສົມ

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

ຕົວແປເຫຼົ່ານີ້ເປັນສ່ວນໜຶ່ງຂອງ logic ຝັ່ງຜູ້ໃຊ້:

* API ບໍ່ໄດ້ເກັບສະຖິຕິກຳໄລ/ຂາດທຶນໃຫ້
* ຕ້ອງກຳນົດຄ່າເລີ່ມຕົ້ນຂອງຕົວນັບເອງ

---

### 3️⃣ ວົນຜ່ານລາຍການປະຫວັດ

```python
for item in data.history_data:
```

`history_data` ແມ່ນລາຍຊື່ລາຍການປະຫວັດ.

ແຕ່ລະລາຍການອາດເປັນຂໍ້ມູນຄົນລະປະເພດ (order, deal ແລະອື່ນໆ), ດັ່ງນັ້ນ code ຂອງຜູ້ໃຊ້ຕ້ອງເລືອກເອງວ່າຈະປະມວນຜົນລາຍການໃດ.

---

### 4️⃣ ກັ່ນຕອງສະເພາະ deal ທີ່ດຳເນີນການແລ້ວ

```python
if item.history_deal:
```

ໃນຕົວຢ່າງນີ້:

* ວິເຄາະສະເພາະ deal ທີ່ດຳເນີນການແລ້ວ
* ຂ້າມລາຍການທີ່ບໍ່ມີ deal

ກົດການກັ່ນຕອງນີ້ກຳນົດໂດຍຜູ້ໃຊ້ທັງໝົດ.

---

### 5️⃣ ຈັດປະເພດການຊື້ຂາຍຕາມກຳໄລ

```python
profit = item.history_deal.profit
```

ຈາກນັ້ນຈະຈັດປະເພດຕາມຄ່າກຳໄລ:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

API ບໍ່ໄດ້ກຳນົດວ່າການຊື້ຂາຍແບບໃດຈຶ່ງເອີ້ນວ່າໄດ້ກຳໄລ ຫຼືຂາດທຶນ.

---

### 6️⃣ ຄຳນວນສະຖິຕິສຸດທ້າຍ

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

ການຄຳນວນສະຖິຕິທັງໝົດເຮັດໃນ code ຂອງຜູ້ໃຊ້, ລວມທັງການຈັດການກໍລະນີຂອບ.

---

### 7️⃣ ສ້າງ result object

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

ຜົນການວິເຄາະສຸດທ້າຍນີ້ຖືກສ້າງຂຶ້ນທັງໝົດຢູ່ຝັ່ງ client.

---

## ໜ້າທີ່ຂອງ low-level method

ແບ່ງໜ້າທີ່ໃຫ້ຊັດເຈນ:

**`order_history()`**:

* ອ່ານລາຍການຊື້ຂາຍໃນອະດີດ
* ກັ່ນຕອງຕາມຊ່ວງເວລາ
* ຮອງຮັບການຈັດລຳດັບ ແລະ pagination
* ບໍ່ວິເຄາະ ຫຼືລວບລວມຂໍ້ມູນ

**code ຂອງຜູ້ໃຊ້**:

* ເລືອກລາຍການທີ່ຈະປະມວນຜົນ
* ກຳນົດ logic ສຳລັບໄດ້ກຳໄລ/ຂາດທຶນ
* ຄຳນວນສະຖິຕິ
* ສ້າງຜົນວິເຄາະທີ່ສະແດງອອກມາ

---

## ສະຫຼຸບ

ຕົວຢ່າງນີ້ສະແດງຮູບແບບມາດຕະຖານສຳລັບຈັດການຂໍ້ມູນປະຫວັດ:

> **ອ່ານປະຫວັດດິບ → ກັ່ນຕອງລາຍການ → ວິເຄາະຜົນ → ສ້າງສະຖິຕິ**

method `order_history()` ເປີດໃຫ້ອ່ານຂໍ້ມູນປະຫວັດ. ສ່ວນ logic ສຳລັບວິເຄາະ ແລະຕັດສິນໃຈແມ່ນເຮັດຢູ່ຝັ່ງຜູ້ໃຊ້.

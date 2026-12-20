## tick_value_with_size — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີໃຊ້ asynchronous method ລະດັບຕ່ຳ `tick_value_with_size()` ເພື່ອອ່ານ **ມູນຄ່າ tick ແລະຂະໜາດ tick ຂອງ instrument** ແລ້ວນຳຂໍ້ມູນນີ້ໄປ **ຄຳນວນໄລຍະ Stop Loss ທີ່ຍອມຮັບໄດ້** ຕາມຈຳນວນຂາດທຶນສູງສຸດທີ່ກຳນົດ.

method ນີ້ໃຊ້ເປັນແຫຼ່ງອ່ານພາຣາມິເຕີຕະຫຼາດຂອງ instrument. ສ່ວນການຄຳນວນ risk ເຮັດຢູ່ໃນ code ຂອງຜູ້ໃຊ້.

---

## ຊິກເນເຈີຂອງ method

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ຂໍ້ຄວນຮູ້:

* method ນີ້ເປັນ asynchronous ແລະເອີ້ນດ້ວຍ `await`
* ຮັບລາຍຊື່ symbol (ເຖິງວ່າຈະໃຊ້ພຽງໜຶ່ງ symbol ກໍຕາມ)
* ຄືນພາຣາມິເຕີມູນຄ່າ tick ແລະຂະໜາດ tick
* ບໍ່ຄຳນວນ risk ຫຼື SL ໃຫ້

---

## 🧩 ຕົວຢ່າງ code — ຄຳນວນໄລຍະ Stop Loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """ຄຳນວນໄລຍະ SL ສູງສຸດຕາມຈຳນວນຂາດທຶນສູງສຸດທີ່ກຳນົດ"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"ບໍ່ພົບ symbol {symbol}")

    info = data.symbol_tick_size_infos[0]

    # ຄຳນວນຈຳນວນ pip ທີ່ຍອມຮັບໄດ້
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nຄຳນວນ Stop Loss ສຳລັບ {symbol}:")
    print(f"  ຂະໜາດ: {lots} lots")
    print(f"  ຂາດທຶນສູງສຸດ: ${max_loss:.2f}")
    print(f"  ກຳໄລຕໍ່ pip: ${profit_per_pip:.2f}")
    print(f"  ໄລຍະ SL ສູງສຸດ: {max_pips:.1f} pips")

    return max_pips
```

ຕົວຢ່າງນີ້ສາທິດການຄຳນວນພາຣາມິເຕີ Stop Loss ຢ່າງຄົບຖ້ວນໃນ code ຂອງຜູ້ໃຊ້ ໂດຍອີງໃສ່ຂໍ້ມູນຕະຫຼາດ.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ອ່ານພາຣາມິເຕີ tick ຂອງ instrument

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

ໃນຂັ້ນນີ້:

* ຈະສົ່ງ asynchronous request ໜຶ່ງຄັ້ງ
* server ຄືນພາຣາມິເຕີຂອງ instrument
* ຂໍ້ມູນຖືກສົ່ງມາເປັນລາຍຊື່ `symbol_tick_size_infos`

method ບໍ່ຮູ້ວ່າຈະນຳຄ່າເຫຼົ່ານີ້ໄປໃຊ້ແນວໃດ.

---

### 2️⃣ ກວດວ່າມີຂໍ້ມູນຂອງ symbol ຫຼືບໍ່

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"ບໍ່ພົບ symbol {symbol}")
```

ນີ້ແມ່ນການປ້ອງກັນທີ່ເຮັດໃນ code ຂອງຜູ້ໃຊ້:

* ກວດວ່າ server ສົ່ງຂໍ້ມູນກັບມາຫຼືບໍ່
* ຢຸດການຄຳນວນຖ້າບໍ່ມີຂໍ້ມູນ

---

### 3️⃣ ດຶງຂໍ້ມູນຂອງ symbol ອອກມາ

```python
info = data.symbol_tick_size_infos[0]
```

ແຕ່ລະລາຍການມີຂໍ້ມູນເຊັ່ນ:

* `TradeTickValue` — ມູນຄ່າຂອງ tick ໜຶ່ງຄັ້ງ
* ຂະໜາດ tick ແລະພາຣາມິເຕີ contract

ຜູ້ໃຊ້ເປັນຜູ້ເລືອກວ່າຈະໃຊ້ field ໃດ.

---

### 4️⃣ ຄຳນວນມູນຄ່າ pip

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

logic ສຳລັບຄຳນວນເລີ່ມຈາກຈຸດນີ້:

* ປັບຂະໜາດມູນຄ່າ tick
* ຄິດໄລ່ຕາມຂະໜາດ position ເປັນ lots
* ອີງໃສ່ຂໍ້ສົມມຸດກ່ຽວກັບຂະໜາດ pip

API ບໍ່ໄດ້ຄຳນວນຄ່ານີ້ໃຫ້.

---

### 5️⃣ ຄຳນວນໄລຍະ Stop Loss ທີ່ຍອມຮັບໄດ້

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

ໃນຂັ້ນນີ້:

* ແປງຈຳນວນຂາດທຶນສູງສຸດໃຫ້ເປັນ pip
* ເພີ່ມການປ້ອງກັນການຫານດ້ວຍສູນ

ການກຳນົດແບບນີ້ເປັນການຕັດສິນໃຈຂອງຜູ້ໃຊ້ທັງໝົດ.

---

### 6️⃣ ສະແດງຜົນ ແລະຄືນຄ່າ

```python
return max_pips
```

function ຄືນຄ່າທີ່ແປຜົນແລ້ວ ເພື່ອນຳໄປໃຊ້ຕັດສິນໃຈຊື້ຂາຍ.

---

## ໜ້າທີ່ຂອງ low-level method

ແບ່ງໜ້າທີ່ໃຫ້ຊັດເຈນ:

**`tick_value_with_size()`**:

* ຄືນພາຣາມິເຕີມູນຄ່າ ແລະຂະໜາດ tick
* ບໍ່ຮູ້ຂະໜາດ position
* ບໍ່ຮູ້ລະດັບ risk ທີ່ຍອມຮັບໄດ້
* ບໍ່ຄຳນວນ Stop Loss

**code ຂອງຜູ້ໃຊ້**:

* ກຳນົດຂະໜາດຊື້ຂາຍ ແລະ risk
* ຄຳນວນຄ່າທັງໝົດ
* ຕັດສິນໃຈຊື້ຂາຍ

---

## ສະຫຼຸບ

ຕົວຢ່າງນີ້ສະແດງຮູບແບບພື້ນຖານສຳລັບຈັດການ risk:

> **ອ່ານພາຣາມິເຕີຕະຫຼາດ → ຄຳນວນ risk → ກຳນົດລະດັບການຊື້ຂາຍ**

method `tick_value_with_size()` ສະໜອງຂໍ້ມູນຕົ້ນທາງ. ສ່ວນ logic ສຳລັບຈັດການ risk ທັງໝົດເຮັດຢູ່ຝັ່ງຜູ້ໃຊ້.

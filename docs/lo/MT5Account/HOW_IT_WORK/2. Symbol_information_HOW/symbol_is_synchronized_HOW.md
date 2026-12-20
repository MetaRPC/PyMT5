## symbol_is_synchronized — ວິທີເຮັດວຽກ

---

## 📌 ພາບລວມ

ຕົວຢ່າງນີ້ສາທິດວິທີໃຊ້ method async ລະດັບຕ່ຳ `symbol_is_synchronized()` ເພື່ອກວດວ່າ **symbol ພ້ອມໃຊ້ແລ້ວຫຼືບໍ່** ແລະວິທີລໍຖ້າໃຫ້ symbol ຊິງຄ໌ກັບ server.

ການຊິງຄ໌ symbol ໝາຍເຖິງວ່າ:

* terminal ໂຫຼດຂໍ້ມູນຂອງ instrument ແລ້ວ
* ສາມາດດຶງລາຄາ, ຂໍ້ມູນ session ແລະ tick ຂອງ symbol ໄດ້

ກ່ອນທີ່ການຊິງຄ໌ຈະສຳເລັດ method ຕ່າງໆ ທີ່ໃຊ້ກັບຕະຫຼາດອາດຄືນຂໍ້ມູນວ່າງ ຫຼືບໍ່ຖືກຕ້ອງ.

---

## ຮູບແບບ method

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ຈຸດສຳຄັນ:

* method ນີ້ເປັນ async ແລະເອີ້ນໃຊ້ດ້ວຍ `await`
* `symbol` — ຊື່ symbol ທີ່ຊື້ຂາຍ
* method ຄືນ object ທີ່ມີ flag ບອກສະຖານະການຊິງຄ໌
* method ບໍ່ໄດ້ເລີ່ມການຊິງຄ໌, ພຽງແຕ່ລາຍງານ state ໃນຂະນະນັ້ນ

---

## 🧩 ຕົວຢ່າງ code — ລໍຖ້າໃຫ້ symbol ຊິງຄ໌ສຳເລັດ

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} ຊິງຄ໌ແລ້ວ")
        return True

    print(f"ກຳລັງເລືອກ {symbol}...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} ຊິງຄ໌ສຳເລັດຫຼັງຈາກລອງ {attempt + 1} ຄັ້ງ")
            return True

        print(f"ລອງ {attempt + 1}/{max_retries}: ຍັງລໍຖ້າຢູ່...")

    print(f"ຊິງຄ໌ {symbol} ບໍ່ສຳເລັດຫຼັງຈາກລອງ {max_retries} ຄັ້ງ")
    return False
```

ຕົວຢ່າງນີ້ສະແດງຮູບແບບທົ່ວໄປ: **ກວດສອບ → ເລີ່ມດຳເນີນການ → ລໍຖ້າ → ກວດຊ້ຳ**.

---

## 🟢 ຄຳອະທິບາຍໂດຍລະອຽດ

---

### 1️⃣ ກວດສະຖານະການຊິງຄ໌ໃນຂະນະນັ້ນ

```python
result = await account.symbol_is_synchronized(symbol)
```

ໃນຂັ້ນຕອນນີ້:

* ມີການເອີ້ນ method async ໜຶ່ງຄັ້ງ
* server ລາຍງານວ່າ symbol ຊິງຄ໌ແລ້ວຫຼືບໍ່
* ຜົນການກວດອ່ານໄດ້ຈາກ field `result.synchronized`

ຖ້າຄ່າເປັນ `True`, ກໍບໍ່ຕ້ອງເຮັດຫຍັງເພີ່ມ.

---

### 2️⃣ ເລືອກ symbol ໃນ terminal

```python
await account.symbol_select(symbol, True)
```

ຖ້າ symbol ຍັງບໍ່ຊິງຄ໌:

* method ຈະເລືອກ symbol ໂດຍບັງຄັບ (ເພີ່ມເຂົ້າ Market Watch)
* ການນີ້ຈະເລີ່ມໂຫຼດຂໍ້ມູນຂອງ symbol

ສຳຄັນ: ການຊິງຄ໌ບໍ່ໄດ້ເກີດຂຶ້ນທັນທີ.

---

### 3️⃣ ກວດຊ້ຳຫຼາຍຄັ້ງພ້ອມກັບລໍຖ້າ

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

ການລໍຖ້າຈະເພີ່ມໄລຍະຫ່າງຂຶ້ນຕາມລຳດັບ:

* ການລອງຄັ້ງທຳອິດ — ລໍຖ້າ 0.5 ວິນາທີ
* ຫຼັງຈາກນັ້ນ ໄລຍະລໍຖ້າຈະຄ່ອຍໆຍາວຂຶ້ນ

ວິທີນີ້ເຮັດໃຫ້ server ມີເວລາໂຫຼດຂໍ້ມູນໃຫ້ສຳເລັດ.

---

### 4️⃣ ກວດຜົນຫຼັງຈາກລໍຖ້າ

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

ຫຼັງຈາກລໍຖ້າແຕ່ລະຄັ້ງ:

* ຈະກວດສອບສະຖານະອີກຄັ້ງ
* ຖ້າຊິງຄ໌ສຳເລັດ function ຈະຄືນ `True`

---

### 5️⃣ ຈັດການເມື່ອຊິງຄ໌ບໍ່ສຳເລັດ

```python
print(f"ຊິງຄ໌ {symbol} ບໍ່ສຳເລັດຫຼັງຈາກລອງ {max_retries} ຄັ້ງ")
return False
```

ຖ້າ symbol ຍັງບໍ່ຊິງຄ໌ຫຼັງຈາກລອງຄົບທຸກຄັ້ງ:

* ຈະຖືວ່າ symbol ນັ້ນຍັງໃຊ້ງານບໍ່ໄດ້
* ຈະບໍ່ດຳເນີນການກັບ symbol ນັ້ນຕໍ່

---

## ໜ້າທີ່ຂອງ low-level method

ແບ່ງໜ້າທີ່ໃຫ້ຊັດເຈນ:

**`symbol_is_synchronized()`**:

* ລາຍງານສະຖານະການຊິງຄ໌ຂອງ symbol ໃນຂະນະນັ້ນ
* ບໍ່ໄດ້ເລີ່ມໂຫຼດຂໍ້ມູນ
* ບໍ່ໄດ້ລໍຖ້າໃຫ້ການຊິງຄ໌ສຳເລັດ

**`ensure_symbol_synchronized()`**:

* ຕັດສິນວ່າຈະເຮັດຫຍັງເມື່ອ symbol ຍັງບໍ່ຊິງຄ໌
* ເລີ່ມເລືອກ symbol
* ຈັດການການລໍຖ້າ ແລະການລອງຊ້ຳ
* ຕັດສິນໃຈຂັ້ນສຸດທ້າຍ

---

## ສະຫຼຸບ

ຕົວຢ່າງນີ້ສະແດງຮູບແບບທົ່ວໄປໃນການຈັດການ state ຜ່ານ low-level API:

> **ກວດ state → ເລີ່ມດຳເນີນການ → ກວດຊ້ຳ → ຕັດສິນໃຈ**

method `symbol_is_synchronized()` ພຽງແຕ່ໃຫ້ຂໍ້ມູນສະຖານະໃນຂະນະນັ້ນ. ສ່ວນ logic ສຳລັບລໍຖ້າ ແລະຈັດການຂັ້ນຕອນການຊິງຄ໌ ແມ່ນເຮັດຢູ່ຝັ່ງ code ຂອງຜູ້ໃຊ້.

# property ຍອດເງິນ (`balance`)

> **ຄຸນສົມບັດ Async:** ຮູບແບບການຂຽນອີກແບບໜຶ່ງຂອງ `get_balance()`.

**ຂໍ້ມູນ API:**

* **ຄຸນສົມບັດ:** `await sugar.balance`
* **ຄ່າທີ່ສົ່ງກັບ:** ຍອດເງິນປັດຈຸບັນໃນຮູບແບບ `float`
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ property

```python
@property
async def balance(self) -> float
```

---

## ℹ️ ຂໍ້ມູນຂາເຂົ້າ / ຂາອອກ

| ຂໍ້ມູນຂາເຂົ້າ | ປະເພດ | ຄຳອະທິບາຍ |
|-------|------|-------------|
| *None* | - | ບໍ່ຕ້ອງລະບຸພາຣາມິເຕີ |

| ຂໍ້ມູນຂາອອກ | ປະເພດ | ຄຳອະທິບາຍ |
|--------|------|-------------|
| `balance` | `float` | ຍອດເງິນປັດຈຸບັນຂອງບັນຊີ |

---

## 🏛️ ສິ່ງສຳຄັນ

* **ມັນແມ່ນຫຍັງ:** ຮູບແບບ property ຂອງ Python ສຳລັບດຶງຍອດເງິນ.
* **ເຫດຜົນທີ່ໃຊ້:** ຂຽນໄດ້ກະຊັບ ແລະເປັນທຳມະຊາດຕາມແບບ Python ຫຼາຍກວ່າ `get_balance()`.
* **ຄວາມແຕກຕ່າງ:** `await sugar.balance` ແລະ `await sugar.get_balance()` ໃຫ້ຜົນຄືກັນ.

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
await sugar.balance
    ↓ internally calls
sugar.get_balance()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
MT5 Terminal
```

**ຂັ້ນຕອນການເຮັດວຽກ:**

1. **ຄຸນສົມບັດ:** ສົ່ງຕໍ່ໄປຫາ method `get_balance()`
2. **ເສັ້ນທາງດຽວກັນ:** ເຮັດວຽກຄືກັນກັບການເອີ້ນ `get_balance()` ໂດຍກົງ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ຂຽນໄດ້ກະຊັບ** — ເມື່ອມັກຂຽນໃນຮູບແບບ property

**ເຂົ້າເຖິງໄດ້ໄວ** — ໃຊ້ code ສັ້ນລົງເມື່ອກວດຍອດເງິນ

**code ແບບ Python** — ຮູບແບບການຂຽນທີ່ເປັນທຳມະຊາດກວ່າໃນ Python

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ຮູບແບບ property ທຽບກັບ method

```python
# ໃຊ້ property (ຂຽນກະຊັບກວ່າ)
balance = await sugar.balance
print(f"ຍອດເງິນ: ${balance:.2f}")

# ໃຊ້ method (ຮູບແບບທົ່ວໄປ)
balance = await sugar.get_balance()
print(f"ຍອດເງິນ: ${balance:.2f}")

# ທັງສອງແບບໃຫ້ຜົນຄືກັນ
```

---

### 2) ໃຊ້ໃນ expression

```python
# ຮູບແບບ property ອ່ານງ່າຍກວ່າ
if await sugar.balance < 1000:
    print("ຍອດເງິນຕ່ຳ")

# ທຽບກັບຮູບແບບ method
if await sugar.get_balance() < 1000:
    print("ຍອດເງິນຕ່ຳ")
```

---

### 3) ໃຊ້ຫຼາຍ property ຮ່ວມກັນ

```python
# ໃຊ້ property ແລ້ວຂຽນໄດ້ກະຊັບ
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"ຍອດເງິນ: ${balance:.2f}")
print(f"ທຶນຄົງເຫຼືອ:   ${equity:.2f}")
print(f"P/L:      ${profit:+.2f}")
```

---

## property ທີ່ກ່ຽວຂ້ອງ

**async property ອື່ນໆ:**

* `equity` — equity ປັດຈຸບັນ
* `margin` — margin ທີ່ໃຊ້ໄປ
* `free_margin` — margin ຄົງເຫຼືອ
* `margin_level` — ລະດັບ margin %
* `profit` — ກຳໄລ/ຂາດທຶນລອຍຕົວ

**method ທີ່ໃຫ້ຜົນທຽບເທົ່າກັນ:**

* `get_balance()` — ໃຫ້ຜົນຄືກັນ ແຕ່ຂຽນຕ່າງຮູບແບບ
* `get_account_info()` — ດຶງຂໍ້ມູນບັນຊີທັງໝົດໃນຄັ້ງດຽວ

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

### 1) ລືມໃສ່ await

```python
# ຜິດ — ລືມໃສ່ await
balance = sugar.balance  # ຈະໄດ້ coroutine ກັບມາ!

# ຖືກຕ້ອງ — ໃຫ້ໃຊ້ await ກັບ property ສະເໝີ
balance = await sugar.balance
```

### 2) ພະຍາຍາມກຳນົດຄ່າໃຫ້ property

```python
# ຜິດ — property ເປັນແບບອ່ານຢ່າງດຽວ
sugar.balance = 10000  # ເຮັດບໍ່ໄດ້!

# property ໃຊ້ສຳລັບອ່ານຄ່າເທົ່ານັ້ນ
balance = await sugar.balance  # ຖືກຕ້ອງ
```

---

## ເຄັດລັບ

1. **ເລືອກຮູບແບບທີ່ມັກ** — property ແລະ method ເຮັດວຽກໄດ້ຄືກັນ

2. **ຍັງເປັນ async** — ຕ້ອງໃຊ້ await ກັບ property ເຊັ່ນດຽວກັບ method

3. **ອ່ານຢ່າງດຽວ** — ບໍ່ສາມາດກຳນົດຄ່າຜ່ານ property ໄດ້

4. **ຮອງຮັບໃນ IDE** — property ຈະສະແດງໃນລາຍການແນະນຳ code ອັດຕະໂນມັດ

5. **ໃຊ້ get_account_info()** — ມີປະສິດທິພາບກວ່າເມື່ອຕ້ອງການຫຼາຍຄ່າ

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_balance](get_balance.md) — ເຂົ້າເຖິງຍອດເງິນໃນຮູບແບບ method
- [get_equity](get_equity.md) — ດຶງ equity (ຍອດເງິນ + P/L ລອຍຕົວ)

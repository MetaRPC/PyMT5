# ດຶງ equity ຂອງບັນຊີ (`get_equity`)

> **Sugar method:** ດຶງ equity ປັດຈຸບັນ (balance + P/L ລອຍຕົວ) ໄດ້ດ້ວຍຄຳສັ່ງດຽວ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_equity()`
* **ຄ່າທີ່ສົ່ງກັບ:** equity ປັດຈຸບັນໃນຮູບແບບ `float`
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def get_equity(self) -> float
```

---

## ℹ️ ຂໍ້ມູນຂາເຂົ້າ / ຂາອອກ

| ຂໍ້ມູນຂາເຂົ້າ | ປະເພດ | ຄຳອະທິບາຍ |
|-------|------|-------------|
| *None* | - | ບໍ່ຕ້ອງລະບຸພາຣາມິເຕີ |

| ຂໍ້ມູນຂາອອກ | ປະເພດ | ຄຳອະທິບາຍ |
|--------|------|-------------|
| `equity` | `float` | equity ປັດຈຸບັນ (balance + ກຳໄລລອຍຕົວ) |

---

## 🏛️ ສິ່ງສຳຄັນ

* **ມັນແມ່ນຫຍັງ:** ມູນຄ່າບັນຊີໃນປັດຈຸບັນ ໂດຍລວມກຳໄລຫຼືຂາດທຶນລອຍຕົວຂອງ position ທີ່ເປີດຢູ່.
* **ເຫດຜົນທີ່ໃຊ້:** ຮູ້ມູນຄ່າບັນຊີແບບ real-time, ຄຳນວນ margin level ແລະຈັດການຄວາມສ່ຽງ.
* **ສູດ:** Equity = Balance + ກຳໄລລອຍຕົວ - ຂາດທຶນລອຍຕົວ

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.get_equity()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**ຂັ້ນຕອນການເຮັດວຽກ:**

1. **Sugar Layer:** async method ດຶງຄ່າ equity ໂດຍກົງ
2. **ຊັ້ນ Service:** ສົ່ງກັບ dataclass AccountSummary
3. **Account Layer:** ເອີ້ນ gRPC ໄປຫາ terminal
4. **ຜົນລັບ:** Balance ບວກກັບ P/L ຂອງ position ທີ່ເປີດຢູ່ທັງໝົດ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ຈັດການຄວາມສ່ຽງ** — ຄຳນວນ margin level ແລະເງິນທີ່ຍັງໃຊ້ໄດ້

**ຕິດຕາມ position** — ຕິດຕາມມູນຄ່າບັນຊີແບບ real-time

**ປ້ອງກັນ stop-out** — ຕິດຕາມ equity ເພື່ອຫຼີກລ້ຽງ margin call

**ຕິດຕາມຜົນງານ** — ເບິ່ງມູນຄ່າລວມຂອງບັນຊີ ລວມທັງລາຍການທີ່ຍັງເປີດຢູ່

**ກ່ອນເທຣດ** — ກວດວ່າ equity ພຽງພໍສຳລັບເປີດ position ໃໝ່

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ການໃຊ້ພື້ນຖານ

```python
equity = await sugar.get_equity()
print(f"ທຶນຄົງເຫຼືອ: ${equity:.2f}")
# ຜົນທີ່ສະແດງ: Equity: $10250.50
```

---

### 2) ປຽບທຽບ balance ກັບ equity

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"ຍອດເງິນ:      ${balance:.2f}")
print(f"ທຶນຄົງເຫຼືອ:       ${equity:.2f}")
print(f"P/L ລອຍຕົວ: ${floating_pl:+.2f}")

# ຜົນທີ່ສະແດງ:
# Balance:      $10000.00
# Equity:       $10250.50
# Floating P/L: +$250.50
```

---

### 3) ຕິດຕາມ margin level

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"ທຶນຄົງເຫຼືອ:        ${equity:.2f}")
    print(f"margin:        ${margin:.2f}")
    print(f"margin level:  {margin_level:.2f}%")

    if margin_level < 100:
        print("ຄຳເຕືອນ: margin level ຕ່ຳ!")
```

---

## method ທີ່ກ່ຽວຂ້ອງ

**method ສຳລັບກວດມູນຄ່າບັນຊີ:**

* `get_balance()` — Balance ໂດຍບໍ່ລວມ position ທີ່ເປີດຢູ່
* `get_floating_profit()` — P/L ຈາກ position ທີ່ເປີດຢູ່ເທົ່ານັ້ນ
* `get_margin()` — margin ທີ່ໃຊ້ໄປ
* `get_margin_level()` — ອັດຕາສ່ວນ margin level
* `get_account_info()` — ດຶງຂໍ້ມູນບັນຊີທັງໝົດໃນຄັ້ງດຽວ

**ຄວາມແຕກຕ່າງຫຼັກ:**
```python
# Balance: ຍອດຕັ້ງຕົ້ນບວກກັບຜົນຈາກລາຍການທີ່ປິດແລ້ວ
balance = await sugar.get_balance()

# Equity: Balance + P/L ລອຍຕົວ (ມູນຄ່າຕາມສະພາບຈິງ)
equity = await sugar.get_equity()

# ສ່ວນຕ່າງຄື P/L ຂອງ position ທີ່ຍັງເປີດຢູ່
floating = equity - balance
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

### 1) ໃຊ້ balance ແທນ equity ໃນການກວດ margin

```python
# ຜິດ — balance ບໍ່ສະທ້ອນ position ທີ່ເປີດຢູ່
balance = await sugar.get_balance()
if balance < 1000:
    print("ເງິນບໍ່ພໍ")  # ຜົນກວດອາດບໍ່ຖືກ!

# ຖືກຕ້ອງ — equity ສະທ້ອນມູນຄ່າບັນຊີຕາມຈິງ
equity = await sugar.get_equity()
if equity < 1000:
    print("ເງິນບໍ່ພໍ")  # ຜົນກວດແມ່ນຍຳ
```

### 2) ບໍ່ໄດ້ຄຳນຶງເຖິງການຂາດທຶນລອຍຕົວ

```python
# ຜິດ — ກວດພຽງ balance
balance = await sugar.get_balance()
print(f"ມີເງິນ ${balance:.2f}")  # ອາດເຮັດໃຫ້ເຂົ້າໃຈຜິດ ຖ້າ position ກຳລັງຂາດທຶນ

# ຖືກຕ້ອງ — ກວດ equity ເພື່ອຮູ້ສະພາບຈິງ
equity = await sugar.get_equity()
print(f"ມູນຄ່າຈິງ: ${equity:.2f}")  # ສະແດງສະພາບຕາມຈິງ
```

---

## ເຄັດລັບ

1. **Equity ສະທ້ອນສະພາບຈິງ** — ໃຊ້ equity ເມື່ອຕ້ອງການຮູ້ມູນຄ່າບັນຊີປັດຈຸບັນ

2. **ສູດຄຳນວນ margin level** — (Equity / Margin) * 100

3. **ລະວັງ stop-out** — broker ຈະປິດ position ເມື່ອ margin level ຕ່ຳກວ່າຄ່າກຳນົດ (ສ່ວນຫຼາຍ 20-50%)

4. **ໃຊ້ get_account_info()** — ດຶງ equity, balance ແລະ margin ໃນຄັ້ງດຽວ

5. **ຕິດຕາມການປ່ຽນແປງຂອງ equity** — ຕິດຕາມໄລຍະຍາວເພື່ອປະເມີນຜົນງານ

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_balance](get_balance.md) — ດຶງຍອດເງິນບັນຊີປັດຈຸບັນ
- [get_floating_profit](get_floating_profit.md) — ດຶງກຳໄລ/ຂາດທຶນລອຍຕົວປັດຈຸບັນ
- [get_margin_level](get_margin_level.md) — ດຶງອັດຕາສ່ວນ margin level

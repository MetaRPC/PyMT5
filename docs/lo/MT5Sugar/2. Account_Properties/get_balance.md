# ດຶງຍອດເງິນບັນຊີ (`get_balance`)

> **Sugar method:** ດຶງຍອດເງິນປັດຈຸບັນຂອງບັນຊີໄດ້ດ້ວຍຄຳສັ່ງດຽວ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_balance()`
* **ຄ່າທີ່ສົ່ງກັບ:** ຍອດເງິນປັດຈຸບັນໃນຮູບແບບ `float`
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def get_balance(self) -> float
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

* **ມັນແມ່ນຫຍັງ:** ດຶງຍອດເງິນໃນບັນຊີ ໂດຍຍັງບໍ່ນັບກຳໄລຫຼືຂາດທຶນຂອງ position ທີ່ເປີດຢູ່.
* **ເຫດຜົນທີ່ໃຊ້:** ກວດເງິນທີ່ມີ, ຄຳນວນວົງເງິນຄວາມສ່ຽງ ແລະກວດຄວາມພ້ອມກ່ອນເທຣດ.
* **ຂໍ້ຄວນກວດ:** Balance <= Equity (equity ລວມ P/L ລອຍຕົວແລ້ວ).

---

## ⚡ ການເຮັດວຽກພາຍໃນ

method ນີ້ສະແດງການເຮັດວຽກຂອງສະຖາປັດຕະຍະກຳ 3 ຊັ້ນ:

```
MT5Sugar.get_balance()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**ຂັ້ນຕອນການເຮັດວຽກ:**

1. **Sugar Layer:** async method ແບບງ່າຍໆ ທີ່ບໍ່ມີພາຣາມິເຕີ
2. **ຊັ້ນ Service:** ເອີ້ນ `account_summary()` ແລະດຶງຄ່າ `balance` ຈາກ dataclass AccountSummary
3. **Account Layer:** ເອີ້ນ gRPC ໄປຫາ MT5 terminal ແລະສົ່ງກັບ object Data ຈາກ protobuf
4. **ຜົນລັບ:** ໄດ້ຄ່າ float ທີ່ພ້ອມນຳໄປໃຊ້

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ກ່ອນເທຣດ** — ກວດວ່າມີເງິນພຽງພໍຫຼືບໍ່

**ຄຳນວນຄວາມສ່ຽງ** — ຄຳນວນຂະໜາດ position ຈາກຍອດເງິນ

**ຕິດຕາມ** — ຕິດຕາມມູນຄ່າບັນຊີ

**ລາຍງານ** — ສ້າງລາຍງານຂໍ້ມູນບັນຊີ

**ກວດສອບ** — ຢືນຢັນວ່າມີເງິນພໍສຳລັບເທຣດ

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ການໃຊ້ພື້ນຖານ

```python
balance = await sugar.get_balance()
print(f"ຍອດເງິນ: ${balance:.2f}")
# ຜົນທີ່ສະແດງ: Balance: $10000.00
```

---

### 2) ກວດກ່ອນເທຣດ

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("ຍອດເງິນບໍ່ພໍສຳລັບເທຣດ")
    return

print("ຍອດເງິນພຽງພໍ — ດຳເນີນການເທຣດຕໍ່")
```

---

### 3) ຄຳນວນວົງເງິນຄວາມສ່ຽງ

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"ຍອດເງິນ:     ${balance:.2f}")
print(f"ຄວາມສ່ຽງ (2%): ${risk_amount:.2f}")

# ແນະນຳ: ໃຊ້ calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"ຂະໜາດ lot:    {lot_size:.2f}")
```

---

## method ທີ່ກ່ຽວຂ້ອງ

**method ອື່ນທີ່ໃຊ້ກັບຍອດເງິນ:**

* `get_equity()` — Balance + P/L ລອຍຕົວ
* `get_margin()` — margin ທີ່ໃຊ້ໄປ
* `get_free_margin()` — margin ທີ່ຍັງໃຊ້ເທຣດໄດ້
* `get_floating_profit()` — ກຳໄລ/ຂາດທຶນລອຍຕົວປັດຈຸບັນ
* `get_account_info()` — ດຶງຂໍ້ມູນບັນຊີທັງໝົດໃນຄັ້ງດຽວ

**ຮູບແບບທີ່ແນະນຳ:**

```python
# ແທນການເອີ້ນ get_balance, get_equity ແລະ method ອື່ນໆແຍກກັນ:
account_info = await sugar.get_account_info()
# ຈະໄດ້ຄ່າ balance, equity, margin, free_margin, profit ແລະອື່ນໆ
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

### 1) ສັບສົນລະຫວ່າງ Balance ກັບ Equity

```python
# ຜິດ — ໃຊ້ Balance ໃນກໍລະນີທີ່ຕ້ອງໃຊ້ Equity
balance = await sugar.get_balance()  # ບໍ່ລວມ position ທີ່ເປີດຢູ່!

# ຖືກຕ້ອງ — ໃຊ້ Equity ເພື່ອດູມູນຄ່າລວມຂອງບັນຊີ
equity = await sugar.get_equity()  # ລວມ P/L ລອຍຕົວແລ້ວ
```

### 2) ລືມໃຊ້ await

```python
# ຜິດ — ລືມໃຊ້ await
balance = sugar.get_balance()  # ສົ່ງກັບ coroutine, ບໍ່ແມ່ນ float!

# ຖືກຕ້ອງ — ໃຊ້ await ກັບ async method ສະເໝີ
balance = await sugar.get_balance()
```

---

## ເຄັດລັບ

1. **ໃຊ້ get_account_info()** — ມີປະສິດທິພາບກວ່າການເອີ້ນຫຼາຍ method

2. **ໃຊ້ Balance ຄຳນວນຄວາມສ່ຽງ** — ໃຊ້ balance (ບໍ່ແມ່ນ equity) ເພື່ອກຳນົດຂະໜາດ position

3. **ກວດກ່ອນເທຣດ** — ກວດວ່າຍອດເງິນພຽງພໍສະເໝີ

4. **ຕິດຕາມການປ່ຽນແປງ** — ຕິດຕາມຍອດເງິນເພື່ອປະເມີນຜົນງານ

5. **Equity ສະທ້ອນສະພາບຈິງ** — Balance ເປັນຍອດຄົງເຫຼືອຫຼັງລາຍການທີ່ປິດແລ້ວ, ສ່ວນ Equity ແມ່ນມູນຄ່າປັດຈຸບັນ

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_equity](get_equity.md) — ດຶງ equity (balance + P/L ລອຍຕົວ)
- [get_account_info](get_account_info.md) — ດຶງຂໍ້ມູນບັນຊີທັງໝົດໃນຄັ້ງດຽວ

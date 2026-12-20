# ດຶງຂໍ້ມູນບັນຊີ (`get_account_info`)

> **Sugar method:** ສົ່ງຂໍ້ມູນບັນຊີຄົບຖ້ວນກັບມາເປັນ dataclass ທີ່ຈັດໂຄງສ້າງໄວ້ແລ້ວ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_account_info()`
* **ຄ່າທີ່ສົ່ງກັບ:** dataclass `AccountInfo` ທີ່ມີ 10 field
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ ຂໍ້ມູນຂາເຂົ້າ / ຂາອອກ

| ຂໍ້ມູນຂາເຂົ້າ | ປະເພດ | ຄຳອະທິບາຍ |
|-------|------|-------------|
| *None* | - | ບໍ່ຕ້ອງລະບຸພາຣາມິເຕີ |

| ຂໍ້ມູນຂາອອກ | ປະເພດ | ຄຳອະທິບາຍ |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | ຂໍ້ມູນບັນຊີຄົບຖ້ວນ |

**field ຂອງ AccountInfo:**

- `login` (int) — ໝາຍເລກບັນຊີ
- `balance` (float) — ຍອດເງິນບັນຊີ
- `equity` (float) — equity ປັດຈຸບັນ
- `profit` (float) — P/L ລອຍຕົວ
- `margin` (float) — margin ທີ່ໃຊ້ໄປ
- `free_margin` (float) — margin ຄົງເຫຼືອ
- `margin_level` (float) — margin level %
- `leverage` (int) — leverage ຂອງບັນຊີ
- `currency` (str) — ສະກຸນເງິນຂອງບັນຊີ
- `company` (str) — ຊື່ broker

---

## 🏛️ Essentials

* **ມັນແມ່ນຫຍັງ:** method ດຽວທີ່ດຶງຂໍ້ມູນບັນຊີທັງໝົດໃນຄັ້ງດຽວ.
* **ເຫດຜົນທີ່ໃຊ້:** ມີປະສິດທິພາບກວ່າການເອີ້ນ method ແຍກກັນ 10 ຄັ້ງຂຶ້ນໄປ.
* **ຂໍ້ດີ:** ໃຊ້ API call ພຽງຄັ້ງດຽວ ແທນການສົ່ງ request ຫຼາຍຄັ້ງ.

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.get_account_info()
    ↓ calls
MT5Service.get_account_summary()
    ↓ ເອີ້ນຫຼາຍ method
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (ເອີ້ນພາຍໃນ 5 ຄັ້ງ)
AccountHelperService + AccountInformationService
    ↓ MT5 Terminal
```

**ຂັ້ນຕອນການເຮັດວຽກ:**

1. **Sugar Layer:** ເອີ້ນ service ແລະຈັດຜົນລັບໃສ່ dataclass AccountInfo
2. **ຊັ້ນ Service:** ເອີ້ນ gRPC ພາຍໃນ 5 ຄັ້ງ ແລະສົ່ງ AccountSummary ກັບ
3. **Account Layer:** ລວມຜົນຈາກ account_summary() ກັບ account_info_double() 4 ຄັ້ງ
4. **ຜົນລັບ:** ພາບລວມບັນຊີຄົບຖ້ວນໃນ dataclass ດຽວ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## ຄວນໃຊ້ເມື່ອໃດ

**dashboard ບັນຊີ** — ສະແດງຄ່າວັດແທກຂອງບັນຊີທັງໝົດ

**ກວດຄວາມສ່ຽງ** — ກວດຫຼາຍພາຣາມິເຕີໃນຄັ້ງດຽວ

**ບັນທຶກ log** — ເກັບສະຖານະບັນຊີຄົບຖ້ວນ

**ຊ່ວຍຕັດສິນໃຈ** — ເຂົ້າເຖິງຂໍ້ມູນທັງໝົດເພື່ອຂຽນ logic ການເທຣດ

**ປະສິດທິພາບ** — ແທນການເອີ້ນແຕ່ລະ method ຫຼາຍຄັ້ງ

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ດຶງຂໍ້ມູນບັນຊີທັງໝົດໃນຄັ້ງດຽວ

```python
info = await sugar.get_account_info()

print(f"ບັນຊີ:        {info.login}")
print(f"ຍອດເງິນ:      ${info.balance:.2f}")
print(f"ທຶນຄົງເຫຼືອ:       ${info.equity:.2f}")
print(f"P/L:          ${info.profit:+.2f}")
print(f"free margin:  ${info.free_margin:.2f}")
print(f"margin level: {info.margin_level:.2f}%")
print(f"leverage:     1:{info.leverage}")
print(f"ສະກຸນເງິນ:   {info.currency}")
```

---

### 2) ວິທີທີ່ມີປະສິດທິພາບ ແລະບໍ່ມີປະສິດທິພາບ

```python
# ບໍ່ມີປະສິດທິພາບ — ເອີ້ນແຍກ 6 ຄັ້ງ
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# ມີປະສິດທິພາບ — ເອີ້ນຄັ້ງດຽວໄດ້ຄົບ
info = await sugar.get_account_info()
# ເຂົ້າເຖິງຜ່ານ info.balance, info.equity, info.margin ແລະອື່ນໆ
```

---

### 3) ກວດສຸຂະພາບບັນຊີຄົບຖ້ວນ

```python
info = await sugar.get_account_info()

print("=" * 50)
print("ລາຍງານສະພາບບັນຊີ")
print("=" * 50)
print(f"broker:        {info.company}")
print(f"ບັນຊີ:        {info.login}")
print(f"ສະກຸນເງິນ:   {info.currency}")
print(f"leverage:      1:{info.leverage}")
print("-" * 50)
print(f"ຍອດເງິນ:       ${info.balance:>12,.2f}")
print(f"ທຶນຄົງເຫຼືອ:        ${info.equity:>12,.2f}")
print(f"P/L:           ${info.profit:>12,.2f}")
print("-" * 50)
print(f"margin ທີ່ໃຊ້: ${info.margin:>12,.2f}")
print(f"free margin:   ${info.free_margin:>12,.2f}")
print(f"margin level:  {info.margin_level:>11.2f}%")
print("=" * 50)

# ປະເມີນສະພາບບັນຊີ
if info.margin_level < 100:
    status = "CRITICAL"
elif info.margin_level < 200:
    status = "WARNING"
elif info.free_margin < 100:
    status = "LOW MARGIN"
else:
    status = "HEALTHY"

print(f"ສະຖານະ: {status}")
```

---

## method ທີ່ກ່ຽວຂ້ອງ

**getter ແຍກແຕ່ລະຄ່າ (ປະສິດທິພາບຕ່ຳກວ່າ):**

* `get_balance()` — ດຶງສະເພາະ balance
* `get_equity()` — ດຶງສະເພາະ equity
* `get_margin()` — ດຶງສະເພາະ margin
* `get_free_margin()` — ດຶງສະເພາະ free margin
* `get_margin_level()` — ດຶງສະເພາະ margin level
* `get_floating_profit()` — ດຶງສະເພາະ P/L ລອຍຕົວ

**ແນວທາງທີ່ແນະນຳ:**

```python
# ຖ້າຕ້ອງການ 1-2 ຄ່າ:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# ຖ້າຕ້ອງການ 3 ຄ່າຂຶ້ນໄປ:
info = await sugar.get_account_info()
# ໃຊ້ info.balance, info.equity, info.margin ແລະອື່ນໆ
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

### 1) ເອີ້ນຫຼາຍຄັ້ງ ທັງທີ່ເອີ້ນຄັ້ງດຽວກໍພໍ

```python
# ຜິດ — ສິ້ນເປືອງການເອີ້ນ
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# ມີການເດີນທາງໄປກັບ gRPC 4 ຮອບ!

# ຖືກຕ້ອງ — ເຮັດວຽກໄດ້ມີປະສິດທິພາບ
info = await sugar.get_account_info()
# ເອີ້ນຄັ້ງດຽວ ແລະເຂົ້າເຖິງໄດ້ທຸກ field
```

### 2) ໃຊ້ dataclass ບໍ່ຖືກວິທີ

```python
# ຜິດ — ສ້າງຄ່າຊ້ຳ ທັງທີ່ມີຢູ່ແລ້ວ
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# ໃຊ້ info ໂດຍກົງໄດ້ເລີຍ

# ຖືກຕ້ອງ — ໃຊ້ dataclass ຕາມທີ່ໄດ້ມາ
info = await sugar.get_account_info()
print(f"ຍອດເງິນ: ${info.balance:.2f}")
print(f"ທຶນຄົງເຫຼືອ: ${info.equity:.2f}")
```

---

## ເຄັດລັບ

1. **ໃຊ້ໃນ dashboard** — ເໝາະສຳລັບສະແດງສະຖານະບັນຊີຄົບຖ້ວນ

2. **ເກັບຜົນໄວ້ໃຊ້ຊ້ຳ** — ຖ້າຕ້ອງໃຊ້ຫຼາຍ field ໃຫ້ເອີ້ນຄັ້ງດຽວແລ້ວນຳຜົນກັບມາໃຊ້

3. **ຂໍ້ດີຂອງ dataclass** — ມີ type hint ແລະລາຍການແນະນຳໃນ IDE

4. **ກວດສຸຂະພາບ margin** — ໃຊ້ `margin_level` ແລະ `free_margin` ເພື່ອຕິດຕາມຄວາມສ່ຽງ

5. **ຂໍ້ດີຂອງການເອີ້ນຄັ້ງດຽວ** — ມີປະສິດທິພາບກວ່າການເອີ້ນແຍກຫຼາຍ method

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_balance](get_balance.md) — ດຶງຍອດເງິນບັນຊີປັດຈຸບັນ
- [get_equity](get_equity.md) — ດຶງ equity (balance + P/L ລອຍຕົວ)
- [get_margin](get_margin.md) — ດຶງ margin ທີ່ໃຊ້ໄປ

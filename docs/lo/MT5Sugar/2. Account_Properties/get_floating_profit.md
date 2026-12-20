# ດຶງກຳໄລລອຍຕົວ (`get_floating_profit`)

> **Sugar method:** ສົ່ງ P/L ທີ່ຍັງບໍ່ຮັບຮູ້ຂອງ position ທີ່ເປີດຢູ່ທັງໝົດກັບມາ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_floating_profit()`
* **ຄ່າທີ່ສົ່ງກັບ:** ກຳໄລ/ຂາດທຶນລອຍຕົວໃນຮູບແບບ `float`
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ ຂໍ້ມູນຂາເຂົ້າ / ຂາອອກ

| ຂໍ້ມູນຂາເຂົ້າ | ປະເພດ | ຄຳອະທິບາຍ |
|-------|------|-------------|
| *None* | - | ບໍ່ຕ້ອງລະບຸພາຣາມິເຕີ |

| ຂໍ້ມູນຂາອອກ | ປະເພດ | ຄຳອະທິບາຍ |
|--------|------|-------------|
| `profit` | `float` | ກຳໄລລອຍຕົວລວມ (ຄ່າບວກ) ຫຼືຂາດທຶນ (ຄ່າລົບ) |

---

## 🏛️ Essentials

* **ມັນແມ່ນຫຍັງ:** ຜົນລວມກຳໄລ/ຂາດທຶນທີ່ຍັງບໍ່ຮັບຮູ້ຈາກ position ທີ່ເປີດຢູ່ທັງໝົດ.
* **ເຫດຜົນທີ່ໃຊ້:** ຕິດຕາມຜົນງານແບບ real-time ໂດຍບໍ່ຕ້ອງປິດ position.
* **ສູດ:** P/L ລອຍຕົວ = Equity - Balance

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.get_floating_profit()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5 Terminal
```

**ຂັ້ນຕອນການເຮັດວຽກ:**

1. **Sugar Layer:** ເອີ້ນ service ໂດຍໃຊ້ constant ACCOUNT_PROFIT
2. **ຊັ້ນ Service:** ຂໍ property profit ຈາກ account
3. **Account Layer:** ເອີ້ນ gRPC ໄປຫາ terminal
4. **ຜົນລັບ:** P/L ລວມຂອງ position ທີ່ເປີດຢູ່ທັງໝົດ; ປ່ຽນຕາມແຕ່ລະ tick

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ຕິດຕາມຜົນງານ** — ເບິ່ງກຳໄລໂດຍບໍ່ຕ້ອງປິດ position

**ຈັດການຄວາມສ່ຽງ** — ກວດວ່າຂາດທຶນເກີນຂີດຈຳກັດຫຼືບໍ່

**ກຳນົດຈັງຫວະຮັບກຳໄລ** — ຕັດສິນໃຈວ່າຈະປິດ position ທີ່ມີກຳໄລເມື່ອໃດ

**ຕິດຕາມ stop loss** — ກວດວ່າຂາດທຶນຍັງຢູ່ໃນຂອບເຂດຫຼືບໍ່

**ສະແດງໃນ dashboard** — ສະແດງ P/L ບັນຊີແບບ real-time

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ກວດ P/L ລອຍຕົວພື້ນຖານ

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"ກຳໄລ: +${profit:.2f}")
else:
    print(f"ຂາດທຶນ: ${profit:.2f}")

# ຜົນທີ່ສະແດງ: Profit: +$125.50
```

---

### 2) ຕິດຕາມຜົນງານທຽບກັບ balance

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# ກວດສອບ: equity ຄວນເທົ່າກັບ balance + floating_pl
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"Balance ເລີ່ມຕົ້ນ: ${balance:.2f}")
print(f"P/L ລອຍຕົວ:     ${floating_pl:+.2f}")
print(f"Equity ປັດຈຸບັນ:   ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"ຜົນຕອບແທນ:      {profit_percent:+.2f}%")
```

---

### 3) ຈັດການຄວາມສ່ຽງ — ປິດເມື່ອຂາດທຶນເກີນຂີດຈຳກັດ

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"ຍອດເງິນ:      ${balance:.2f}")
print(f"P/L ລອຍຕົວ: ${floating_pl:+.2f}")
print(f"ຂາດທຶນສູງສຸດ: -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("ຂາດທຶນເກີນຂີດຈຳກັດ — ກຳລັງປິດ position ທັງໝົດ")
    await sugar.close_all_positions()
```

---

## method ທີ່ກ່ຽວຂ້ອງ

**method ສຳລັບຕິດຕາມ P/L:**

* `get_balance()` — ເງິນຕົ້ນທຶນ + ຜົນຈາກລາຍການທີ່ປິດແລ້ວ
* `get_equity()` — Balance + P/L ລອຍຕົວ
* `get_total_profit()` — ຊື່ຮຽກອີກແບບຂອງ get_floating_profit()
* `get_profit_by_symbol()` — P/L ຂອງ symbol ທີ່ລະບຸ
* `get_profit()` — ກຳໄລຍ້ອນຫຼັງໃນໄລຍະທີ່ກຳນົດ

**ຄວາມສຳພັນຂອງ P/L:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# ສອງວິທີນີ້ໃຫ້ຜົນຄືກັນ:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

### 1) ສັບສົນກຳໄລລອຍຕົວກັບກຳໄລທີ່ຮັບຮູ້ແລ້ວ

```python
# ຜິດ — ກຳໄລລອຍຕົວຍັງບໍ່ແມ່ນກຳໄລທີ່ຮັບຮູ້ແລ້ວ
floating_pl = await sugar.get_floating_profit()
print(f"ໄດ້ກຳໄລ ${floating_pl:.2f}")  # ຍັງບໍ່ທັນຮັບຮູ້ເປັນກຳໄລຈິງ!

# ຖືກຕ້ອງ — ຈະຮັບຮູ້ເປັນກຳໄລຈິງເມື່ອປິດ position ແລ້ວ
balance_before = await sugar.get_balance()
# ... ປິດ position ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"ກຳໄລທີ່ຮັບຮູ້ແລ້ວ: ${realized_profit:.2f}")
```

### 2) ບໍ່ຈັດການຄ່າຕິດລົບ

```python
# ຜິດ — ຄິດວ່າ profit ເປັນຄ່າບວກສະເໝີ
profit = await sugar.get_floating_profit()
print(f"ກຳໄລ: ${profit:.2f}")  # ອາດສັບສົນເມື່ອຄ່າຕິດລົບ!

# ຖືກຕ້ອງ — ສະແດງເຄື່ອງໝາຍໃຫ້ຊັດເຈນ
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"ກຳໄລ: +${profit:.2f}")
else:
    print(f"ຂາດທຶນ: ${profit:.2f}")
```

---

## ເຄັດລັບ

1. **ອັບເດດແບບ real-time** — P/L ລອຍຕົວປ່ຽນຕາມລາຄາແຕ່ລະ tick

2. **ຍັງບໍ່ແມ່ນກຳໄລຈິງຈົນກວ່າຈະປິດ** — ກຳໄລລອຍຕົວອາດຫາຍໄປກ່ອນປິດ position

3. **ໃຊ້ຕິດຕາມ** — ຕິດຕາມຄ່ານີ້ ແຕ່ຢ່າໃຊ້ມັນເປັນຂໍ້ມູນດຽວໃນການຕັດສິນໃຈ

4. **ສູດ Equity** — Equity = Balance + P/L ລອຍຕົວ (ສະເໝີ)

5. **ຕິດຕາມແຍກຕາມ symbol** — ໃຊ້ `get_profit_by_symbol()` ກັບແຕ່ລະ symbol

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_equity](get_equity.md) — ດຶງ equity (balance + P/L ລອຍຕົວ)
- [get_balance](get_balance.md) — ດຶງຍອດເງິນບັນຊີປັດຈຸບັນ
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) — ດຶງກຳໄລຂອງ symbol ທີ່ລະບຸ

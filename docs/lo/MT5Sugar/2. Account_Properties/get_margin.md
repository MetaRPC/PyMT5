# ດຶງ margin ທີ່ໃຊ້ໄປ (`get_margin`)

> **Sugar method:** ດຶງ margin ທີ່ກຳລັງຖືກໃຊ້ (ເງິນທີ່ຖືກລັອກໄວ້) ດ້ວຍຄຳສັ່ງດຽວ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_margin()`
* **ຄ່າທີ່ສົ່ງກັບ:** margin ທີ່ໃຊ້ໄປໃນຮູບແບບ `float`
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def get_margin(self) -> float
```

---

## ℹ️ ຂໍ້ມູນຂາເຂົ້າ / ຂາອອກ

| ຂໍ້ມູນຂາເຂົ້າ | ປະເພດ | ຄຳອະທິບາຍ |
|-------|------|-------------|
| *None* | - | ບໍ່ຕ້ອງລະບຸພາຣາມິເຕີ |

| ຂໍ້ມູນຂາອອກ | ປະເພດ | ຄຳອະທິບາຍ |
|--------|------|-------------|
| `margin` | `float` | margin ທີ່ກຳລັງໃຊ້ຢູ່ |

---

## 🏛️ Essentials

* **ມັນແມ່ນຫຍັງ:** ຜົນລວມ margin ທີ່ຖືກລັອກໄວ້ສຳລັບ position ທີ່ເປີດຢູ່ທັງໝົດ.
* **ເຫດຜົນທີ່ໃຊ້:** ກວດ margin ທີ່ເຫຼືອກ່ອນເປີດລາຍການໃໝ່ ແລະຄຳນວນ margin level.
* **ສູດ:** margin ລວມທີ່ຕ້ອງໃຊ້ເພື່ອຄົງ position ທີ່ເປີດຢູ່.

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.get_margin()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5 Terminal
```

**ຂັ້ນຕອນການເຮັດວຽກ:**

1. **Sugar Layer:** ເອີ້ນ service ໂດຍໃຊ້ constant ACCOUNT_MARGIN
2. **ຊັ້ນ Service:** ເອີ້ນ account ໂດຍສົ່ງ property_id ຂອງ margin
3. **Account Layer:** ເອີ້ນ gRPC ໂດຍສົ່ງ property enum ທີ່ກຳນົດ
4. **ຜົນລັບ:** ໄດ້ຄ່າ margin ທີ່ໃຊ້ໄປໃນຮູບແບບ float

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ກ່ອນເທຣດ** — ກວດວ່າມີ free margin ພໍເປີດ position ໃໝ່ຫຼືບໍ່

**ຈັດການຄວາມສ່ຽງ** — ຕິດຕາມ margin ທີ່ໃຊ້ທຽບກັບຂະໜາດບັນຊີ

**ຄຳນວນ margin level** — (Equity / Margin) * 100

**ກຳນົດຂະໜາດ position** — ຢ່າໃຫ້ເກີນຂີດຈຳກັດ margin

**ຫຼາຍ position** — ຕິດຕາມຍອດ margin ລວມທີ່ໃຊ້ໄປ

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ການໃຊ້ພື້ນຖານ

```python
margin = await sugar.get_margin()
print(f"margin ທີ່ໃຊ້: ${margin:.2f}")
# Output: Used Margin: $500.00
```

---

### 2) ກວດ margin ທີ່ເຫຼືອກ່ອນເທຣດ

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"ທຶນຄົງເຫຼືອ:        ${equity:.2f}")
print(f"margin ທີ່ໃຊ້:   ${margin:.2f}")
print(f"free margin:   ${free_margin:.2f}")

if free_margin < 100:
    print("free margin ບໍ່ພໍສຳລັບເທຣດ")
```

---

### 3) ຄຳນວນ margin level

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"margin level: {margin_level:.2f}%")

    if margin_level < 200:
        print("ຄຳເຕືອນ: margin level ຕ່ຳ")
    elif margin_level < 100:
        print("ອັນຕະລາຍ: ສ່ຽງຕໍ່ stop-out!")
else:
    print("ບໍ່ມີ position ທີ່ເປີດຢູ່")
```

---

## method ທີ່ກ່ຽວຂ້ອງ

**method ທີ່ກ່ຽວກັບ margin:**

* `get_free_margin()` — margin ທີ່ຍັງໃຊ້ເທຣດໄດ້
* `get_margin_level()` — ອັດຕາສ່ວນ margin level
* `get_equity()` — ມູນຄ່າບັນຊີປັດຈຸບັນ
* `calculate_required_margin()` — ຄຳນວນ margin ສຳລັບແຜນເທຣດ
* `get_account_info()` — ດຶງຂໍ້ມູນບັນຊີທັງໝົດ ລວມທັງ margin

**ການຄຳນວນ margin:**

```python
# ຄຳນວນດ້ວຍຕົນເອງ
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# ຫຼືໃຊ້ method ສະເພາະ
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

### 1) ສັບສົນ margin ກັບ balance

```python
# ຜິດ — margin ບໍ່ແມ່ນ balance
margin = await sugar.get_margin()
print(f"ມີເງິນ ${margin:.2f}")  # ເງິນນີ້ຖືກລັອກໄວ້ ບໍ່ແມ່ນເງິນທີ່ຍັງໃຊ້ໄດ້!

# ຖືກຕ້ອງ — ໃຊ້ balance ຫຼື equity
balance = await sugar.get_balance()
print(f"ຍອດເງິນ: ${balance:.2f}")
```

### 2) ບໍ່ກວດ margin ກ່ອນເທຣດ

```python
# ຜິດ — ເປີດລາຍການເທຣດໂດຍບໍ່ກວດ margin
ticket = await sugar.buy_market("EURUSD", 1.0)  # Might fail!

# ຖືກຕ້ອງ — ກວດ free margin ກ່ອນ
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("margin ບໍ່ພຽງພໍ")
```

---

## ເຄັດລັບ

1. **margin ເປັນສູນ = ບໍ່ມີ position** — margin ຈະເປັນ 0 ເມື່ອບໍ່ມີ position ເປີດຢູ່

2. **margin ກັບ leverage** — ເມື່ອ leverage ຕ່ຳລົງ ຈະຕ້ອງໃຊ້ margin ຫຼາຍຂຶ້ນ

3. **ຕິດຕາມ margin level** — ຮັກສາ margin level ໃຫ້ສູງກວ່າ 200% ເພື່ອຄວາມປອດໄພ

4. **ໃຊ້ get_free_margin()** — ງ່າຍກວ່າການຄຳນວນ equity - margin ເອງ

5. **ຄຳນວນກ່ອນເທຣດ** — ໃຊ້ `calculate_required_margin()` ເພື່ອວາງແຜນລາຍການເທຣດ

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_free_margin](get_free_margin.md) — ດຶງ margin ທີ່ຍັງໃຊ້ເທຣດໄດ້
- [get_margin_level](get_margin_level.md) — ດຶງອັດຕາສ່ວນ margin level
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) — ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້ສຳລັບເທຣດ

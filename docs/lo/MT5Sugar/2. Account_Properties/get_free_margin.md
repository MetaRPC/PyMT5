# ດຶງ free margin (`get_free_margin`)

> **Sugar method:** ດຶງ margin ທີ່ພ້ອມໃຊ້ເປີດ position ໃໝ່ໄດ້ດ້ວຍຄຳສັ່ງດຽວ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_free_margin()`
* **ຄ່າທີ່ສົ່ງກັບ:** free margin ໃນຮູບແບບ `float`
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ ຂໍ້ມູນຂາເຂົ້າ / ຂາອອກ

| ຂໍ້ມູນຂາເຂົ້າ | ປະເພດ | ຄຳອະທິບາຍ |
|-------|------|-------------|
| *None* | - | ບໍ່ຕ້ອງລະບຸພາຣາມິເຕີ |

| ຂໍ້ມູນຂາອອກ | ປະເພດ | ຄຳອະທິບາຍ |
|--------|------|-------------|
| `free_margin` | `float` | margin ທີ່ຍັງໃຊ້ເທຣດໄດ້ |

---

## 🏛️ Essentials

* **ມັນແມ່ນຫຍັງ:** Equity ຫັກ margin ທີ່ໃຊ້ໄປ; ຄືຈຳນວນເງິນທີ່ຍັງໃຊ້ເປີດ position ໃໝ່ໄດ້.
* **ເຫດຜົນທີ່ໃຊ້:** ກວດວ່າມີ margin ພຽງພໍກ່ອນເປີດອໍເດີ.
* **ສູດ:** Free Margin = Equity - Used Margin

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.get_free_margin()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5 Terminal
```

**ຂັ້ນຕອນການເຮັດວຽກ:**

1. **Sugar Layer:** ເອີ້ນ service ໂດຍໃຊ້ constant ACCOUNT_MARGIN_FREE
2. **ຊັ້ນ Service:** ຂໍ property ທີ່ລະບຸຈາກ account
3. **Account Layer:** ເອີ້ນ gRPC ໂດຍສົ່ງ property enum
4. **ຜົນລັບ:** margin ທີ່ MT5 ຄຳນວນໃຫ້ ແລະຍັງພ້ອມໃຊ້

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ກ່ອນເທຣດ** — ກວດກ່ອນເປີດ position ໃໝ່ທຸກຄັ້ງ

**ກຳນົດຂະໜາດ position** — ຄຳນວນ volume ສູງສຸດທີ່ຍັງປອດໄພ

**ຈັດການຄວາມສ່ຽງ** — ເຫຼືອ margin ສຳຮອງໃຫ້ພຽງພໍ

**ຫຼາຍ order** — ກວດ margin ທີ່ຕ້ອງໃຊ້ສຳລັບແຜນເທຣດ

**ປ້ອງກັນຄວາມຜິດພາດ** — ຫຼີກລ້ຽງ error "not enough money"

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ກວດກ່ອນເປີດ position

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("margin ບໍ່ພໍສຳລັບເທຣດ")
    return

# ສາມາດດຳເນີນການໄດ້ຢ່າງປອດໄພ
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) ຄຳນວນຂະໜາດ position ສູງສຸດ

```python
free_margin = await sugar.get_free_margin()
# ສົມມຸດວ່າ 1 lot ຕ້ອງໃຊ້ margin ປະມານ 1000
max_lots = free_margin / 1000

print(f"free margin:  ${free_margin:.2f}")
print(f"lot ສູງສຸດ:    {max_lots:.2f}")

# ແນະນຳ: ໃຊ້ calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) ຕິດຕາມສະພາບ margin

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"ທຶນຄົງເຫຼືອ:       ${equity:.2f}")
print(f"margin ທີ່ໃຊ້: ${margin:.2f}")
print(f"free margin:  ${free_margin:.2f}")
print(f"margin level: {margin_level:.0f}%")

if free_margin < 500:
    print("ຄຳເຕືອນ: free margin ຕ່ຳ!")
```

---

## method ທີ່ກ່ຽວຂ້ອງ

**method ທີ່ກ່ຽວກັບ margin:**

* `get_margin()` — margin ທີ່ກຳລັງໃຊ້
* `get_equity()` — ມູນຄ່າລວມຂອງບັນຊີ
* `get_margin_level()` — ອັດຕາສ່ວນ margin level
* `calculate_required_margin()` — ຄຳນວນ margin ສຳລັບແຜນເທຣດ
* `can_open_position()` — ກວດວ່າສາມາດເປີດ position ໄດ້ຫຼືບໍ່

**ຕົວຢ່າງການກວດ margin:**
```python
# ກວດດ້ວຍຕົນເອງ
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # ສາມາດຊື້ຂາຍໄດ້ຢ່າງປອດໄພ
    pass

# ຫຼືໃຊ້ helper
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

### 1) ບໍ່ກວດ margin ກ່ອນເທຣດ

```python
# ຜິດ — ເທຣດໂດຍບໍ່ກວດ margin
ticket = await sugar.buy_market("EURUSD", 1.0)  # ອາດລົ້ມເຫຼວ!

# ຖືກຕ້ອງ — ກວດ free margin ກ່ອນ
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # ເປັນພຽງຄ່າປະມານ
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) ໃຊ້ຄ່າ margin ທີ່ບໍ່ເປັນປັດຈຸບັນ

```python
# ຜິດ — ກວດຄັ້ງດຽວແລ້ວນຳຄ່າມາໃຊ້ຊ້ຳ
free_margin = await sugar.get_free_margin()
# ... ຕໍ່ມາ ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # margin ອາດປ່ຽນແລ້ວ!

# ຖືກຕ້ອງ — ກວດກ່ອນເທຣດແຕ່ລະຄັ້ງ
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## ເຄັດລັບ

1. **ກວດສະເໝີ** — ຢ່າເທຣດກ່ອນກວດ free margin

2. **ໃຊ້ calculate_required_margin()** — ແມ່ນຍຳກວ່າການຄຳນວນຄ່າປະມານ

3. **ເຫຼືອ margin ສຳຮອງ** — ຢ່າໃຊ້ free margin ທັງໝົດ (ຄວນເຫຼືອ 20-30% ໄວ້ເພື່ອຄວາມປອດໄພ)

4. **margin ປ່ຽນແປງ** — free margin ອັບເດດຕາມລາຄາແຕ່ລະ tick

5. **ໃຊ້ can_open_position()** — ກວດ margin ພ້ອມກັບການກວດອື່ນໆ

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_margin](get_margin.md) — ດຶງ margin ທີ່ໃຊ້ໄປ
- [get_margin_level](get_margin_level.md) — ດຶງອັດຕາສ່ວນ margin level
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) — ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້ສຳລັບເທຣດ

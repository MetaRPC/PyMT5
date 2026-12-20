# ດຶງ margin level (`get_margin_level`)

> **Sugar method:** ດຶງອັດຕາສ່ວນ margin level (Equity/Margin × 100) ດ້ວຍຄຳສັ່ງດຽວ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_margin_level()`
* **ຄ່າທີ່ສົ່ງກັບ:** margin level ໃນຮູບແບບ `float` (ເປັນເປີເຊັນ)
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ ຂໍ້ມູນຂາເຂົ້າ / ຂາອອກ

| ຂໍ້ມູນຂາເຂົ້າ | ປະເພດ | ຄຳອະທິບາຍ |
|-------|------|-------------|
| *None* | - | ບໍ່ຕ້ອງລະບຸພາຣາມິເຕີ |

| ຂໍ້ມູນຂາອອກ | ປະເພດ | ຄຳອະທິບາຍ |
|--------|------|-------------|
| `margin_level` | `float` | ອັດຕາສ່ວນ margin level |

---

## 🏛️ Essentials

* **ມັນແມ່ນຫຍັງ:** ອັດຕາສ່ວນ equity ທຽບກັບ margin ທີ່ໃຊ້ ສະແດງເປັນເປີເຊັນ.
* **ເຫດຜົນທີ່ໃຊ້:** ຕິດຕາມສະພາບບັນຊີ ແລະຫຼີກລ້ຽງ margin call.
* **ສູດ:** Margin Level = (Equity / Used Margin) × 100

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.get_margin_level()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5 Terminal
```

**ຂັ້ນຕອນການເຮັດວຽກ:**

1. **Sugar Layer:** ເອີ້ນ service ໂດຍໃຊ້ constant ACCOUNT_MARGIN_LEVEL
2. **ຊັ້ນ Service:** ຂໍ property margin level
3. **Account Layer:** ເອີ້ນ gRPC ໄປຫາ terminal
4. **ຜົນລັບ:** margin level ທີ່ MT5 ຄຳນວນໄວ້ແລ້ວ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ຕິດຕາມຄວາມສ່ຽງ** — ກວດຄວາມປອດໄພຂອງບັນຊີຢ່າງຕໍ່ເນື່ອງ

**ປ້ອງກັນ stop-out** — ຫຼີກລ້ຽງການຖືກບັງຄັບປິດ position

**ຈັດການ position** — ຕັດສິນໃຈວ່າຈະປິດ ຫຼືຫຼຸດຂະໜາດ position ເມື່ອໃດ

**ຂີດຈຳກັດການເທຣດ** — ກຳນົດຄ່າ margin level ຂັ້ນຕ່ຳ

**ລະບົບອັດຕະໂນມັດ** — ເລີ່ມສົ່ງການເຕືອນ ຫຼືດຳເນີນການຕາມລະດັບ

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ກວດ margin level ພື້ນຖານ

```python
margin_level = await sugar.get_margin_level()
print(f"margin level: {margin_level:.2f}%")

if margin_level < 200:
    print("ຄຳເຕືອນ: margin level ຕ່ຳ")
# ຜົນທີ່ສະແດງ: Margin Level: 450.00%
```

---

### 2) ຈັດການ position ຕາມຄວາມສ່ຽງ

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("ວິກິດ: ໃກ້ຮອດ stop-out ແລ້ວ!")
    # ປິດ position ທີ່ຂາດທຶນ
    await sugar.close_all_positions()
elif margin_level < 200:
    print("ຄຳເຕືອນ: ຫຼຸດຄວາມສ່ຽງລົງ")
    # ປິດ position 50%
elif margin_level > 500:
    print("ເທຣດໄດ້ຢ່າງປອດໄພ")
```

---

### 3) ແຜງສະແດງສະຖານະ margin ແບບຄົບຖ້ວນ

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("ແຜງສະແດງສະພາບ MARGIN")
print("=" * 40)
print(f"ທຶນຄົງເຫຼືອ:        ${equity:>10,.2f}")
print(f"margin ທີ່ໃຊ້:   ${margin:>10,.2f}")
print(f"free margin:   ${free_margin:>10,.2f}")
print(f"margin level:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "DANGER"
elif margin_level < 200:
    status = "WARNING"
else:
    status = "HEALTHY"

print(f"ສະຖານະ: {status}")
```

---

## method ທີ່ກ່ຽວຂ້ອງ

**method ສຳລັບວິເຄາະ margin:**

* `get_equity()` — ມູນຄ່າລວມຂອງບັນຊີ
* `get_margin()` — margin ທີ່ໃຊ້ໄປ
* `get_free_margin()` — margin ທີ່ຍັງໃຊ້ໄດ້
* `get_balance()` — ຍອດເງິນບັນຊີ
* `get_account_info()` — ດຶງຂໍ້ມູນບັນຊີທັງໝົດໃນຄັ້ງດຽວ

**ວິທີເຂົ້າໃຈ margin level:**
```python
# ຄຳນວນດ້ວຍຕົນເອງ
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# ຫຼືດຶງຄ່າໂດຍກົງຈາກ MT5
margin_level = await sugar.get_margin_level()

# ຄ່າທັງສອງຄວນກົງກັນ
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

### 1) ບໍ່ເຂົ້າໃຈເກນ margin level

```python
# ຜິດ — ບໍ່ຮູ້ຂີດຈຳກັດຂອງ broker
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("ຕ້ອງປິດ position")  # ຊ້າເກີນໄປ!

# ຖືກຕ້ອງ — ດຳເນີນການແຕ່ເນີ່ນໆ
if margin_level < 200:
    print("ຫຼຸດຄວາມສ່ຽງລົງດຽວນີ້")
elif margin_level < 100:
    print("ວິກິດ: ປິດ position ທັນທີ")
```

### 2) ບໍ່ຈັດການກໍລະນີ margin ເປັນສູນ

```python
# ຜິດ — ຈະຫານດ້ວຍສູນເມື່ອບໍ່ມີ position
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # ຈະເກີດ error ຖ້າ margin = 0!

# ຖືກຕ້ອງ — ໃຊ້ get_margin_level() ຫຼືກວດກ່ອນ
margin_level = await sugar.get_margin_level()
# ຫຼືຄຳນວນເອງໂດຍກວດກ່ອນ:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## ເຄັດລັບ

1. **ເກນຂອງ broker** — stop-out ໂດຍທົ່ວໄປຢູ່ທີ່ 20-50%, margin call ຢູ່ທີ່ 80-100%

2. **ຕິດຕາມຕໍ່ເນື່ອງ** — ເມື່ອເທຣດຈິງ ຄວນກວດທຸກສອງສາມນາທີ

3. **ຕັ້ງການເຕືອນ** — ເຕືອນເມື່ອຄ່າຢູ່ທີ່ 200%, 150% ແລະ 100%

4. **ດຳເນີນການແຕ່ເນີ່ນໆ** — ຢ່າລໍຖ້າໃຫ້ເກີດ margin call; ຫຼຸດ position ເມື່ອຮອດ 200%

5. **ຄ່າສູນ = ບໍ່ມີ position** — margin level ຈະເປັນ 0 ເມື່ອບໍ່ມີ position ເປີດຢູ່

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_margin](get_margin.md) — ດຶງ margin ທີ່ໃຊ້ໄປ
- [get_free_margin](get_free_margin.md) — ດຶງ margin ທີ່ຍັງໃຊ້ເທຣດໄດ້
- [get_equity](get_equity.md) — ດຶງ equity (balance + P/L ລອຍຕົວ)

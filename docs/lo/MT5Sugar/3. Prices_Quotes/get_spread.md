# ດຶງ Spread (`get_spread`)

> **Sugar method:** ດຶງ Spread ປັດຈຸບັນ (ASK - BID) ເປັນໜ່ວຍລາຄາ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_spread(symbol)`
* **ຄ່າທີ່ສົ່ງກັບ:** Spread ໃນຮູບແບບ `float` (ເປັນໜ່ວຍລາຄາ, ບໍ່ແມ່ນ pips)
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ ຂໍ້ມູນຂາເຂົ້າ / ຂາອອກ

| ຂໍ້ມູນຂາເຂົ້າ | ປະເພດ | ຄຳອະທິບາຍ |
|-------|------|-------------|
| `symbol` | `Optional[str]` | symbol ສຳລັບເທຣດ (ເຊັ່ນ "EURUSD"); ຖ້າບໍ່ລະບຸ ຈະໃຊ້ default_symbol |

| ຂໍ້ມູນຂາອອກ | ປະເພດ | ຄຳອະທິບາຍ |
|--------|------|-------------|
| `spread` | `float` | Spread ປັດຈຸບັນ (ASK - BID) ເປັນໜ່ວຍລາຄາ |

---

## 🏛️ ສິ່ງສຳຄັນ

* **ມັນແມ່ນຫຍັງ:** Spread = ASK - BID, ຄືຕົ້ນທຶນທີ່ຈ່າຍໃຫ້ broker ໃນແຕ່ລະລາຍການເທຣດ.
* **ເຫດຜົນທີ່ໃຊ້:** ປະເມີນຕົ້ນທຶນການເທຣດ ແລະເລືອກຊ່ວງທີ່ Spread ຕ່ຳ.
* **ສູດ:** Spread (pips) = (ASK - BID) × 10000 (ສຳລັບ EURUSD)

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.get_spread(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**ການຄຳນວນ:** Sugar layer ຄຳນວນ `tick.ask - tick.bid`

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ວິເຄາະຕົ້ນທຶນ** — ເຂົ້າໃຈຄ່າໃຊ້ຈ່າຍໃນການເທຣດ

**ເລືອກເວລາເທຣດ** — ເລືອກຊ່ວງທີ່ Spread ຕ່ຳ

**ປຽບທຽບ broker** — ປຽບທຽບຕົ້ນທຶນການປະມວນຜົນ order

**Scalping** — ສຳຄັນຫຼາຍສຳລັບກົນລະຍຸດລະຍະສັ້ນ

**ຄຳນວນຄວາມສ່ຽງ** — ລວມ Spread ໃນການຄຳນວນ P/L

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ກວດ Spread ປັດຈຸບັນ

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Convert to pips

print(f"EURUSD Spread: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# ຜົນທີ່ສະແດງ: Spread (pips): 1.2
```

---

### 2) ລໍໃຫ້ Spread ຕ່ຳກ່ອນເທຣດ

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"Spread ດີ: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread ສູງເກີນໄປ: {spread_pips:.1f} pips — ກຳລັງລໍ")
```

---

### 3) ຄຳນວນລາຄາທຶນຄືນ

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# ຫຼັງຊື້ທີ່ ASK ລາຄາຕ້ອງຂຶ້ນເທົ່າກັບ Spread ຈຶ່ງຈະທຶນຄືນ
breakeven = ask + spread

print(f"ລາຄາເຂົ້າ (ASK): {ask:.5f}")
print(f"Spread:       {spread:.5f}")
print(f"ລາຄາທຶນຄືນ:  {breakeven:.5f}")
print(f"ຕ້ອງເຄື່ອນ {spread * 10000:.1f} pips ຈຶ່ງຈະໄດ້ກຳໄລ")
```

---

## method ທີ່ກ່ຽວຂ້ອງ

**method ກ່ຽວກັບລາຄາ:**

* `get_bid()` — ລາຄາ BID
* `get_ask()` — ລາຄາ ASK
* `get_price_info()` — ຂໍ້ມູນລາຄາຄົບຖ້ວນ ລວມທັງ Spread
* `get_symbol_info()` — ພາຣາມິເຕີ symbol ລວມທັງ Spread ໂດຍທົ່ວໄປ

**ຄຳນວນເອງ:**

```python
# method ນີ້ຄຳນວນໃຫ້ອັດຕະໂນມັດ:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# ຫຼືໃຊ້ get_spread() ໂດຍກົງ:
spread = await sugar.get_spread("EURUSD")
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

### 1) ສັບສົນໜ່ວຍລາຄາກັບ pips

```python
# ຜິດ — Spread ເປັນໜ່ວຍລາຄາ, ບໍ່ແມ່ນ pips
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # ຜິດ! ສະແດງ 0.00012, ບໍ່ແມ່ນ 1.2

# ຖືກຕ້ອງ — ແປງເປັນ pips
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### 2) ບໍ່ລວມ Spread ໃນການຄຳນວນກຳໄລ

```python
# ຜິດ — ບໍ່ຄຳນຶງເຖິງ Spread
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # ບໍ່ໄດ້ລວມ Spread!

# ຖືກຕ້ອງ — ລວມ Spread ແລ້ວ
# ເມື່ອຊື້ທີ່ ASK ແລະຂາຍທີ່ BID, Spread ຈະເປັນຕົ້ນທຶນໂດຍອັດຕະໂນມັດ
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # ລວມຕົ້ນທຶນ Spread ແລ້ວ
```

---

## ເຄັດລັບ

1. **ປ່ຽນຕາມເວລາ** — Spread ມັກກວ້າງຂຶ້ນເມື່ອສະພາບຄ່ອງຕ່ຳ (ຊ່ວງຂ່າວ ຫຼືເປີດ/ປິດຕະຫຼາດ)

2. **ຍິ່ງຕ່ຳຍິ່ງດີ** — Spread EURUSD ໂດຍທົ່ວໄປ: 0.5-2 pips

3. **ຕົ້ນທຶນທີ່ມອງບໍ່ເຫັນ** — ຈ່າຍ Spread ໃນທຸກລາຍການ ທັງຕອນເຂົ້າແລະອອກ

4. **ກະທົບຕໍ່ Scalping** — Spread ສູງອາດເຮັດໃຫ້ເທຣດລະຍະສັ້ນບໍ່ມີກຳໄລ

5. **ໃຊ້ get_price_info()** — ດຶງ BID, ASK ແລະ Spread ດ້ວຍການເອີ້ນຄັ້ງດຽວ

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_bid](get_bid.md) — ດຶງລາຄາ BID
- [get_ask](get_ask.md) — ດຶງລາຄາ ASK
- [get_price_info](get_price_info.md) — ດຶງ BID, ASK ແລະ Spread ພ້ອມກັນ

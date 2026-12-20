# ດຶງລາຄາ ASK (`get_ask`)

> **Sugar method:** ດຶງລາຄາ ASK ປັດຈຸບັນຂອງ symbol.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_ask(symbol)`
* **ຄ່າທີ່ສົ່ງກັບ:** ລາຄາ ASK ໃນຮູບແບບ `float`
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ ຂໍ້ມູນຂາເຂົ້າ / ຂາອອກ

| ຂໍ້ມູນຂາເຂົ້າ | ປະເພດ | ຄຳອະທິບາຍ |
|-------|------|-------------|
| `symbol` | `Optional[str]` | symbol ສຳລັບເທຣດ (ເຊັ່ນ "EURUSD"); ຖ້າບໍ່ລະບຸ ຈະໃຊ້ default_symbol |

| ຂໍ້ມູນຂາອອກ | ປະເພດ | ຄຳອະທິບາຍ |
|--------|------|-------------|
| `ask` | `float` | ລາຄາ ASK ປັດຈຸບັນ |

---

## 🏛️ ສິ່ງສຳຄັນ

* **ມັນແມ່ນຫຍັງ:** ລາຄາ ASK ແມ່ນລາຄາທີ່ໃຊ້ BUY (ເປີດ long / ປິດ short).
* **ເຫດຜົນທີ່ໃຊ້:** ເປີດ long position, ປິດ short position ແລະກວດລາຄາທີ່ຈະໄດ້ຮັບເມື່ອຄຳສັ່ງຖືກປະມວນຜົນ.
* **ຈື່ໄວ້:** ASK > BID ສະເໝີ (ຜູ້ເທຣດຈ່າຍຄ່າ Spread)

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.get_ask(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ເປີດ long position** — ຊື້ທີ່ລາຄາ ASK

**ປິດ short position** — ໃຊ້ ASK ເປັນລາຄາອອກຈາກ position

**ຄຳນວນຕົ້ນທຶນເຂົ້າ** — ASK + Spread

**ຕິດຕາມ Spread** — ASK - BID

**ກວດສອບ order** — ກວດວ່າລາຄາເໝາະສົມຫຼືບໍ່

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ເປີດ long position ທີ່ລາຄາ ASK ປັດຈຸບັນ

```python
ask = await sugar.get_ask("EURUSD")
print(f"ກຳລັງເປີດ long ທີ່ ASK: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# position ຈະເປີດທີ່ລາຄາ ASK
```

---

### 2) ຄຳນວນຕົ້ນທຶນເຂົ້າລວມ Spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"ຕົ້ນທຶນ: ASK + Spread = {ask:.5f}")
```

---

### 3) ລໍຖ້າລາຄາ ASK ທີ່ເໝາະສົມ

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"ລາຄາດີ! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## method ທີ່ກ່ຽວຂ້ອງ

**method ກ່ຽວກັບລາຄາ:**

* `get_bid()` — ລາຄາ BID (ລາຄາຂາຍ)
* `get_spread()` — Spread ເປັນ points
* `get_price_info()` — ຂໍ້ມູນລາຄາຄົບຖ້ວນ
* `wait_for_price()` — ລໍຖ້າການອັບເດດລາຄາ

**ຄວາມສຳພັນຂອງລາຄາ:**
```python
# ASK = ລາຄາທີ່ໃຊ້ BUY
ask = await sugar.get_ask("EURUSD")

# BID = ລາຄາທີ່ໃຊ້ SELL
bid = await sugar.get_bid("EURUSD")

# ເປັນຈິງສະເໝີ:
assert ask > bid
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

### 1) ໃຊ້ ASK ໃນກໍລະນີທີ່ຕ້ອງໃຊ້ BID

```python
# ຜິດ — ໃຊ້ ASK ເພື່ອປິດ long
ask = await sugar.get_ask("EURUSD")
# ປິດ long position ທີ່ BID, ບໍ່ແມ່ນ ASK!

# ຖືກຕ້ອງ — ປິດ long ທີ່ BID
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) ລືມຄຳນຶງເຖິງຕົ້ນທຶນ Spread

```python
# ຜິດ — ບໍ່ໄດ້ນັບ Spread ເຂົ້າໃນການຄຳນວນ
ask = await sugar.get_ask("EURUSD")
# ເພື່ອໃຫ້ທຶນຄືນ ລາຄາຕ້ອງເຄື່ອນໄຫວຢ່າງໜ້ອຍເທົ່າກັບ Spread!

# ຖືກຕ້ອງ — ຄຳນຶງເຖິງ Spread
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"ຕ້ອງໄດ້ {spread_pips:.1f} pips ຈຶ່ງຈະທຶນຄືນ")
```

---

## ເຄັດລັບ

1. **ໃຊ້ ASK ເປີດ long** — ລາຄາຊື້ແມ່ນ ASK

2. **ໃຊ້ ASK ປິດ short** — ລາຄາອອກຂອງ short ແມ່ນ ASK

3. **ສູງກວ່າ BID ສະເໝີ** — ASK = BID + Spread

4. **Spread ແມ່ນຕົ້ນທຶນ** — ລາຄາຕ້ອງເຄື່ອນເກີນ Spread ຈຶ່ງຈະໄດ້ກຳໄລ

5. **ໃຊ້ get_price_info()** — ດຶງ BID ແລະ ASK ພ້ອມກັນ

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_bid](get_bid.md) — ດຶງລາຄາ BID
- [get_spread](get_spread.md) — ດຶງ Spread ລະຫວ່າງ BID ກັບ ASK
- [get_price_info](get_price_info.md) — ດຶງ BID, ASK ແລະ Spread ພ້ອມກັນ

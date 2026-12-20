# ດຶງລາຄາ BID (`get_bid`)

> **Sugar method:** ດຶງລາຄາ BID ປັດຈຸບັນຂອງ symbol.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_bid(symbol)`
* **ຄ່າທີ່ສົ່ງກັບ:** ລາຄາ BID ໃນຮູບແບບ `float`
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ ຂໍ້ມູນຂາເຂົ້າ / ຂາອອກ

| ຂໍ້ມູນຂາເຂົ້າ | ປະເພດ | ຄຳອະທິບາຍ |
|-------|------|-------------|
| `symbol` | `Optional[str]` | symbol ສຳລັບເທຣດ (ເຊັ່ນ "EURUSD"); ຖ້າບໍ່ລະບຸ ຈະໃຊ້ default_symbol |

| ຂໍ້ມູນຂາອອກ | ປະເພດ | ຄຳອະທິບາຍ |
|--------|------|-------------|
| `bid` | `float` | ລາຄາ BID ປັດຈຸບັນ |

---

## 🏛️ ສິ່ງສຳຄັນ

* **ມັນແມ່ນຫຍັງ:** ລາຄາ BID ແມ່ນລາຄາທີ່ໃຊ້ SELL (ປິດ long / ເປີດ short).
* **ເຫດຜົນທີ່ໃຊ້:** ກວດລາຄາຕະຫຼາດປັດຈຸບັນ ແລະຄຳນວນຈຸດເຂົ້າ/ອອກ.
* **ຈື່ໄວ້:** BID < ASK ສະເໝີ (Spread = ASK - BID)

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.get_bid(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**ຂັ້ນຕອນການເຮັດວຽກ:**

1. **Sugar Layer:** ກວດສອບ symbol ແລະດຶງ field bid ຈາກ tick
2. **ຊັ້ນ Service:** ສົ່ງ dataclass SymbolTick ກັບ
3. **Account Layer:** ເອີ້ນ gRPC ເພື່ອດຶງ tick ຫຼ້າສຸດ
4. **ຜົນລັບ:** ລາຄາ BID ປັດຈຸບັນ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ປິດ long position** — ຂາຍທີ່ລາຄາ BID

**ເປີດ short position** — ໃຊ້ BID ເປັນລາຄາເຂົ້າ

**ຕິດຕາມລາຄາ** — ຕິດຕາມລາຄາຕະຫຼາດປັດຈຸບັນ

**ຄຳນວນ Spread** — ປຽບທຽບ BID ກັບ ASK

**ກວດສອບ order** — ກວດວ່າລາຄາເໝາະສົມຫຼືບໍ່

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ດຶງລາຄາ BID ປັດຈຸບັນ

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# ຜົນທີ່ສະແດງ: EURUSD BID: 1.08530
```

---

### 2) ກວດວ່າລາຄາເໝາະສົມຫຼືບໍ່ ກ່ອນປິດ long

```python
# ມີ long position ທີ່ລາຄາ 1.08000
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"ຮອດເປົ້າໝາຍແລ້ວ! ກຳໄລ: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"ກຳລັງລໍ... ກຳໄລປັດຈຸບັນ: {profit_pips:.1f} pips")
```

---

### 3) ຄຳນວນ Spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Convert to pips

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## method ທີ່ກ່ຽວຂ້ອງ

**method ກ່ຽວກັບລາຄາ:**

* `get_ask()` — ລາຄາ ASK (ລາຄາຊື້)
* `get_spread()` — Spread ເປັນ points
* `get_price_info()` — ຂໍ້ມູນລາຄາຄົບຖ້ວນ (BID, ASK, Spread ແລະເວລາ)
* `wait_for_price()` — ລໍຖ້າລາຄາອັບເດດ

**BID ທຽບກັບ ASK:**

```python
# BID = ລາຄາ SELL (ປິດ long, ເປີດ short)
bid = await sugar.get_bid("EURUSD")

# ASK = ລາຄາ BUY (ເປີດ long, ປິດ short)
ask = await sugar.get_ask("EURUSD")

# Spread = ຄ່າທຳນຽມຂອງ broker
spread = ask - bid
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

### 1) ໃຊ້ BID ໃນກໍລະນີທີ່ຕ້ອງໃຊ້ ASK

```python
# ຜິດ — ໃຊ້ BID ເພື່ອເປີດ long position
bid = await sugar.get_bid("EURUSD")
# ເປີດ long position ທີ່ ASK, ບໍ່ແມ່ນ BID!

# ຖືກຕ້ອງ — ໃຊ້ ASK ເມື່ອເປີດ long
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) ບໍ່ລະບຸ symbol

```python
# ຜິດ — ບໍ່ໄດ້ຕັ້ງ default symbol
sugar = MT5Sugar(service)  # ບໍ່ມີ default_symbol
bid = await sugar.get_bid()  # ເກີດ ValueError!

# ຖືກຕ້ອງ — ລະບຸ symbol ຫຼືຕັ້ງ default
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # ໃຊ້ໄດ້
# ຫຼື
bid = await sugar.get_bid("EURUSD")  # Always works
```

---

## ເຄັດລັບ

1. **ໃຊ້ BID ປິດ long** — ຂາຍທີ່ລາຄາ BID

2. **ໃຊ້ BID ເປີດ short** — ລາຄາເຂົ້າ short ແມ່ນ BID

3. **ຕ່ຳກວ່າ ASK ສະເໝີ** — BID + Spread = ASK

4. **ໃຊ້ get_price_info()** — ດຶງ BID, ASK ແລະ Spread ໃນຄັ້ງດຽວ

5. **ອັບເດດແບບ real-time** — ລາຄາປ່ຽນຕາມແຕ່ລະ tick

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_ask](get_ask.md) — ດຶງລາຄາ ASK
- [get_spread](get_spread.md) — ດຶງ Spread ລະຫວ່າງ BID ກັບ ASK
- [get_price_info](get_price_info.md) — ດຶງ BID, ASK ແລະ Spread ພ້ອມກັນ

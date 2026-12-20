# ເປີດ position SELL ພ້ອມ SL/TP (`sell_market_with_sltp`)

> **Sugar method:** ເປີດ position SELL ທີ່ລາຄາຕະຫຼາດ ພ້ອມ Stop Loss ແລະ Take Profit ໃນການເອີ້ນຄັ້ງດຽວ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **ຄ່າທີ່ສົ່ງກັບ:** ໝາຍເລກ ticket ຂອງ position (`int`)
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def sell_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | ບໍ່ | `None` | symbol ສຳລັບເທຣດ (ຖ້າບໍ່ລະບຸ ຈະໃຊ້ຄ່າ default) |
| `volume` | `float` | ບໍ່ | `0.01` | volume ຂອງ position ເປັນ lot |
| `sl` | `Optional[float]` | ບໍ່ | `None` | ລາຄາ Stop Loss (ລາຄາຈິງ) |
| `tp` | `Optional[float]` | ບໍ່ | `None` | ລາຄາ Take Profit (ລາຄາຈິງ) |
| `sl_pips` | `Optional[float]` | ບໍ່ | `None` | ໄລຍະ Stop Loss ເປັນ pips (ໃຊ້ແທນ sl ໄດ້) |
| `tp_pips` | `Optional[float]` | ບໍ່ | `None` | ໄລຍະ Take Profit ເປັນ pips (ໃຊ້ແທນ tp ໄດ້) |
| `comment` | `str` | ບໍ່ | `""` | comment ຂອງ order (ສະແດງໃນ terminal) |
| `magic` | `int` | ບໍ່ | `0` | magic number ສຳລັບລະບຸ order |

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|------|-------------|
| `int` | ໝາຍເລກ ticket ຂອງ position (ຕົວລະບຸທີ່ບໍ່ຊ້ຳກັນ) |

**Exception ທີ່ອາດເກີດ:**

- `ValueError` ຖ້າບໍ່ລະບຸ symbol ແລະບໍ່ໄດ້ຕັ້ງຄ່າ default
- `RuntimeError` ຖ້າ execute order ບໍ່ສຳເລັດ (returned_code != 10009)

---

## 🏛️ ສິ່ງສຳຄັນ

**ມັນເຮັດຫຍັງ:**

- ເປີດ position SELL ໂດຍໃຊ້ລາຄາ BID ປັດຈຸບັນ
- ກຳນົດ Stop Loss ແລະ Take Profit ໃຫ້ອັດຕະໂນມັດ
- ຮອງຮັບທັງການລະບຸລາຄາຈິງ ແລະການລະບຸໄລຍະເປັນ pips
- ຄຳນວນ SL/TP ຈາກ pips ໂດຍໃຊ້ຄ່າ point ຂອງ symbol

**ພຶດຕິກຳຫຼັກ:**

- SELL: SL ຢູ່ສູງກວ່າຈຸດເຂົ້າ, TP ຢູ່ຕ່ຳກວ່າຈຸດເຂົ້າ
- ສາມາດລະບຸລາຄາຈິງ (sl, tp) ຫຼືລະບຸເປັນ pips (sl_pips, tp_pips)
- ສູດຄຳນວນ pips: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- ດຶງຂໍ້ມູນ symbol ເມື່ອລະບຸຄ່າເປັນ pips
- slippage ເລີ່ມຕົ້ນ: 10 points

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.sell_market_with_sltp()
    ↓ ດຶງລາຄາ
MT5Service.get_symbol_tick()
    ↓ ຖ້າລະບຸ pips ຈະດຶງຂໍ້ມູນ
MT5Sugar.get_symbol_info()
    ↓ ຄຳນວນລາຄາ SL/TP
    ↓ ສ້າງ OrderSendRequest ພ້ອມ SL/TP
MT5Service.place_order()
    ↓ ເອີ້ນ
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ດຶງ tick ປັດຈຸບັນ (ລາຄາ BID)
2. ຖ້າລະບຸ sl_pips ຫຼື tp_pips ຈະດຶງຂໍ້ມູນ symbol ເພື່ອໃຊ້ຄ່າ point
3. ຄຳນວນລາຄາ SL/TP: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. ສ້າງ OrderSendRequest ພ້ອມຄ່າ stop_loss ແລະ take_profit
5. ສົ່ງ order ຜ່ານ Service → Account → gRPC
6. ສົ່ງໝາຍເລກ ticket ກັບເມື່ອສຳເລັດ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `sell_market_with_sltp()` ເມື່ອ:**

- ຕ້ອງການຈັດການຄວາມສ່ຽງຕັ້ງແຕ່ຈຸດເຂົ້າ (ຈຳເປັນຕ້ອງມີ SL/TP)
- ຕ້ອງການກຳນົດ SL/TP ເປັນ pips (ງ່າຍກວ່າຄຳນວນລາຄາເອງ)
- ນຳໃຊ້ກົນລະຍຸດອັດຕະໂນມັດທີ່ກຳນົດອັດຕາຄວາມສ່ຽງຕໍ່ຜົນຕອບແທນໄວ້ຄົງທີ່
- ຄາດວ່າລາຄາຈະຫຼຸດລົງ ໂດຍກຳນົດຄວາມສ່ຽງໄວ້ແລ້ວ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການເພີ່ມ SL/TP ພາຍຫຼັງ (ໃຊ້ `sell_market()` ແລ້ວຈຶ່ງເອີ້ນ `modify_position_sltp()`)
- ຕ້ອງການ logic ສຳລັບປັບແກ້ order ທີ່ຊັບຊ້ອນ
- ບໍ່ຈຳເປັນຕ້ອງກຳນົດ SL/TP ໃນຕອນເລີ່ມຕົ້ນ

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ໃຊ້ຄ່າ pips (ແນະນຳ)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ເປີດ SELL ໂດຍກຳນົດ SL 50 pips ແລະ TP 100 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss ສູງກວ່າຈຸດເຂົ້າ 50 pips
        tp_pips=100,  # Take Profit ຕ່ຳກວ່າຈຸດເຂົ້າ 100 pips
        comment="ອັດຕາຄວາມສ່ຽງຕໍ່ຜົນຕອບແທນ 1:2"
    )

    print(f"ເປີດ position SELL ແລ້ວ: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (ອັດຕາຄວາມສ່ຽງຕໍ່ຜົນຕອບແທນ 1:2)")

# ຜົນລັບ:
# ເປີດ position SELL ແລ້ວ: #123456796
# SL: 50 pips, TP: 100 pips (ອັດຕາຄວາມສ່ຽງຕໍ່ຜົນຕອບແທນ 1:2)
```

### ຕົວຢ່າງ 2: ໃຊ້ລາຄາຈິງ

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ດຶງລາຄາປັດຈຸບັນ
    bid = await sugar.get_bid()  # 1.0850

    # ເປີດ SELL ໂດຍກຳນົດລາຄາ SL/TP ເອງ
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss ທີ່ 1.0900 (above entry)
        tp=1.0750,  # Take Profit ທີ່ 1.0750 (below entry)
        comment="ລະດັບແນວຕ້ານ/ແນວຮັບ"
    )

    print(f"ເປີດ SELL ທີ່ {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### ຕົວຢ່າງ 3: ກົນລະຍຸດແນວໂນ້ມຂາລົງ

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ກວດວ່າເປັນແນວໂນ້ມຂາລົງຫຼືບໍ່ (ຕົວຢ່າງແບບງ່າຍ)
    bid = await sugar.get_bid()

    # ເປີດ SELL ໂດຍຄາດວ່າແນວໂນ້ມຈະສືບຕໍ່
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # Stop ໄລຍະສັ້ນ
        tp_pips=120,  # ຜົນຕອບແທນ 3 ເທົ່າ
        comment="ເທຣດຕາມແນວໂນ້ມຂາລົງຕໍ່"
    )

    print(f"position SELL: #{ticket}")
    print(f"ອັດຕາຄວາມສ່ຽງ/ຜົນຕອບແທນ: 1:3")

    # ຕິດຕາມ position
    floating_profit = await sugar.get_floating_profit()
    print(f"P&L ປັດຈຸບັນ: ${floating_profit:.2f}")
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ກຳນົດທິດທາງ SL/TP ສຳລັບ SELL ຜິດ**
```python
# ERROR: SL ຢູ່ຕ່ຳກວ່າຈຸດເຂົ້າ ແລະ TP ຢູ່ເໜືອຈຸດເຂົ້າ (ສະຫຼັບດ້ານກັນ!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # ຜິດ: SL ຢູ່ຕ່ຳກວ່າຈຸດເຂົ້າ
    tp=1.0900   # ຜິດ: TP ຢູ່ສູງກວ່າຈຸດເຂົ້າ
)
# order ອາດຈະຖືກປະຕິເສດ ຫຼື trigger ທັນທີ
```

**ວິທີແກ້:** ຈື່ໄວ້ວ່າ SELL: SL ຢູ່ເທິງ, TP ຢູ່ລຸ່ມ
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # ຖືກຕ້ອງ: SL ຢູ່ສູງກວ່າຈຸດເຂົ້າ (50 pips)
    tp=1.0750   # ຖືກຕ້ອງ: TP ຢູ່ຕ່ຳກວ່າຈຸດເຂົ້າ (100 pips)
)
```

**ຂໍ້ຜິດພາດ 2: ສັບສົນ logic SL/TP ຂອງ BUY ແລະ SELL**
```python
# BUY: SL ຢູ່ລຸ່ມ, TP ຢູ່ເທິງ
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # ຕ່ຳກວ່າຈຸດເຂົ້າ 50 pips
    tp_pips=100  # ສູງກວ່າຈຸດເຂົ້າ 100 pips
)

# SELL: SL ຢູ່ເທິງ, TP ຢູ່ລຸ່ມ (ກົງກັນຂ້າມ!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # ສູງກວ່າຈຸດເຂົ້າ 50 pips
    tp_pips=100  # ຕ່ຳກວ່າຈຸດເຂົ້າ 100 pips
)
```

**ຂໍ້ຜິດພາດ 3: ໃຊ້ລາຄາຈິງຊຸດດຽວກັນກັບຫຼາຍເທຣດ**
```python
# ERROR: ຕະຫຼາດເຄື່ອນໄຫວແລ້ວ ລາຄາ SL/TP ເກົ່າຈຶ່ງໃຊ້ບໍ່ໄດ້
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# ໜຶ່ງຊົ່ວໂມງຕໍ່ມາ ລາຄາຢູ່ທີ່ 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # ຍັງໃຊ້ໄດ້ ແຕ່ຢູ່ໄກຫຼາຍ (100 pips!)
    tp=1.0750   # ລາຄາຜ່ານລະດັບນີ້ແລ້ວ! order ຈະລົ້ມເຫຼວ
)
```

**ວິທີແກ້:** ໃຊ້ pips ເພື່ອໃຫ້ໄດ້ໄລຍະ SL/TP ຄົງທີ່
```python
# ໃຊ້ໄດ້ບໍ່ວ່າລາຄາປັດຈຸບັນຈະເປັນເທົ່າໃດ
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# ຕໍ່ມາກໍຍັງໃຊ້ໄດ້ຖືກຕ້ອງ
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## ເຄັດລັບເພີ່ມເຕີມ

**ເຄັດລັບ 1: ລໍຖ້າຈຸດເຂົ້າ SELL ທີ່ດີຂຶ້ນ**
```python
# ຖ້າລາຄາກຳລັງຫຼຸດລົງ ໃຫ້ລໍຈຸດເຂົ້າທີ່ດີກວ່າ
initial_bid = await sugar.get_bid()  # 1.0850

# ລໍ 60 ວິນາທີ
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# ໄດ້ຈຸດເຂົ້າດີກວ່າ (ລາຄາຫຼຸດລົງ)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="ຈຸດເຂົ້າທີ່ດີຂຶ້ນ"
    )
```

**ເຄັດລັບ 2: ໃຊ້ຮ່ວມກັບລະດັບແນວຕ້ານ**
```python
# ຂາຍທີ່ແນວຕ້ານ ແລະວາງ SL ໄວ້ເໜືອແນວຕ້ານ
resistance = 1.0900
bid = await sugar.get_bid()

# ເທຣດກໍຕໍ່ເມື່ອລາຄາຢູ່ໃກ້ແນວຕ້ານ
if abs(bid - resistance) < 0.0010:  # ຢູ່ພາຍໃນໄລຍະ 10 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL ສູງກວ່າແນວຕ້ານ 10 pips
        tp=resistance - 0.0100,  # TP ຕ່ຳກວ່າ 100 pips
        comment="ຂາຍທີ່ແນວຕ້ານ"
    )
```

**ເຄັດລັບ 3: ເພີ່ມ position ເປັນຂັ້ນໆ**
```python
# ເປີດຫຼາຍ position SELL ໂດຍກຳນົດລະດັບ TP ແຕກຕ່າງກັນ
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # TP 50, 75 ແລະ 100 pips

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"TP ຂັ້ນ {tp_pips} pips"
    )
    tickets.append(ticket)

print(f"ເປີດ position ແບ່ງເປັນຂັ້ນແລ້ວ {len(tickets)} ລາຍການ")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [buy_market_with_sltp](buy_market_with_sltp.md) — ເປີດ BUY ພ້ອມ SL/TP
- [sell_limit_with_sltp](sell_limit_with_sltp.md) — ວາງ SELL LIMIT ພ້ອມ SL/TP
- [sell_market](../4.%20Simple_Trading/sell_market.md) — ເປີດ SELL ໂດຍບໍ່ກຳນົດ SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — ປັບແກ້ SL/TP ຫຼັງເປີດ position

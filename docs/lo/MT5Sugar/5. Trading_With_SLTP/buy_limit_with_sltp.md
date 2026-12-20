# ວາງ BUY LIMIT ພ້ອມ SL/TP (`buy_limit_with_sltp`)

> **Sugar method:** ວາງ pending order BUY LIMIT ພ້ອມ Stop Loss ແລະ Take Profit.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **ຄ່າທີ່ສົ່ງກັບ:** ໝາຍເລກ ticket ຂອງ order (`int`)
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def buy_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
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
| `volume` | `float` | ບໍ່ | `0.01` | volume ຂອງ order ເປັນ lot |
| `price` | `float` | Yes | `0.0` | Limit price (must be BELOW current ASK) |
| `sl` | `Optional[float]` | ບໍ່ | `None` | ລາຄາ Stop Loss (ລາຄາຈິງ) |
| `tp` | `Optional[float]` | ບໍ່ | `None` | ລາຄາ Take Profit (ລາຄາຈິງ) |
| `sl_pips` | `Optional[float]` | ບໍ່ | `None` | ໄລຍະ Stop Loss ເປັນ pips ຈາກຈຸດເຂົ້າ (ໃຊ້ແທນ sl ໄດ້) |
| `tp_pips` | `Optional[float]` | ບໍ່ | `None` | ໄລຍະ Take Profit ເປັນ pips ຈາກຈຸດເຂົ້າ (ໃຊ້ແທນ tp ໄດ້) |
| `comment` | `str` | ບໍ່ | `""` | comment ຂອງ order (ສະແດງໃນ terminal) |
| `magic` | `int` | ບໍ່ | `0` | magic number ສຳລັບລະບຸ order |

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|------|-------------|
| `int` | ໝາຍເລກ ticket ຂອງ order (ຕົວລະບຸທີ່ບໍ່ຊ້ຳກັນ) |

**Exception ທີ່ອາດເກີດ:**

- `ValueError` ຖ້າບໍ່ລະບຸ symbol ແລະບໍ່ໄດ້ຕັ້ງຄ່າ default
- `RuntimeError` ຖ້າວາງ order ບໍ່ສຳເລັດ (returned_code != 10009)

---

## 🏛️ ສິ່ງສຳຄັນ

**ມັນເຮັດຫຍັງ:**

- ວາງ order BUY LIMIT ຕ່ຳກວ່າລາຄາປັດຈຸບັນ
- ກຳນົດ SL/TP ໃຫ້ກັບ pending order
- ເມື່ອ order fill ແລ້ວ SL/TP ຈະເລີ່ມເຮັດວຽກອັດຕະໂນມັດ
- ຮອງຮັບທັງການລະບຸລາຄາຈິງ ແລະການລະບຸໄລຍະເປັນ pips ຈາກຈຸດເຂົ້າ

**ພຶດຕິກຳຫຼັກ:**

- ລາຄາ BUY LIMIT ຕ້ອງຕ່ຳກວ່າ ASK ປັດຈຸບັນ
- ຄຳນວນ SL/TP ຈາກລາຄາເຂົ້າ (ບໍ່ແມ່ນລາຄາປັດຈຸບັນ)
- BUY: SL ຢູ່ຕ່ຳກວ່າຈຸດເຂົ້າ, TP ຢູ່ສູງກວ່າຈຸດເຂົ້າ
- ໃຊ້ລາຄາເຂົ້າເປັນຈຸດອ້າງອີງໃນການຄຳນວນ pips
- order ຈະຄ້າງເປັນ pending ຈົນກວ່າລາຄາຈະຮອດລະດັບທີ່ກຳນົດ

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.buy_limit_with_sltp()
    ↓ ຖ້າລະບຸ pips ຈະດຶງຂໍ້ມູນ
MT5Sugar.get_symbol_info()
    ↓ ຄຳນວນ SL/TP ຈາກລາຄາເຂົ້າ
    ↓ ສ້າງ OrderSendRequest ພ້ອມ SL/TP
MT5Service.place_order()
    ↓ ເອີ້ນ
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ກວດສອບພາຣາມິເຕີລາຄາເຂົ້າ
2. ຖ້າລະບຸ sl_pips ຫຼື tp_pips ຈະດຶງຂໍ້ມູນ symbol ເພື່ອໃຊ້ຄ່າ point
3. ຄຳນວນ SL/TP ຈາກລາຄາເຂົ້າ: SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. ສ້າງ OrderSendRequest ພ້ອມ TMT5_ORDER_TYPE_BUY_LIMIT ແລະ SL/TP
5. ສົ່ງ order ຜ່ານ Service → Account → gRPC
6. ສົ່ງ ticket ຂອງ order ກັບ ແລະ order ຍັງຄ້າງເປັນ pending

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `buy_limit_with_sltp()` ເມື່ອ:**

- ຕ້ອງການຊື້ໃນລາຄາຕ່ຳ ພ້ອມຈັດການຄວາມສ່ຽງອັດຕະໂນມັດ
- ວາງແຜນເຂົ້າເທຣດພ້ອມກຳນົດ SL/TP ໄວ້ລ່ວງໜ້າ
- ໃຊ້ກົນລະຍຸດຊື້ເມື່ອລາຄາຍໍ້ລົງ ພ້ອມການປ້ອງກັນ
- ຕັ້ງ order ລ່ວງໜ້າກ່ອນຕະຫຼາດເຄື່ອນໄຫວ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການເຂົ້າເທຣດທັນທີ (ໃຊ້ `buy_market_with_sltp()`)
- ຕ້ອງການປັບແກ້ SL/TP ຫຼັງຈາກ order fill
- ລາຄາອາດບໍ່ຮອດລະດັບ Limit

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ຊື້ເມື່ອລາຄາຍໍ້ລົງ ພ້ອມປ້ອງກັນດ້ວຍ pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK ປັດຈຸບັນ: 1.0850
    # ວາງ BUY LIMIT ທີ່ 1.0840 ພ້ອມ SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 50 pips below 1.0840 entry
        tp_pips=100,  # 100 pips above 1.0840 entry
        comment="ຊື້ເມື່ອລາຄາຍໍ້ລົງ ພ້ອມປ້ອງກັນ"
    )

    print(f"order BUY LIMIT: #{ticket} ທີ່ 1.0840")
    print(f"ເມື່ອ fill ແລ້ວ: SL=1.0790, TP=1.0940")
```

### ຕົວຢ່າງ 2: ເຂົ້າເທຣດທີ່ລະດັບແນວຮັບ

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ແນວຮັບຢູ່ທີ່ 1.0820
    support = 1.0820

    # ວາງ BUY LIMIT ທີ່ແນວຮັບ ໂດຍລະບຸລາຄາ SL/TP ໂດຍກົງ
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 30 pips below support
        tp=support + 0.0100,  # TP 100 pips above
        comment="ລາຄາດີດຈາກແນວຮັບ"
    )

    print(f"ວາງ order ທີ່ແນວຮັບ {support}: #{ticket}")
```

### ຕົວຢ່າງ 3: ເທຣດແບບ grid ພ້ອມການປ້ອງກັນ

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK ປັດຈຸບັນ: 1.0850
    # ວາງ order BUY LIMIT ເປັນຊຸດໄວ້ດ້ານລຸ່ມ
    base_price = 1.0840
    grid_step = 0.0010  # 10 pips

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} ທີ່ {entry_price}"
        )
        tickets.append(ticket)
        print(f"order grid #{ticket} ທີ່ {entry_price}")

    print(f"ຈຳນວນ order grid ທັງໝົດ: {len(tickets)}")
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ໃຊ້ລາຄາປັດຈຸບັນຄຳນວນ SL/TP**
```python
# ຜິດ: ຄຳນວນ SL/TP ຈາກລາຄາປັດຈຸບັນ
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# ERROR: ຕ້ອງຄຳນວນ SL/TP ທຽບກັບຈຸດເຂົ້າ (1.0840), ບໍ່ແມ່ນລາຄາປັດຈຸບັນ (1.0850)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # ຜິດ: ຄຳນວນຈາກລາຄາປັດຈຸບັນ
    tp=ask + 0.0100   # ຜິດ: ຄຳນວນຈາກລາຄາປັດຈຸບັນ
)
```

**ວິທີແກ້:** ຄຳນວນ SL/TP ຈາກລາຄາເຂົ້າ ຫຼືໃຊ້ pips
```python
entry_price = 1.0840

# ທາງເລືອກ 1: ໃຊ້ pips (ລະບົບຄຳນວນຈາກລາຄາເຂົ້າໃຫ້ອັດຕະໂນມັດ)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# ທາງເລືອກ 2: ຄຳນວນຈາກລາຄາເຂົ້າ
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # ຄຳນວນຈາກລາຄາເຂົ້າ
    tp=entry_price + 0.0100   # ຄຳນວນຈາກລາຄາເຂົ້າ
)
```

**ຂໍ້ຜິດພາດ 2: ລາຄາເຂົ້າສູງກວ່າ ASK ປັດຈຸບັນ**
```python
# ERROR: BUY LIMIT ຕ້ອງຕ່ຳກວ່າລາຄາປັດຈຸບັນ
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # ສູງກວ່າ ASK ປັດຈຸບັນ
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**ວິທີແກ້:** ກວດໃຫ້ແນ່ໃຈວ່າລາຄາ Limit ຕ່ຳກວ່າ ASK ປັດຈຸບັນ
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (ຕ່ຳກວ່າລາຄາປັດຈຸບັນ)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**ຂໍ້ຜິດພາດ 3: ລືມກຳນົດທິດທາງ SL/TP**
```python
# ERROR: SL ຢູ່ເໜືອຈຸດເຂົ້າ, TP ຢູ່ລຸ່ມ (ສະຫຼັບດ້ານກັນ!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # ຜິດ: ສູງກວ່າຈຸດເຂົ້າ
    tp=1.0830   # ຜິດ: ຕ່ຳກວ່າຈຸດເຂົ້າ
)
```

**ວິທີແກ້:** BUY = SL ຢູ່ລຸ່ມ, TP ຢູ່ເທິງ
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # ຕ່ຳກວ່າຈຸດເຂົ້າ
    tp=entry + 0.0100   # ສູງກວ່າຈຸດເຂົ້າ
)
```

---

## ເຄັດລັບເພີ່ມເຕີມ

**ເຄັດລັບ 1: ໃຊ້ pips ເພື່ອກຳນົດ order ໃຫ້ງ່າຍຂຶ້ນ**
```python
# ລະບຸ pips ແລ້ວລະບົບຈະຄຳນວນ SL/TP ຈາກຈຸດເຂົ້າໃຫ້ຖືກຕ້ອງ
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # Will be 1.0790
    tp_pips=100,  # Will be 1.0940
    comment="ຕັ້ງຄ່າເທຣດແບບງ່າຍ"
)
```

**ເຄັດລັບ 2: ວາງ order ລ່ວງໜ້າຕາມລະດັບທີ່ຮູ້ຢູ່ແລ້ວ**
```python
# ອີງຕາມປະຕິທິນເສດຖະກິດ: ແນວຮັບຢູ່ທີ່ 1.0820
# ວາງ order ກ່ອນຕະຫຼາດຈະມາຮອດລະດັບນີ້
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="ວາງລ່ວງໜ້າທີ່ແນວຮັບ"
)
# order ຈະລໍຖ້າຈົນລາຄາຫຼຸດລົງຮອດ 1.0820
```

**ເຄັດລັບ 3: ກວດສະຖານະ order ໃນພາຍຫຼັງ**
```python
# ວາງ order
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# ພາຍຫຼັງ: ກວດວ່າ order fill ແລ້ວຫຼືບໍ່
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"Order #{ticket} fill ແລ້ວ ແລະກາຍເປັນ position")
        break

if not filled:
    print(f"Order #{ticket} ຍັງເປັນ pending")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [sell_limit_with_sltp](sell_limit_with_sltp.md) — ວາງ SELL LIMIT ພ້ອມ SL/TP
- [buy_market_with_sltp](buy_market_with_sltp.md) — ເປີດ BUY ທີ່ລາຄາຕະຫຼາດພ້ອມ SL/TP
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) — ວາງ BUY LIMIT ໂດຍບໍ່ກຳນົດ SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — ປັບແກ້ SL/TP ຫຼັງ order fill

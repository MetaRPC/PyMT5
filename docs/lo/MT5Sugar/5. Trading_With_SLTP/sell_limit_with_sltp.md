# ວາງ SELL LIMIT ພ້ອມ SL/TP (`sell_limit_with_sltp`)

> **Sugar method:** ວາງ pending order SELL LIMIT ພ້ອມ Stop Loss ແລະ Take Profit.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **ຄ່າທີ່ສົ່ງກັບ:** ໝາຍເລກ ticket ຂອງ order (`int`)
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def sell_limit_with_sltp(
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
| `price` | `float` | Yes | `0.0` | Limit price (must be ABOVE current BID) |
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

- ວາງ order SELL LIMIT ສູງກວ່າລາຄາປັດຈຸບັນ
- ກຳນົດ SL/TP ໃຫ້ກັບ pending order
- ເມື່ອ order fill ແລ້ວ SL/TP ຈະເລີ່ມເຮັດວຽກອັດຕະໂນມັດ
- ຮອງຮັບທັງການລະບຸລາຄາຈິງ ແລະການລະບຸໄລຍະເປັນ pips ຈາກຈຸດເຂົ້າ

**ພຶດຕິກຳຫຼັກ:**

- ລາຄາ SELL LIMIT ຕ້ອງສູງກວ່າ BID ປັດຈຸບັນ
- ຄຳນວນ SL/TP ຈາກລາຄາເຂົ້າ (ບໍ່ແມ່ນລາຄາປັດຈຸບັນ)
- SELL: SL ຢູ່ສູງກວ່າຈຸດເຂົ້າ, TP ຢູ່ຕ່ຳກວ່າຈຸດເຂົ້າ
- ໃຊ້ລາຄາເຂົ້າເປັນຈຸດອ້າງອີງໃນການຄຳນວນ pips
- order ຈະຄ້າງເປັນ pending ຈົນກວ່າລາຄາຈະຮອດລະດັບທີ່ກຳນົດ

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.sell_limit_with_sltp()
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
3. ຄຳນວນ SL/TP ຈາກລາຄາເຂົ້າ: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. ສ້າງ OrderSendRequest ພ້ອມ TMT5_ORDER_TYPE_SELL_LIMIT ແລະ SL/TP
5. ສົ່ງ order ຜ່ານ Service → Account → gRPC
6. ສົ່ງ ticket ຂອງ order ກັບ ແລະ order ຍັງຄ້າງເປັນ pending

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `sell_limit_with_sltp()` ເມື່ອ:**

- ຕ້ອງການຂາຍໃນລາຄາສູງ ພ້ອມຈັດການຄວາມສ່ຽງອັດຕະໂນມັດ
- ວາງແຜນເຂົ້າເທຣດພ້ອມກຳນົດ SL/TP ໄວ້ລ່ວງໜ້າ
- ໃຊ້ກົນລະຍຸດຂາຍເມື່ອລາຄາດີດຂຶ້ນ ພ້ອມການປ້ອງກັນ
- ຕັ້ງ order ລ່ວງໜ້າກ່ອນຕະຫຼາດເຄື່ອນໄຫວ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການເຂົ້າເທຣດທັນທີ (ໃຊ້ `sell_market_with_sltp()`)
- ຕ້ອງການປັບແກ້ SL/TP ຫຼັງຈາກ order fill
- ລາຄາອາດບໍ່ຮອດລະດັບ Limit

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ຂາຍເມື່ອລາຄາດີດຂຶ້ນ ພ້ອມປ້ອງກັນດ້ວຍ pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BID ປັດຈຸບັນ: 1.0850
    # ວາງ SELL LIMIT ທີ່ 1.0870 ພ້ອມ SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 50 pips above 1.0870 entry
        tp_pips=100,  # 100 pips below 1.0870 entry
        comment="ຂາຍເມື່ອລາຄາດີດຂຶ້ນ ພ້ອມປ້ອງກັນ"
    )

    print(f"order SELL LIMIT: #{ticket} ທີ່ 1.0870")
    print(f"ເມື່ອ fill ແລ້ວ: SL=1.0920, TP=1.0770")
```

### ຕົວຢ່າງ 2: ເຂົ້າເທຣດທີ່ລະດັບແນວຕ້ານ

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ແນວຕ້ານຢູ່ທີ່ 1.0900
    resistance = 1.0900

    # ວາງ SELL LIMIT ທີ່ແນວຕ້ານ ໂດຍລະບຸລາຄາ SL/TP ໂດຍກົງ
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 30 pips above resistance
        tp=resistance - 0.0100,  # TP 100 pips below
        comment="ລາຄາຖືກປະຕິເສດຈາກແນວຕ້ານ"
    )

    print(f"ວາງ order ທີ່ແນວຕ້ານ {resistance}: #{ticket}")
```

### ຕົວຢ່າງ 3: ວາງຂັ້ນລາຄາເປົ້າໝາຍກຳໄລ

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ເປີດ position SELL ກ່ອນ
    sell_ticket = await sugar.sell_market(volume=0.3)

    # ຈາກນັ້ນວາງ order SELL LIMIT ເປັນເປົ້າໝາຍກຳໄລ
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips: close 0.1, SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips: close 0.1, SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips: close 0.1, SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"ເປົ້າໝາຍທີ່ {entry}"
        )
        tickets.append(ticket)
        print(f"ເປົ້າໝາຍກຳໄລ #{ticket} ທີ່ {entry}")
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ລາຄາເຂົ້າຕ່ຳກວ່າ BID ປັດຈຸບັນ**
```python
# ERROR: SELL LIMIT ຕ້ອງສູງກວ່າລາຄາປັດຈຸບັນ
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # ຕ່ຳກວ່າ BID ປັດຈຸບັນ
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**ວິທີແກ້:** ກວດໃຫ້ແນ່ໃຈວ່າລາຄາ Limit ສູງກວ່າ BID ປັດຈຸບັນ
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (ສູງກວ່າ BID ປັດຈຸບັນ)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**ຂໍ້ຜິດພາດ 2: ກຳນົດທິດທາງ SL/TP ສຳລັບ SELL ຜິດ**
```python
# ERROR: SL ຢູ່ຕ່ຳກວ່າຈຸດເຂົ້າ, TP ຢູ່ສູງກວ່າຈຸດເຂົ້າ (ສະຫຼັບດ້ານກັນ!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # ຜິດ: ຕ່ຳກວ່າຈຸດເຂົ້າ
    tp=1.0900   # ຜິດ: ສູງກວ່າຈຸດເຂົ້າ
)
```

**ວິທີແກ້:** SELL = SL ຢູ່ເທິງ, TP ຢູ່ລຸ່ມ
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # ສູງກວ່າຈຸດເຂົ້າ (1.0920)
    tp=entry - 0.0100   # ຕ່ຳກວ່າຈຸດເຂົ້າ (1.0770)
)
```

**ຂໍ້ຜິດພາດ 3: ຄຳນວນຈາກລາຄາປັດຈຸບັນແທນລາຄາເຂົ້າ**
```python
# ຜິດ: ຄຳນວນ SL/TP ທຽບກັບລາຄາປັດຈຸບັນ ບໍ່ແມ່ນລາຄາເຂົ້າ
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # ຜິດ: ຄຳນວນຈາກລາຄາປັດຈຸບັນ (1.0900)
    tp=bid - 0.0100   # ຜິດ: ຄຳນວນຈາກລາຄາປັດຈຸບັນ (1.0750)
)
# ເມື່ອ order fill ທີ່ 1.0870, SL ຈະຫ່າງພຽງ 30 pips!
```

**ວິທີແກ້:** ໃຊ້ pips ຫຼືຄຳນວນຈາກລາຄາເຂົ້າ
```python
entry = 1.0870

# ທາງເລືອກ 1: ໃຊ້ pips (ຄຳນວນອັດຕະໂນມັດ)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 50 pips ຈາກຈຸດເຂົ້າ
    tp_pips=100   # 100 pips ຈາກຈຸດເຂົ້າ
)

# ທາງເລືອກ 2: ຄຳນວນຈາກຈຸດເຂົ້າ
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # ຄຳນວນຈາກຈຸດເຂົ້າ
    tp=entry - 0.0100   # ຄຳນວນຈາກຈຸດເຂົ້າ
)
```

---

## ເຄັດລັບເພີ່ມເຕີມ

**ເຄັດລັບ 1: ວາງ order ລ່ວງໜ້າຕາມລະດັບສຳຄັນ**
```python
# ວາງ order ກ່ອນລາຄາຈະຮອດແນວຕ້ານ
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"ແນວຕ້ານທີ່ {resistance}"
    )
    tickets.append(ticket)

print(f"ວາງ order ທີ່ແນວຕ້ານແລ້ວ {len(tickets)} ລາຍການ")
```

**ເຄັດລັບ 2: ກຳນົດ SL ຕາມໄລຍະຫ່າງຈາກຈຸດເຂົ້າ**
```python
# ໃຊ້ SL ສັ້ນລົງສຳລັບເປົ້າໝາຍທີ່ຢູ່ໃກ້
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # ເປົ້າໝາຍໃກ້ = SL ສັ້ນ
    (1.0880, 40),  # ເປົ້າໝາຍກາງ = SL ປານກາງ
    (1.0900, 50)   # ເປົ້າໝາຍໄກ = SL ກວ້າງຂຶ້ນ
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"ຈຸດເຂົ້າ {entry}, SL {sl_pips} pips"
    )
```

**ເຄັດລັບ 3: ເພີ່ມ position ເປັນຂັ້ນໆ**
```python
# ເປີດ position ຂະໜາດນ້ອຍກ່ອນ ແລ້ວຄ່ອຍເພີ່ມດ້ວຍ order Limit
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# ເພີ່ມ position ຖ້າລາຄາດີດຂຶ້ນຮອດແນວຕ້ານ
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # ສູງກວ່າ 20 pips
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="ເພີ່ມ position"
)

print(f"position ເລີ່ມຕົ້ນ: #{initial}, position ທີ່ເພີ່ມ: #{add_on}")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [buy_limit_with_sltp](buy_limit_with_sltp.md) — ວາງ BUY LIMIT ພ້ອມ SL/TP
- [sell_market_with_sltp](sell_market_with_sltp.md) — ເປີດ SELL ທີ່ລາຄາຕະຫຼາດພ້ອມ SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) — ວາງ SELL LIMIT ໂດຍບໍ່ກຳນົດ SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — ປັບແກ້ SL/TP ຫຼັງ order fill

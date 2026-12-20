# ວາງຄຳສັ່ງ SELL LIMIT (`sell_limit`)

> **Sugar method:** ວາງ pending order SELL LIMIT ເພື່ອຂາຍໃນລາຄາທີ່ສູງກວ່າລາຄາປັດຈຸບັນ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **ຄ່າທີ່ສົ່ງກັບ:** ໝາຍເລກ ticket ຂອງ order (`int`)
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def sell_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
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
| `price` | `float` | ແມ່ນ | `0.0` | ລາຄາ Limit (ຕ້ອງສູງກວ່າ BID ປັດຈຸບັນ) |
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

- ສ້າງ pending order SELL LIMIT
- order ຈະເຮັດວຽກເມື່ອ BID ສູງຂຶ້ນຮອດລະດັບທີ່ກຳນົດ
- ເມື່ອຖືກ trigger ແລ້ວ ຈະປ່ຽນເປັນ position SELL ໂດຍອັດຕະໂນມັດ
- order ຈະຄ້າງເປັນ pending ຈົນກວ່າຈະຖືກ trigger ຫຼືຍົກເລີກ

**ພຶດຕິກຳຫຼັກ:**

- ລາຄາ SELL LIMIT ຕ້ອງສູງກວ່າ BID ປັດຈຸບັນ
- order ຈະ execute ທີ່ລາຄາທີ່ກຳນົດ ຫຼືລາຄາທີ່ດີກວ່າ
- ໃຊ້ຂາຍໃນລາຄາທີ່ສູງຂຶ້ນ (ຂາຍເມື່ອລາຄາດີດຂຶ້ນ)
- ບໍ່ມີ slippage (limit order ຈະ fill ຕາມລາຄາທີ່ກຳນົດ)

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.sell_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ສ້າງ OrderSendRequest ໂດຍໃຊ້ TMT5_ORDER_TYPE_SELL_LIMIT
2. Sugar ເອີ້ນ Service.place_order() ໂດຍສົ່ງ request ໃຫ້
3. Service ສົ່ງຕໍ່ໄປຫາ Account.order_send()
4. Account ສົ່ງ gRPC request ໄປຫາ terminal
5. Sugar ກວດວ່າ returned_code == 10009 (TRADE_RETCODE_DONE)
6. ສົ່ງ ticket ຂອງ order ຈາກ result.order ກັບ
7. Order ຈະຄ້າງຢູ່ໃນ terminal ຈົນກວ່າລາຄາຈະຮອດລະດັບທີ່ກຳນົດ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `sell_limit()` ເມື່ອ:**

- ຕ້ອງການຂາຍໃນລາຄາທີ່ສູງກວ່າ (ລໍຖ້າໃຫ້ລາຄາດີດຂຶ້ນ)
- ວາງແຜນເຂົ້າເທຣດກ່ອນລາຄາຈະຮອດລະດັບນັ້ນ
- ຄາດວ່າລາຄາຈະຂຶ້ນແລ້ວຈຶ່ງຫຼຸດລົງ (ຂາຍໃກ້ຈຸດສູງສຸດ)
- ນຳໃຊ້ກົນລະຍຸດຂາຍເມື່ອລາຄາດີດຂຶ້ນ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການເປີດ position ທັນທີ (ໃຫ້ໃຊ້ `sell_market()`)
- ຕ້ອງການຂາຍໃນລາຄາຕ່ຳກວ່າປັດຈຸບັນ (ໃຫ້ໃຊ້ `sell_stop()`)
- ລາຄາອາດບໍ່ຮອດລະດັບ Limit (ອາດພິຈາລະນາໃຊ້ market order)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ວາງ SELL LIMIT ພື້ນຖານ

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BID ປັດຈຸບັນ: 1.0850
    # ວາງ SELL LIMIT ທີ່ 1.0860 (ສູງກວ່າລາຄາປັດຈຸບັນ)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="ຂາຍເມື່ອລາຄາດີດຂຶ້ນເຖິງ 1.0860"
    )

    print(f"ວາງ order SELL LIMIT ແລ້ວ: #{ticket}")

# ຜົນລັບ:
# ວາງ order SELL LIMIT ແລ້ວ: #123456792
```

### ຕົວຢ່າງ 2: ກຳນົດລາຄາເປົ້າໝາຍ Take Profit

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ເປີດ position BUY ກ່ອນ
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"position BUY: #{buy_ticket}")

    # ຕັ້ງ SELL LIMIT orders ເປັນເປົ້າໝາຍກຳໄລ
    # ລາຄາປັດຈຸບັນ: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # Take profit 30 pips: 0.1 lot
        (0.1, bid + 0.0050),  # Take profit 50 pips: 0.1 lot
        (0.1, bid + 0.0100)   # Take profit 100 pips: 0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP ທີ່ {price}"
        )
        print(f"ເປົ້າໝາຍກຳໄລ #{ticket} ທີ່ {price}")
```

### ຕົວຢ່າງ 3: ຂາຍທີ່ລະດັບແນວຕ້ານ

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

    # ລະດັບແນວຕ້ານທີ່ຮູ້ຢູ່ແລ້ວ
    resistance = 1.0900

    # ລາຄາປັດຈຸບັນ
    bid = await sugar.get_bid()

    # ວາງ order ສະເພາະເມື່ອລາຄາຢູ່ຕ່ຳກວ່າແນວຕ້ານ
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="ຂາຍທີ່ແນວຕ້ານ"
        )
        print(f"SELL LIMIT ທີ່ແນວຕ້ານ {resistance}: #{ticket}")

        # ໄລຍະຫ່າງເຖິງແນວຕ້ານ
        pips_away = (resistance - bid) / 0.0001
        print(f"ແນວຕ້ານຢູ່ຫ່າງ {pips_away:.1f} pips")
    else:
        print("ລາຄາຢູ່ເໜືອລະດັບແນວຕ້ານແລ້ວ")
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ລາຄາຕ່ຳກວ່າ BID ປັດຈຸບັນ**
```python
# ERROR: ລາຄາ SELL LIMIT ຕ້ອງສູງກວ່າລາຄາປັດຈຸບັນ
# BID ປັດຈຸບັນ: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Below current price
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**ວິທີແກ້:** ກວດໃຫ້ແນ່ໃຈວ່າລາຄາ Limit ສູງກວ່າ BID ປັດຈຸບັນ
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (above current)
ticket = await sugar.sell_limit(price=limit_price)
```

**ຂໍ້ຜິດພາດ 2: ສັບສົນກັບການປິດ BUY position**
```python
# ຜິດ: ຄິດວ່າ SELL LIMIT ຈະປິດ position BUY
buy_ticket = await sugar.buy_market()

# ຄຳສັ່ງນີ້ບໍ່ໄດ້ປິດ position BUY
# ແຕ່ຈະສ້າງ pending order SELL LIMIT ລາຍການໃໝ່
sell_ticket = await sugar.sell_limit(price=1.0870)

# ເພື່ອປິດ position BUY ໃຫ້ໃຊ້:
await sugar.close_position(buy_ticket)
```

**ຂໍ້ຜິດພາດ 3: ຕັ້ງລາຄາໄກຈາກລາຄາປັດຈຸບັນເກີນໄປ**
```python
# order ອາດບໍ່ຖືກ fill ເລີຍ ຖ້າຕັ້ງລາຄາໄວ້ໄກເກີນໄປ
bid = await sugar.get_bid()  # 1.0850

# ວາງສູງກວ່າ 500 pips (ລາຄາອາດບໍ່ຮອດ)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# order ຈະຄ້າງເປັນ pending ໄປເລື້ອຍໆ
```

**ວິທີແກ້:** ກຳນົດລາຄາເປົ້າໝາຍທີ່ເປັນໄປໄດ້
```python
bid = await sugar.get_bid()

# ເປົ້າໝາຍທີ່ເໝາະສົມ: ສູງກວ່າ 20–50 pips
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## ເຄັດລັບ

**ເຄັດລັບ 1: ກົນລະຍຸດຂາຍແບບ grid**
```python
# ວາງ order SELL LIMIT ຫຼາຍລາຍການເໜືອລາຄາປັດຈຸບັນ
bid = await sugar.get_bid()

# ວາງ grid ຫ່າງກັນທຸກ 10 pips
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"ຂາຍແບບ grid {i}"
    )
    print(f"ລະດັບ grid {i}: {price}")
```

**ເຄັດລັບ 2: ໃຊ້ຄູ່ກັບແນວຮັບ/ແນວຕ້ານ**
```python
# ວິເຄາະເຕັກນິກ: ວາງ order ທີ່ແນວຕ້ານ
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# ວາງ SELL LIMIT ທີ່ແນວຕ້ານໃກ້ສຸດທີ່ຢູ່ດ້ານເທິງ
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"ແນວຕ້ານທີ່ {level}"
        )
        print(f"ວາງ order ທີ່ແນວຕ້ານແລ້ວ: {level}")
        break
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [buy_limit](buy_limit.md) — ວາງ pending order BUY LIMIT
- [sell_stop](sell_stop.md) — ວາງ pending order SELL STOP
- [sell_market](sell_market.md) — ເປີດ SELL position ທັນທີ
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) — SELL LIMIT ພ້ອມ SL/TP

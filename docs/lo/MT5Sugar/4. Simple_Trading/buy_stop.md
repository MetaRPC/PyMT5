# ວາງຄຳສັ່ງ BUY STOP (`buy_stop`)

> **Sugar method:** ວາງ pending order BUY STOP ເພື່ອຊື້ເມື່ອລາຄາສູງກວ່າລາຄາປັດຈຸບັນ (ເຂົ້າເທຣດເມື່ອລາຄາ breakout).

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **ຄ່າທີ່ສົ່ງກັບ:** ໝາຍເລກ ticket ຂອງ order (`int`)
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def buy_stop(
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
| `price` | `float` | ແມ່ນ | `0.0` | ລາຄາ Stop (ຕ້ອງສູງກວ່າ ASK ປັດຈຸບັນ) |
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

- ສ້າງ pending order BUY STOP
- order ຈະເຮັດວຽກເມື່ອລາຄາ ASK ສູງຂຶ້ນຮອດລະດັບທີ່ກຳນົດ
- ເມື່ອຖືກ trigger ແລ້ວ ຈະປ່ຽນເປັນ position BUY ໂດຍອັດຕະໂນມັດ
- order ຈະຄ້າງເປັນ pending ຈົນກວ່າຈະຖືກ trigger ຫຼືຍົກເລີກ

**ພຶດຕິກຳຫຼັກ:**

- ລາຄາ BUY STOP ຕ້ອງສູງກວ່າ ASK ປັດຈຸບັນ
- ໃຊ້ເທຣດ breakout ໂດຍຊື້ເມື່ອລາຄາທະລຸແນວຕ້ານ
- ເມື່ອລາຄາເຖິງ stop ຈະສົ່ງຄຳສັ່ງເຂົ້າຕະຫຼາດ (ລາຄາຈິງອາດບໍ່ກົງກັບລາຄາ Stop)
- ເໝາະກັບກົນລະຍຸດເທຣດຕາມແນວໂນ້ມ

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.buy_stop()
    ↓ ສ້າງ OrderSendRequest
MT5Service.place_order()
    ↓ ເອີ້ນ
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ສ້າງ OrderSendRequest ໂດຍໃຊ້ TMT5_ORDER_TYPE_BUY_STOP
2. Sugar ເອີ້ນ Service.place_order() ໂດຍສົ່ງ request ໃຫ້
3. Service ສົ່ງຕໍ່ໄປຫາ Account.order_send()
4. Account ສົ່ງ gRPC request ໄປຫາ terminal
5. Sugar ກວດວ່າ returned_code == 10009 (TRADE_RETCODE_DONE)
6. ສົ່ງ ticket ຂອງ order ຈາກ result.order ກັບ
7. order ຈະຄ້າງເປັນ pending ຈົນກວ່າລາຄາຈະຮອດລະດັບ stop

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `buy_stop()` ເມື່ອ:**

- ເທຣດ breakout ເມື່ອລາຄາທະລຸແນວຕ້ານ
- ເທຣດຕາມແນວໂນ້ມຂາຂຶ້ນ ເພື່ອເຂົ້າຕາມແຮງຊື້
- ເຂົ້າເທຣດກໍຕໍ່ເມື່ອລາຄາຢືນຢັນທິດທາງແລ້ວ
- ນຳໃຊ້ກົນລະຍຸດ breakout

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການເປີດ position ທັນທີ (ໃຫ້ໃຊ້ `buy_market()`)
- ຕ້ອງການຊື້ໃນລາຄາຕ່ຳກວ່າປັດຈຸບັນ (ໃຫ້ໃຊ້ `buy_limit()`)
- ລາຄາອາດກັບທິດກ່ອນຮອດລະດັບ stop
- ຕະຫຼາດແກວ່ງໃນກອບ (breakout ຫຼອກເກີດໄດ້ງ່າຍ)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ເຂົ້າເທຣດເມື່ອ breakout ພື້ນຖານ

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK ປັດຈຸບັນ: 1.0850
    # ແນວຕ້ານຢູ່ທີ່ 1.0870
    # ວາງ BUY STOP ເໜືອແນວຕ້ານ
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="ຊື້ເມື່ອ breakout ທີ່ 1.0875"
    )

    print(f"ວາງ order BUY STOP ແລ້ວ: #{ticket}")

# ຜົນລັບ:
# ວາງ order BUY STOP ແລ້ວ: #123456793
```

### ຕົວຢ່າງ 2: ວາງຫຼາຍລະດັບ breakout

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ລາຄາປັດຈຸບັນ: 1.0850
    # ລະດັບແນວຕ້ານສຳຄັນ
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # ວາງ BUY STOP ເໜືອແນວຕ້ານແຕ່ລະລະດັບເລັກນ້ອຍ
        stop_price = resistance + 0.0005  # ສູງກວ່າ 5 pips

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
        comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP ທີ່ {stop_price}: #{ticket}")

    print(f"ຈຳນວນ order breakout ທັງໝົດ: {len(tickets)}")
```

### ຕົວຢ່າງ 3: ເທຣດຕາມແນວໂນ້ມດ້ວຍ BUY STOP

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ດຶງລາຄາ ASK ປັດຈຸບັນ
    ask = await sugar.get_ask()

    # ວາງ BUY STOP ສູງກວ່າລາຄາປັດຈຸບັນ 20 pips
    # (ຈະເຂົ້າເທຣດກໍຕໍ່ເມື່ອແນວໂນ້ມຂາຂຶ້ນຍັງສືບຕໍ່)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # ສູງກວ່າ 20 pips

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="ຢືນຢັນແນວໂນ້ມ"
    )

    print(f"BUY STOP ທີ່ {stop_price} (ຢືນຢັນແນວໂນ້ມຂາຂຶ້ນ)")
    print(f"Order: #{ticket}")
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ລາຄາຕ່ຳກວ່າ ASK ປັດຈຸບັນ**
```python
# ERROR: ລາຄາ BUY STOP ຕ້ອງສູງກວ່າລາຄາປັດຈຸບັນ
# ASK ປັດຈຸບັນ: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # ຕ່ຳກວ່າລາຄາປັດຈຸບັນ
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**ວິທີແກ້:** ກວດໃຫ້ແນ່ໃຈວ່າລາຄາ stop ສູງກວ່າ ASK ປັດຈຸບັນ
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (ສູງກວ່າລາຄາປັດຈຸບັນ)
ticket = await sugar.buy_stop(price=stop_price)
```

**ຂໍ້ຜິດພາດ 2: ສັບສົນ BUY STOP ກັບ BUY LIMIT**
```python
# BUY LIMIT: ຊື້ຕ່ຳກວ່າລາຄາປັດຈຸບັນ (ໄດ້ລາຄາດີກວ່າ)
# BUY STOP: ຊື້ສູງກວ່າລາຄາປັດຈຸບັນ (breakout)

# ລາຄາປັດຈຸບັນ: 1.0850

# LIMIT: ຊື້ຖ້າລາຄາຫຼຸດລົງເຖິງ 1.0840
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: ຊື້ຖ້າລາຄາສູງຂຶ້ນເຖິງ 1.0870
buy_stop = await sugar.buy_stop(price=1.0870)
```

**ຂໍ້ຜິດພາດ 3: breakout ຫຼອກ**
```python
# ລາຄາແຕະລະດັບ stop ແລ້ວກັບທິດ
# order ຖືກ trigger ທີ່ 1.0870 ແລ້ວລາຄາຫຼຸດລົງເຖິງ 1.0850
# ຜົນຄືຂາດທຶນທັນທີ

# ວາງ stop order ທີ່ 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# ລາຄາພຸ່ງເຖິງ 1.0871 (trigger order)
# ລາຄາກັບລົງມາທີ່ 1.0850 (ຂາດທຶນ)
```

**ວິທີແກ້:** ວາງ stop ໃຫ້ພົ້ນລະດັບສຳຄັນ ໂດຍເພີ່ມ buffer
```python
# ເພີ່ມ buffer ເໜືອແນວຕ້ານ
resistance = 1.0870
buffer = 0.0005  # buffer 5 pips

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## ເຄັດລັບ

**ເຄັດລັບ 1: ໃຊ້ຄູ່ກັບ Stop Loss**
```python
# ວາງ BUY STOP ໂດຍວາງແຜນ SL ໄວ້ລ່ວງໜ້າ
stop_price = 1.0870
stop_loss = 1.0850  # ຕ່ຳກວ່າຈຸດເຂົ້າ 20 pips

# ວາງ order
ticket = await sugar.buy_stop(price=stop_price)

# ຫຼັງ order ຖືກ execute ແລະກາຍເປັນ position ແລ້ວ ໃຫ້ເພີ່ມ SL
# ຕິດຕາມແລະປັບປ່ຽນເມື່ອ position ເປີດແລ້ວ
```

**ເຄັດລັບ 2: ໃຊ້ລະດັບສູງສຸດປະຈຳວັນ**
```python
# ກົນລະຍຸດ breakout: ຊື້ເມື່ອລາຄາສູງກວ່າຈຸດສູງສຸດຂອງມື້ວານ
yesterday_high = 1.0865

# ວາງ BUY STOP ສູງກວ່າ 5 pips
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="ເໜືອຈຸດສູງສຸດຂອງມື້ວານ"
)
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [sell_stop](sell_stop.md) — ວາງ pending order SELL STOP
- [buy_limit](buy_limit.md) — ວາງ pending order BUY LIMIT
- [buy_market](buy_market.md) — ເປີດ BUY position ທັນທີ

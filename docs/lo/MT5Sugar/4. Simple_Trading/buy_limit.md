# ວາງ BUY LIMIT order (`buy_limit`)

> **Sugar method:** ວາງ pending order BUY LIMIT ເພື່ອຊື້ໃນລາຄາຕ່ຳກວ່າລາຄາປັດຈຸບັນ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **ຄ່າທີ່ສົ່ງກັບ:** ໝາຍເລກ ticket ຂອງ order (`int`)
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def buy_limit(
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
| `price` | `float` | ແມ່ນ | `0.0` | ລາຄາ Limit (ຕ້ອງຕ່ຳກວ່າ ASK ປັດຈຸບັນ) |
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

- ສ້າງ pending order BUY LIMIT
- Order ຈະ trigger ເມື່ອລາຄາ ASK ຫຼຸດລົງມາຮອດລະດັບທີ່ກຳນົດ
- ເມື່ອ trigger ແລ້ວ ຈະປ່ຽນເປັນ BUY position ອັດຕະໂນມັດ
- Order ຈະຄ້າງຢູ່ຈົນກວ່າຈະ trigger ຫຼືຖືກຍົກເລີກ

**ພຶດຕິກຳຫຼັກ:**

- ລາຄາ BUY LIMIT ຕ້ອງຕ່ຳກວ່າ ASK ປັດຈຸບັນ
- Order ຈະດຳເນີນການທີ່ລາຄາທີ່ກຳນົດ ຫຼືລາຄາທີ່ດີກວ່າເທົ່ານັ້ນ
- ໃຊ້ຊື້ໃນລາຄາຕ່ຳ (ຊື້ເມື່ອລາຄາຍໍ້ລົງ)
- ບໍ່ໃຊ້ slippage (limit order ຈະຖືກ fill ທີ່ລາຄາທີ່ລະບຸ)

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.buy_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ສ້າງ OrderSendRequest ໂດຍໃຊ້ TMT5_ORDER_TYPE_BUY_LIMIT
2. Sugar ເອີ້ນ Service.place_order() ໂດຍສົ່ງ request ໃຫ້
3. Service ສົ່ງຕໍ່ໄປຫາ Account.order_send()
4. Account ສົ່ງ gRPC request ໄປຫາ terminal
5. Sugar ກວດວ່າ returned_code == 10009 (TRADE_RETCODE_DONE)
6. ສົ່ງ ticket ຂອງ order ຈາກ result.order ກັບ
7. Order ຈະຄ້າງຢູ່ໃນ terminal ຈົນກວ່າລາຄາຈະຮອດລະດັບທີ່ກຳນົດ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `buy_limit()` ເມື່ອ:**

- ຕ້ອງການຊື້ໃນລາຄາຕ່ຳກວ່າ (ລໍຖ້າລາຄາຍໍ້ກັບ)
- ວາງແຜນເຂົ້າ position ກ່ອນລາຄາຈະຮອດລະດັບນັ້ນ
- ຫຼີກລ້ຽງການຈ່າຍ Spread ຈາກການດຳເນີນການທັນທີ
- ນຳໃຊ້ກົນລະຍຸດຊື້ເມື່ອລາຄາຍໍ້ລົງ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການເປີດ position ທັນທີ (ໃຫ້ໃຊ້ `buy_market()`)
- ຕ້ອງການຊື້ໃນລາຄາສູງກວ່າປັດຈຸບັນ (ໃຫ້ໃຊ້ `buy_stop()`)
- ລາຄາອາດບໍ່ຮອດລະດັບ limit ເລີຍ (ອາດພິຈາລະນາໃຊ້ market order)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ວາງ BUY LIMIT ພື້ນຖານ

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK ປັດຈຸບັນ: 1.0850
    # ວາງ BUY LIMIT ທີ່ 1.0840 (ຕ່ຳກວ່າລາຄາປັດຈຸບັນ)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="ຊື້ເມື່ອລາຄາຫຼຸດລົງເຖິງ 1.0840"
    )

    print(f"ວາງ BUY LIMIT order ແລ້ວ: #{ticket}")

# ຜົນທີ່ສະແດງ:
# ວາງ BUY LIMIT order ແລ້ວ: #123456791
```

### ຕົວຢ່າງ 2: ວາງ Limit order ຫຼາຍລາຍການ (Grid Trading)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ລາຄາປັດຈຸບັນ: 1.0850
    # ວາງ BUY LIMIT order ຫຼາຍລາຍການໃນຫຼາຍລະດັບ
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"ຊື້ແບບ grid ທີ່ {price}"
        )
        tickets.append(ticket)
        print(f"Order #{ticket} ທີ່ລາຄາ {price}")

    print(f"ວາງ order ທັງໝົດ: {len(tickets)} ລາຍການ")
```

### ຕົວຢ່າງ 3: ວາງ Limit order ຕາມເງື່ອນໄຂ

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ດຶງລາຄາປັດຈຸບັນ
    ask = await sugar.get_ask()

    # ວາງ limit ຕ່ຳກວ່າລາຄາປັດຈຸບັນ 20 pips
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pips below

    # ກວດວ່າລາຄາສົມເຫດສົມຜົນ
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit ຕ່ຳກວ່າ 20 pips"
        )
        print(f"ຕັ້ງ BUY LIMIT ທີ່ {limit_price}")
    else:
        print("ຄຳນວນລາຄາ Limit ບໍ່ຖືກຕ້ອງ")
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ລາຄາສູງກວ່າ ASK ປັດຈຸບັນ**
```python
# ERROR: BUY LIMIT ຕ້ອງຕ່ຳກວ່າລາຄາປັດຈຸບັນ
# ASK ປັດຈຸບັນ: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Above current price
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**ວິທີແກ້:** ກວດໃຫ້ແນ່ໃຈວ່າລາຄາ Limit ຕ່ຳກວ່າ ASK ປັດຈຸບັນ
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (below current)
ticket = await sugar.buy_limit(price=limit_price)
```

**ຂໍ້ຜິດພາດ 2: ຮູບແບບລາຄາຜິດ**
```python
# ERROR: ໃຊ້ຄ່າ pips ແທນລາຄາ
ticket = await sugar.buy_limit(price=20)  # WRONG: 20 is not a price
```

**ວິທີແກ້:** ໃຊ້ລາຄາຈິງ ບໍ່ແມ່ນຈຳນວນ pips
```python
# ດຶງລາຄາປັດຈຸບັນກ່ອນ
ask = await sugar.get_ask()  # 1.0850

# ຄຳນວນລາຄາເປົ້າໝາຍ
target = ask - 0.0020  # 20 pips below for EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## ເຄັດລັບ

**ເຄັດລັບ 1: ໃຊ້ digits ຂອງ symbol ເພື່ອກຳນົດຄວາມລະອຽດລາຄາ**
```python
# ກວດວ່າລາຄາມີຈຳນວນຕຳແໜ່ງທົດສະນິຍົມຖືກຕ້ອງ
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# ປັດຄ່າລາຄາ limit ຕາມຈຳນວນ digits ຂອງ symbol
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**ເຄັດລັບ 2: ຕິດຕາມ pending order**
```python
# ວາງ limit order
ticket = await sugar.buy_limit(price=1.0840)

# ກວດວ່າ order ຍັງຄ້າງຢູ່ ຫຼື fill ແລ້ວ
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"Order {ticket} ຍັງຄ້າງຢູ່")
        break
else:
    print(f"Order {ticket} fill ແລ້ວ (ກາຍເປັນ position)")
```

**ເຄັດລັບ 3: ໃຊ້ຄູ່ກັບ Stop Loss**
```python
# ວາງ limit order ແລ້ວເພີ່ມ SL ຫຼັງຈາກ order fill
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# ລໍໃຫ້ order fill (ກາຍເປັນ position)
# ຈາກນັ້ນຕັ້ງ stop loss
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # 20 pips SL
    )
except ValueError:
    print("Order ຍັງບໍ່ fill")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [sell_limit](sell_limit.md) — ວາງ pending order SELL LIMIT
- [buy_stop](buy_stop.md) — ວາງ pending order BUY STOP
- [buy_market](buy_market.md) — ເປີດ BUY position ທັນທີ
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) — BUY LIMIT ພ້ອມ SL/TP

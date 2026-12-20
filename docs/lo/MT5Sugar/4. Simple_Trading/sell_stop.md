# ວາງຄຳສັ່ງ SELL STOP (`sell_stop`)

> **Sugar method:** ວາງ pending order SELL STOP ເພື່ອຂາຍເມື່ອລາຄາຕ່ຳກວ່າລາຄາປັດຈຸບັນ (ເຂົ້າເທຣດເມື່ອລາຄາຫຼຸດທະລຸແນວຮັບ).

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **ຄ່າທີ່ສົ່ງກັບ:** ໝາຍເລກ ticket ຂອງ order (`int`)
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def sell_stop(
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
| `price` | `float` | ແມ່ນ | `0.0` | ລາຄາ Stop (ຕ້ອງຕ່ຳກວ່າ BID ປັດຈຸບັນ) |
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

- ສ້າງ pending order SELL STOP
- order ຈະເຮັດວຽກເມື່ອ BID ຫຼຸດລົງຮອດລະດັບທີ່ກຳນົດ
- ເມື່ອຖືກ trigger ແລ້ວ ຈະປ່ຽນເປັນ position SELL ໂດຍອັດຕະໂນມັດ
- order ຈະຄ້າງເປັນ pending ຈົນກວ່າຈະຖືກ trigger ຫຼືຍົກເລີກ

**ພຶດຕິກຳຫຼັກ:**

- ລາຄາ SELL STOP ຕ້ອງຕ່ຳກວ່າ BID ປັດຈຸບັນ
- ໃຊ້ເທຣດເມື່ອລາຄາຫຼຸດທະລຸແນວຮັບ
- ເມື່ອລາຄາເຖິງ stop ຈະສົ່ງຄຳສັ່ງເຂົ້າຕະຫຼາດ (ລາຄາຈິງອາດບໍ່ກົງກັບລາຄາ Stop)
- ເໝາະກັບກົນລະຍຸດເທຣດຕາມແນວໂນ້ມ ແລະເມື່ອລາຄາທະລຸແນວຮັບ

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.sell_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ສ້າງ OrderSendRequest ໂດຍໃຊ້ TMT5_ORDER_TYPE_SELL_STOP
2. Sugar ເອີ້ນ Service.place_order() ໂດຍສົ່ງ request ໃຫ້
3. Service ສົ່ງຕໍ່ໄປຫາ Account.order_send()
4. Account ສົ່ງ gRPC request ໄປຫາ terminal
5. Sugar ກວດວ່າ returned_code == 10009 (TRADE_RETCODE_DONE)
6. ສົ່ງ ticket ຂອງ order ຈາກ result.order ກັບ
7. order ຈະຄ້າງເປັນ pending ຈົນກວ່າລາຄາຈະຮອດລະດັບ stop

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `sell_stop()` ເມື່ອ:**

- ເທຣດເມື່ອລາຄາຫຼຸດທະລຸແນວຮັບ
- ເທຣດຕາມແນວໂນ້ມຂາລົງ ໂດຍເຂົ້າຕາມແຮງຂາຍ
- ເຂົ້າເທຣດກໍຕໍ່ເມື່ອລາຄາຢືນຢັນທິດທາງແລ້ວ
- ນຳໃຊ້ກົນລະຍຸດ breakdown

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການເປີດ position ທັນທີ (ໃຫ້ໃຊ້ `sell_market()`)
- ຕ້ອງການຂາຍໃນລາຄາສູງກວ່າປັດຈຸບັນ (ໃຫ້ໃຊ້ `sell_limit()`)
- ລາຄາອາດກັບທິດກ່ອນຮອດລະດັບ stop
- ຕະຫຼາດແກວ່ງໃນກອບ (ອາດເກີດ breakdown ຫຼອກ)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ເຂົ້າເທຣດເມື່ອລາຄາຫຼຸດທະລຸແນວຮັບ

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BID ປັດຈຸບັນ: 1.0850
    # ແນວຮັບຢູ່ທີ່ 1.0830
    # ວາງ SELL STOP ຕ່ຳກວ່າແນວຮັບ
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"ວາງ order SELL STOP ແລ້ວ: #{ticket}")

# ຜົນລັບ:
# ວາງ order SELL STOP ແລ້ວ: #123456794
```

### ຕົວຢ່າງ 2: ຫຼາຍລະດັບແນວຮັບ

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ລາຄາປັດຈຸບັນ: 1.0850
    # ລະດັບແນວຮັບສຳຄັນ
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # ວາງ SELL STOP ຕ່ຳກວ່າແນວຮັບແຕ່ລະລະດັບເລັກນ້ອຍ
        stop_price = support - 0.0005  # ຕ່ຳກວ່າ 5 pips

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP ທີ່ {stop_price}: #{ticket}")

    print(f"ຈຳນວນ order breakdown ທັງໝົດ: {len(tickets)}")
```

### ຕົວຢ່າງ 3: ເທຣດຕາມແນວໂນ້ມດ້ວຍ SELL STOP

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ດຶງລາຄາ BID ປັດຈຸບັນ
    bid = await sugar.get_bid()

    # ວາງ SELL STOP ຕ່ຳກວ່າລາຄາປັດຈຸບັນ 20 pips
    # (ຈະເຂົ້າເທຣດກໍຕໍ່ເມື່ອແນວໂນ້ມຂາລົງຍັງສືບຕໍ່)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # ຕ່ຳກວ່າ 20 pips

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="ຢືນຢັນແນວໂນ້ມຂາລົງ"
    )

    print(f"SELL STOP ທີ່ {stop_price} (ຢືນຢັນແນວໂນ້ມຂາລົງ)")
    print(f"Order: #{ticket}")
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ລາຄາສູງກວ່າ BID ປັດຈຸບັນ**
```python
# ERROR: ລາຄາ SELL STOP ຕ້ອງຕ່ຳກວ່າລາຄາປັດຈຸບັນ
# BID ປັດຈຸບັນ: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # ສູງກວ່າລາຄາປັດຈຸບັນ
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**ວິທີແກ້:** ກວດໃຫ້ແນ່ໃຈວ່າລາຄາ stop ຕ່ຳກວ່າ BID ປັດຈຸບັນ
```python
bid = await sugar.get_bid()  # 1.0850
    stop_price = bid - 0.0020    # 1.0830 (ຕ່ຳກວ່າລາຄາປັດຈຸບັນ)
ticket = await sugar.sell_stop(price=stop_price)
```

**ຂໍ້ຜິດພາດ 2: ສັບສົນ SELL STOP ກັບ SELL LIMIT**
```python
# SELL LIMIT: ຂາຍສູງກວ່າລາຄາປັດຈຸບັນ (ໄດ້ລາຄາດີກວ່າ)
# SELL STOP: ຂາຍຕ່ຳກວ່າລາຄາປັດຈຸບັນ (breakdown)

# ລາຄາປັດຈຸບັນ: 1.0850

# LIMIT: ຂາຍຖ້າລາຄາສູງຂຶ້ນເຖິງ 1.0870
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: ຂາຍຖ້າລາຄາຫຼຸດລົງເຖິງ 1.0830
sell_stop = await sugar.sell_stop(price=1.0830)
```

**ຂໍ້ຜິດພາດ 3: breakdown ຫຼອກ**
```python
# ລາຄາແຕະລະດັບ stop ແລ້ວກັບທິດ
# order ຖືກ trigger ທີ່ 1.0830 ແລ້ວລາຄາສູງຂຶ້ນເຖິງ 1.0850
# ຜົນຄືຂາດທຶນທັນທີ

# ວາງ stop order ທີ່ 1.0830
ticket = await sugar.sell_stop(price=1.0830)
# ລາຄາຫຼຸດລົງເຖິງ 1.0829 (trigger order)
# ລາຄາກັບຂຶ້ນໄປທີ່ 1.0850 (ຂາດທຶນ)
```

**ວິທີແກ້:** ວາງ stop ໃຫ້ພົ້ນລະດັບສຳຄັນ ໂດຍເພີ່ມ buffer
```python
# ເພີ່ມ buffer ຕ່ຳກວ່າແນວຮັບ
support = 1.0830
buffer = 0.0005  # buffer 5 pips

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## ເຄັດລັບ

**ເຄັດລັບ 1: ໃຊ້ກັບລາຄາຕ່ຳສຸດຂອງມື້**
```python
# ກົນລະຍຸດ breakdown: ຂາຍເມື່ອລາຄາຕ່ຳກວ່າຈຸດຕ່ຳສຸດຂອງມື້ວານ
yesterday_low = 1.0835

# ວາງ SELL STOP ຕ່ຳກວ່າ 5 pips
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="ຕ່ຳກວ່າຈຸດຕ່ຳສຸດຂອງມື້ວານ"
)
```

**ເຄັດລັບ 2: ໃຊ້ຫຼາຍ timeframe ປະກອບກັນ**
```python
# ວາງ SELL STOP ຕ່ຳກວ່າແນວຮັບໃນຫຼາຍ timeframe
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# ໃຊ້ແນວຮັບທີ່ແຂງແຮງທີ່ສຸດ (ລະດັບຕ່ຳສຸດ)
main_support = min(h4_support, h1_support, m15_support)

# ວາງຕ່ຳກວ່າແນວຮັບທີ່ແຂງແຮງທີ່ສຸດ
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="breakdown ຫຼາຍ timeframe"
)
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [buy_stop](buy_stop.md) — ວາງ pending order BUY STOP
- [sell_limit](sell_limit.md) — ວາງ pending order SELL LIMIT
- [sell_market](sell_market.md) — ເປີດ SELL position ທັນທີ


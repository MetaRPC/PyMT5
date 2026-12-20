# ເປີດ BUY position ທີ່ລາຄາຕະຫຼາດ (`buy_market`)

> **Sugar method:** ເປີດ BUY position ທີ່ລາຄາຕະຫຼາດປັດຈຸບັນດ້ວຍການເອີ້ນຄັ້ງດຽວ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.buy_market(symbol, volume, comment, magic)`
* **ຄ່າທີ່ສົ່ງກັບ:** ໝາຍເລກ ticket ຂອງ position (`int`)
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def buy_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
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
| `comment` | `str` | ບໍ່ | `""` | comment ຂອງ order (ສະແດງໃນ terminal) |
| `magic` | `int` | ບໍ່ | `0` | magic number ສຳລັບລະບຸ order |

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|------|-------------|
| `int` | ໝາຍເລກ ticket ຂອງ position (ຕົວລະບຸທີ່ບໍ່ຊ້ຳກັນ) |

**Exception ທີ່ອາດເກີດ:**

- `ValueError` ຖ້າບໍ່ລະບຸ symbol ແລະບໍ່ໄດ້ຕັ້ງຄ່າ default
- `RuntimeError` ຖ້າດຳເນີນການ order ບໍ່ສຳເລັດ (returned_code != 10009)

---

## 🏛️ ສິ່ງສຳຄັນ

**ມັນເຮັດຫຍັງ:**

- ດຶງລາຄາ ASK ປັດຈຸບັນຈາກ terminal
- ສ້າງ request ສຳລັບ market order ແບບ BUY
- ດຳເນີນການ order ໂດຍຍອມຮັບ slippage ໄດ້ 10 points
- ສົ່ງໝາຍເລກ ticket ກັບເມື່ອສຳເລັດ

**ພຶດຕິກຳຫຼັກ:**

- BUY = ໄດ້ກຳໄລເມື່ອລາຄາຂຶ້ນ
- ໃຊ້ລາຄາ ASK (ລາຄາສູງກວ່າ)
- slippage ເລີ່ມຕົ້ນ: 10 points
- ເກີດ exception ຖ້າ order ລົ້ມເຫຼວ
- position ເປີດທັນທີທີ່ລາຄາຕະຫຼາດ

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.buy_market()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ດຶງ tick ປັດຈຸບັນຜ່ານ Service layer
2. Sugar ສ້າງ OrderSendRequest ໂດຍໃຊ້ TMT5_ORDER_TYPE_BUY
3. Sugar ເອີ້ນ Service.place_order() ໂດຍສົ່ງ request ໃຫ້
4. Service ສົ່ງຕໍ່ໄປຫາ Account.order_send()
5. Account ສົ່ງ gRPC request ໄປຫາ terminal
6. Sugar ກວດວ່າ returned_code == 10009 (TRADE_RETCODE_DONE)
7. ສົ່ງໝາຍເລກ ticket ຈາກ result.order ກັບ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `buy_market()` ເມື່ອ:**

- ຄາດວ່າລາຄາຈະຂຶ້ນ
- ຕ້ອງການເປີດ position ທັນທີ
- ບໍ່ຕ້ອງການ Stop Loss ຫຼື Take Profit (ເຂົ້າ position ແບບງ່າຍໆ)
- ກຳລັງສ້າງກົນລະຍຸດເທຣດພື້ນຖານ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການກຳນົດ SL/TP ຕອນເຂົ້າ (ໃຫ້ໃຊ້ `buy_market_with_sltp()`)
- ຕ້ອງການເຂົ້າທີ່ລາຄາສະເພາະ (ໃຫ້ໃຊ້ `buy_limit()` ຫຼື `buy_stop()`)
- ຕະຫຼາດປິດ ຫຼືສະພາບຄ່ອງຕ່ຳ
- ລາຄາເຄື່ອນໄຫວໄວເກີນໄປ (ພິຈາລະນາໃຊ້ pending order)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ເປີດ BUY position ພື້ນຖານ

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ເປີດ BUY position ດ້ວຍ volume ເລີ່ມຕົ້ນ (0.01 lot)
    ticket = await sugar.buy_market()
    print(f"ເປີດ position ແລ້ວ: #{ticket}")

# ຜົນທີ່ສະແດງ:
# ເປີດ position ແລ້ວ: #123456789
```

### ຕົວຢ່າງ 2: BUY ພ້ອມກຳນົດພາຣາມິເຕີເອງ

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # ເປີດ BUY position ຂະໜາດ 0.1 lot ສຳລັບ GBPUSD
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="ເຂົ້າເທຣດຕາມແນວໂນ້ມຂາຂຶ້ນ",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket ໝາຍເລກ #{ticket}")
```

### ຕົວຢ່າງ 3: ຈັດການ error

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"ສຳເລັດ! Ticket: {ticket}")

        # ດຶງຍອດເງິນຫຼັງເທຣດ
        balance = await sugar.get_balance()
        print(f"ຍອດເງິນໃໝ່: ${balance}")

    except RuntimeError as e:
        print(f"Order ລົ້ມເຫຼວ: {e}")
        # ຈັດການກໍລະນີລົ້ມເຫຼວ (ເຊັ່ນ margin ບໍ່ພໍ ຫຼືຕະຫຼາດປິດ)
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ບໍ່ໄດ້ລະບຸ symbol**
```python
# ERROR: ບໍ່ໄດ້ຕັ້ງ default symbol
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Raises ValueError
```

**ວິທີແກ້:** ຕັ້ງ default ຫຼືລະບຸ symbol ໃຫ້ຊັດເຈນທຸກຄັ້ງ
```python
# ວິທີ 1: ຕັ້ງ default
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# ວິທີ 2: ສົ່ງຄ່າໂດຍກົງ
ticket = await sugar.buy_market(symbol="EURUSD")
```

**ຂໍ້ຜິດພາດ 2: margin ບໍ່ພຽງພໍ**
```python
# ERROR: ພະຍາຍາມເປີດ position ຂະໜາດໃຫຍ່ກວ່າ margin ໃນບັນຊີທີ່ຮອງຮັບໄດ້
try:
    ticket = await sugar.buy_market(volume=10.0)  # Too large
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**ວິທີແກ້:** ກວດ free margin ກ່ອນເທຣດ
```python
free_margin = await sugar.get_free_margin()
# ຄຳນວນ volume ທີ່ປອດໄພຈາກ free margin
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**ຂໍ້ຜິດພາດ 3: ຕະຫຼາດປິດ**
```python
# ERROR: ພະຍາຍາມເທຣດໃນວັນສຸດສັບດາ ຫຼືວັນພັກ
try:
    ticket = await sugar.buy_market()  # Market closed
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**ວິທີແກ້:** ກວດເບິ່ງເວລາເປີດຕະຫຼາດ ຫຼືຈັດການກໍລະນີນີ້ຢ່າງເໝາະສົມ
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("ຕະຫຼາດປິດຢູ່, ຈະລອງອີກຄັ້ງພາຍຫຼັງ")
    else:
        raise
```

---

## ເຄັດລັບ

**ເຄັດລັບ 1: ເກັບ ticket ໄວ້ໃຊ້ໃນຂັ້ນຕອນຕໍ່ໄປ**
```python
# ເປີດ position ແລະເກັບ ticket ໄວ້
ticket = await sugar.buy_market(volume=0.1)

# ພາຍຫຼັງ: ປິດ position ນີ້ໂດຍສະເພາະ
await sugar.close_position(ticket)
```

**ເຄັດລັບ 2: ໃຊ້ magic number ແບ່ງກຸ່ມລາຍການເທຣດ**
```python
# ລາຍການເທຣດຂອງກົນລະຍຸດ 1 ໃຊ້ magic 1000
ticket1 = await sugar.buy_market(magic=1000)

# ລາຍການເທຣດຂອງກົນລະຍຸດ 2 ໃຊ້ magic 2000
ticket2 = await sugar.buy_market(magic=2000)

# ປິດສະເພາະລາຍການເທຣດຂອງກົນລະຍຸດ 1 ໂດຍກັ່ນຕອງຕາມ magic number
```

**ເຄັດລັບ 3: ກວດລາຄາກ່ອນເປີດ position**
```python
# ກວດວ່າລາຄາເຂົ້າເໝາະສົມຫຼືບໍ່
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# ເທຣດສະເພາະເມື່ອ Spread ຢູ່ໃນລະດັບເໝາະສົມ
if spread < 0.0005:  # 5 pips for EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Spread ກວ້າງເກີນໄປ: {spread}")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [sell_market](sell_market.md) — ເປີດ SELL position ທີ່ລາຄາຕະຫຼາດ
- [buy_limit](buy_limit.md) — ວາງ pending order BUY LIMIT
- [buy_stop](buy_stop.md) — ວາງ pending order BUY STOP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — ເປີດ BUY ພ້ອມ SL/TP
- [close_position](../6.%20Position_Management/close_position.md) — ປິດ position ໂດຍໃຊ້ ticket

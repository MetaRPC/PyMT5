# ເປີດ SELL position ທີ່ລາຄາຕະຫຼາດ (`sell_market`)

> **Sugar method:** ເປີດ SELL position ທີ່ລາຄາຕະຫຼາດປັດຈຸບັນດ້ວຍການເອີ້ນຄັ້ງດຽວ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.sell_market(symbol, volume, comment, magic)`
* **ຄ່າທີ່ສົ່ງກັບ:** ໝາຍເລກ ticket ຂອງ position (`int`)
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def sell_market(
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

- ດຶງລາຄາ BID ປັດຈຸບັນຈາກ terminal
- ສ້າງ request ສຳລັບ market order ແບບ SELL
- ດຳເນີນການ order ໂດຍຍອມຮັບ slippage ໄດ້ 10 points
- ສົ່ງໝາຍເລກ ticket ກັບເມື່ອສຳເລັດ

**ພຶດຕິກຳຫຼັກ:**

- SELL = ໄດ້ກຳໄລເມື່ອລາຄາຫຼຸດລົງ
- ໃຊ້ລາຄາ BID (ລາຄາຕ່ຳກວ່າ)
- slippage ເລີ່ມຕົ້ນ: 10 points
- ເກີດ exception ຖ້າ order ລົ້ມເຫຼວ
- position ເປີດທັນທີທີ່ລາຄາຕະຫຼາດ

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.sell_market()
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
2. Sugar ສ້າງ OrderSendRequest ໂດຍໃຊ້ TMT5_ORDER_TYPE_SELL
3. Sugar ເອີ້ນ Service.place_order() ໂດຍສົ່ງ request ໃຫ້
4. Service ສົ່ງຕໍ່ໄປຫາ Account.order_send()
5. Account ສົ່ງ gRPC request ໄປຫາ terminal
6. Sugar ກວດວ່າ returned_code == 10009 (TRADE_RETCODE_DONE)
7. ສົ່ງໝາຍເລກ ticket ຈາກ result.order ກັບ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `sell_market()` ເມື່ອ:**

- ຄາດວ່າລາຄາຈະຫຼຸດລົງ
- ຕ້ອງການເປີດ position ທັນທີ
- ບໍ່ຕ້ອງການ Stop Loss ຫຼື Take Profit (ເຂົ້າ position ແບບງ່າຍໆ)
- ກຳລັງສ້າງກົນລະຍຸດເທຣດພື້ນຖານ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການກຳນົດ SL/TP ຕອນເຂົ້າ (ໃຫ້ໃຊ້ `sell_market_with_sltp()`)
- ຕ້ອງການເຂົ້າທີ່ລາຄາສະເພາະ (ໃຫ້ໃຊ້ `sell_limit()` ຫຼື `sell_stop()`)
- ຕະຫຼາດປິດ ຫຼືສະພາບຄ່ອງຕ່ຳ
- ລາຄາເຄື່ອນໄຫວໄວເກີນໄປ (ພິຈາລະນາໃຊ້ pending order)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ເປີດ SELL position ພື້ນຖານ

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ເປີດ SELL position ດ້ວຍ volume ເລີ່ມຕົ້ນ (0.01 lot)
    ticket = await sugar.sell_market()
    print(f"ເປີດ position ແລ້ວ: #{ticket}")

# ຜົນທີ່ສະແດງ:
# ເປີດ position ແລ້ວ: #123456790
```

### ຕົວຢ່າງ 2: SELL ພ້ອມກຳນົດພາຣາມິເຕີເອງ

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # ເປີດ SELL position ຂະໜາດ 0.1 lot ສຳລັບ GBPUSD
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="ເຂົ້າເທຣດຕາມແນວໂນ້ມຂາລົງ",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket ໝາຍເລກ #{ticket}")
```

### ຕົວຢ່າງ 3: ກົນລະຍຸດ Hedging (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # ເປີດ position ຄົນລະທິດເພື່ອ hedge
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"ເປີດ hedge ແລ້ວ: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # ຕິດຕາມແລະປິດດ້ານທີ່ມີກຳໄລພາຍຫຼັງ
        balance = await sugar.get_balance()
        print(f"ຍອດເງິນ: ${balance}")

    except RuntimeError as e:
        print(f"Hedging ລົ້ມເຫຼວ: {e}")
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ສັບສົນ BUY ກັບ SELL**
```python
# ຜິດ: ຄິດວ່າ SELL ໝາຍເຖິງ "ຂາຍເພື່ອປິດ" position
# SELL ເປີດ position ໃໝ່ ທີ່ໄດ້ກຳໄລເມື່ອລາຄາຫຼຸດລົງ
ticket = await sugar.sell_market()  # Opens new SELL position

# ເພື່ອປິດ position ໃຫ້ໃຊ້ close_position()
await sugar.close_position(ticket)
```

**ວິທີແກ້:** Remember SELL = open short position
```python
# ເປີດ short position (SELL)
sell_ticket = await sugar.sell_market()  # Profit if price drops

# ປິດ position ນັ້ນ
await sugar.close_position(sell_ticket)
```

**ຂໍ້ຜິດພາດ 2: ຈື່ສັບສົນກັບ ASK ແທນ BID**
```python
# SELL ໃຊ້ລາຄາ BID (ຕ່ຳກວ່າ)
# ຖ້າລາຄາປັດຈຸບັນແມ່ນ: BID=1.08430, ASK=1.08445
# SELL ເປີດທີ່ 1.08430 (BID)
# ໄດ້ກຳໄລຖ້າລາຄາຫຼຸດຕ່ຳກວ່າ 1.08430
```

**ວິທີແກ້:** Remember: SELL uses BID, BUY uses ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL ເປີດທີ່ BID
sell_ticket = await sugar.sell_market()  # Opens at 1.08430
```

**ຂໍ້ຜິດພາດ 3: ຄາດທິດທາງກຳໄລຜິດ**
```python
# ຜິດ: ຄິດວ່າຈະໄດ້ກຳໄລເມື່ອລາຄາຂຶ້ນ
ticket = await sugar.sell_market()
# ລາຄາປ່ຽນຈາກ 1.0843 → 1.0850
# ຜົນຄື: ຂາດທຶນ (ບໍ່ແມ່ນກຳໄລ)

# ຖືກຕ້ອງ: ໄດ້ກຳໄລເມື່ອລາຄາຫຼຸດລົງ
ticket = await sugar.sell_market()
# ລາຄາປ່ຽນຈາກ 1.0843 → 1.0835
# ຜົນຄື: ກຳໄລ
```

---

## ເຄັດລັບ

**ເຄັດລັບ 1: ກວດແນວໂນ້ມກ່ອນ SELL**
```python
# ໃຊ້ການຕັດກັນຂອງ moving average ແບບງ່າຍເພື່ອເບິ່ງແນວໂນ້ມ
current_price = await sugar.get_bid()

# ເປີດ SELL ເມື່ອລາຄາຢູ່ຕ່ຳກວ່າ moving average (ແນວໂນ້ມຂາລົງ)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**ເຄັດລັບ 2: ໃຊ້ຄູ່ກັບການຕິດຕາມ position**
```python
import asyncio

# ເປີດ SELL ແລະຕິດຕາມກຳໄລ
ticket = await sugar.sell_market(volume=0.1)

# ກວດກຳໄລຂອງ position ຊ້ຳໆຈົນກວ່າຈະຮອດເປົ້າໝາຍ
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # position no longer open
    print(f"ກຳໄລປັດຈຸບັນ: ${pos.profit:.2f}")

    # ປິດ position ເມື່ອກຳໄລຮອດເປົ້າໝາຍ
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**ເຄັດລັບ 3: ກວດ Spread ກ່ອນ SELL**
```python
# ກວດໃຫ້ແນ່ໃຈວ່າ Spread ບໍ່ກວ້າງກ່ອນຂາຍ
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pips for EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"Spread ກວ້າງເກີນໄປສຳລັບ SELL: {spread}")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [buy_market](buy_market.md) — ເປີດ BUY position ທີ່ລາຄາຕະຫຼາດ
- [sell_limit](sell_limit.md) — ວາງ pending order SELL LIMIT
- [sell_stop](sell_stop.md) — ວາງ pending order SELL STOP
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) — ເປີດ SELL ພ້ອມ SL/TP
- [close_position](../6.%20Position_Management/close_position.md) — ປິດ position ໂດຍໃຊ້ ticket

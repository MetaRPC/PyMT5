# ເປີດ position BUY ພ້ອມ SL/TP (`buy_market_with_sltp`)

> **Sugar method:** ເປີດ position BUY ທີ່ລາຄາຕະຫຼາດ ພ້ອມ Stop Loss ແລະ Take Profit ໃນການເອີ້ນຄັ້ງດຽວ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **ຄ່າທີ່ສົ່ງກັບ:** ໝາຍເລກ ticket ຂອງ position (`int`)
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def buy_market_with_sltp(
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

- ເປີດ position BUY ໂດຍໃຊ້ລາຄາ ASK ປັດຈຸບັນ
- ກຳນົດ Stop Loss ແລະ Take Profit ໃຫ້ອັດຕະໂນມັດ
- ຮອງຮັບທັງການລະບຸລາຄາຈິງ ແລະການລະບຸໄລຍະເປັນ pips
- ຄຳນວນ SL/TP ຈາກ pips ໂດຍໃຊ້ຄ່າ point ຂອງ symbol

**ພຶດຕິກຳຫຼັກ:**

- BUY: SL ຢູ່ຕ່ຳກວ່າຈຸດເຂົ້າ, TP ຢູ່ສູງກວ່າຈຸດເຂົ້າ
- ສາມາດລະບຸລາຄາຈິງ (sl, tp) ຫຼືລະບຸເປັນ pips (sl_pips, tp_pips)
- ສູດຄຳນວນ pips: `price ± (pips × point × 10)`
- ດຶງຂໍ້ມູນ symbol ເມື່ອລະບຸຄ່າເປັນ pips
- slippage ເລີ່ມຕົ້ນ: 10 points

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.buy_market_with_sltp()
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

1. Sugar ດຶງ tick ປັດຈຸບັນ (ລາຄາ ASK)
2. ຖ້າລະບຸ sl_pips ຫຼື tp_pips ຈະດຶງຂໍ້ມູນ symbol ເພື່ອໃຊ້ຄ່າ point
3. ຄຳນວນລາຄາ SL/TP: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. ສ້າງ OrderSendRequest ພ້ອມຄ່າ stop_loss ແລະ take_profit
5. ສົ່ງ order ຜ່ານ Service → Account → gRPC
6. ສົ່ງໝາຍເລກ ticket ກັບເມື່ອສຳເລັດ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `buy_market_with_sltp()` ເມື່ອ:**

- ຕ້ອງການຈັດການຄວາມສ່ຽງຕັ້ງແຕ່ຈຸດເຂົ້າ (ຈຳເປັນຕ້ອງມີ SL/TP)
- ຕ້ອງການກຳນົດ SL/TP ເປັນ pips (ງ່າຍກວ່າຄຳນວນລາຄາເອງ)
- ນຳໃຊ້ກົນລະຍຸດອັດຕະໂນມັດທີ່ກຳນົດອັດຕາຄວາມສ່ຽງຕໍ່ຜົນຕອບແທນໄວ້ຄົງທີ່
- ຕ້ອງການໃຫ້ position ມີການປ້ອງກັນທັນທີທີ່ເປີດ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການເພີ່ມ SL/TP ພາຍຫຼັງ (ໃຊ້ `buy_market()` ແລ້ວຈຶ່ງເອີ້ນ `modify_position_sltp()`)
- ຕ້ອງການ logic ສຳລັບປັບແກ້ order ທີ່ຊັບຊ້ອນ
- ບໍ່ຈຳເປັນຕ້ອງກຳນົດ SL/TP ໃນຕອນເລີ່ມຕົ້ນ

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ໃຊ້ຄ່າ pips (ແນະນຳ)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ເປີດ BUY ໂດຍກຳນົດ SL 50 pips ແລະ TP 100 pips
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss ຕ່ຳກວ່າຈຸດເຂົ້າ 50 pips
        tp_pips=100,  # Take Profit ສູງກວ່າຈຸດເຂົ້າ 100 pips
        comment="ອັດຕາຄວາມສ່ຽງຕໍ່ຜົນຕອບແທນ 1:2"
    )

    print(f"ເປີດ position BUY ແລ້ວ: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (ອັດຕາຄວາມສ່ຽງຕໍ່ຜົນຕອບແທນ 1:2)")

# ຜົນລັບ:
# ເປີດ position BUY ແລ້ວ: #123456795
# SL: 50 pips, TP: 100 pips (ອັດຕາຄວາມສ່ຽງຕໍ່ຜົນຕອບແທນ 1:2)
```

### ຕົວຢ່າງ 2: ໃຊ້ລາຄາຈິງ

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ດຶງລາຄາປັດຈຸບັນ
    ask = await sugar.get_ask()  # 1.0850

    # ເປີດ BUY ໂດຍກຳນົດລາຄາ SL/TP ເອງ
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss ທີ່ 1.0800
        tp=1.0950,  # Take Profit ທີ່ 1.0950
        comment="ລະດັບແນວຮັບ/ແນວຕ້ານ"
    )

    print(f"ເປີດ BUY ທີ່ {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### ຕົວຢ່າງ 3: ກົນລະຍຸດຈັດການຄວາມສ່ຽງ

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ຄວາມສ່ຽງຄົງທີ່: 1% ຂອງຍອດເງິນໃນບັນຊີ
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # 1% risk

    # ຄຳນວນ volume ໂດຍອີງຈາກ SL 50 pips
    # ສຳລັບ EURUSD: 1 pip = $1 ຕໍ່ 0.1 lot
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # ຄຳນວນແບບງ່າຍ

    # ເປີດ order ດ້ວຍອັດຕາຄວາມສ່ຽງຕໍ່ຜົນຕອບແທນ 1:2
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # ຜົນຕອບແທນ 2 ເທົ່າ
        comment=f"ຄວາມສ່ຽງ 1% = ${risk_amount:.2f}"
    )

    print(f"Position: #{ticket}")
    print(f"ຄວາມສ່ຽງ: ${risk_amount:.2f} (1% ຂອງ ${balance})")
    print(f"Volume: {volume:.2f} lot")
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ປະປົນ pips ກັບລາຄາຈິງ**
```python
# ERROR: ຢ່າປະສົມ sl/tp ກັບ sl_pips/tp_pips
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # ລາຄາຈິງ
    tp_pips=100     # ຈຳນວນ pips
)
# ລະບຸທັງສອງຄ່າແລ້ວ tp_pips ຈະຂຽນທັບ tp
```

**ວິທີແກ້:** ເລືອກໃຊ້ລາຄາຈິງ ຫຼື pips ຢ່າງໃດຢ່າງໜຶ່ງ
```python
# ທາງເລືອກ 1: ລະບຸເປັນ pips ທັງໝົດ
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# ທາງເລືອກ 2: ລະບຸລາຄາຈິງທັງໝົດ
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**ຂໍ້ຜິດພາດ 2: ກຳນົດທິດທາງ SL/TP ສຳລັບ BUY ຜິດ**
```python
# ERROR: SL ຢູ່ເໜືອຈຸດເຂົ້າ ແລະ TP ຢູ່ຕ່ຳກວ່າຈຸດເຂົ້າ (ສະຫຼັບດ້ານກັນ!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # ຜິດ: SL ຢູ່ສູງກວ່າຈຸດເຂົ້າ
    tp=1.0800   # ຜິດ: TP ຢູ່ຕ່ຳກວ່າຈຸດເຂົ້າ
)
# order ອາດຈະຖືກປະຕິເສດ ຫຼື trigger ທັນທີ
```

**ວິທີແກ້:** ຈື່ໄວ້ວ່າ BUY: SL ຢູ່ລຸ່ມ, TP ຢູ່ເທິງ
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # ຖືກຕ້ອງ: SL ຢູ່ຕ່ຳກວ່າຈຸດເຂົ້າ (50 pips)
    tp=1.0950   # ຖືກຕ້ອງ: TP ຢູ່ສູງກວ່າຈຸດເຂົ້າ (100 pips)
)
```

**ຂໍ້ຜິດພາດ 3: ຕັ້ງ SL/TP ໃກ້ຈຸດເຂົ້າເກີນໄປ**
```python
# ERROR: ລະຍະຫ່າງຂັ້ນຕ່ຳຂອງ Stop ທີ່ broker ກຳນົດບໍ່ຜ່ານ
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # ໃກ້ເກີນໄປ (broker ກຳນົດຂັ້ນຕ່ຳ 10 pips)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**ວິທີແກ້:** ກວດລະດັບ Stop ຂັ້ນຕ່ຳຂອງ broker
```python
# ໃຊ້ໄລຍະ SL/TP ທີ່ເໝາະສົມ
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # ສູງກວ່າຄ່າຂັ້ນຕ່ຳຂອງ broker
    tp_pips=40
)
```

---

## ເຄັດລັບເພີ່ມເຕີມ

**ເຄັດລັບ 1: ກຳນົດອັດຕາຄວາມສ່ຽງ/ຜົນຕອບແທນ 1:2 ຢ່າງງ່າຍ**
```python
# ຕັ້ງ TP ເປັນ 2 ເທົ່າຂອງ SL ເພື່ອໄດ້ອັດຕາ 1:2
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="ອັດຕາຄວາມສ່ຽງ/ຜົນຕອບແທນ 1:2"
)
```

**ເຄັດລັບ 2: ໃຊ້ pips ເພື່ອຄວບຄຸມຄວາມສ່ຽງໃຫ້ຄົງທີ່ຂ້າມຫຼາຍ symbol**
```python
# ໄລຍະ pips ຄ່າດຽວກັນໃຊ້ໄດ້ກັບຫຼາຍ symbol
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"position {symbol}: #{ticket}")
```

**ເຄັດລັບ 3: ຄຳນວນມູນຄ່າຄວາມສ່ຽງຈິງ**
```python
# ກວດມູນຄ່າຄວາມສ່ຽງເປັນໂດລາກ່ອນເທຣດ
sl_pips = 50
volume = 0.1

# ສຳລັບ EURUSD: 1 pip ≈ $1 ຕໍ່ 0.1 lot
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"ຄວາມສ່ຽງ: ${risk_dollars} ສຳລັບ {volume} lot ໂດຍມີ SL {sl_pips} pips")

if risk_dollars <= 100:  # ກວດຄວາມສ່ຽງສູງສຸດ
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [sell_market_with_sltp](sell_market_with_sltp.md) — ເປີດ SELL ພ້ອມ SL/TP
- [buy_limit_with_sltp](buy_limit_with_sltp.md) — ວາງ BUY LIMIT ພ້ອມ SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) — ເປີດ BUY ໂດຍບໍ່ກຳນົດ SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — ປັບແກ້ SL/TP ຫຼັງເປີດ position

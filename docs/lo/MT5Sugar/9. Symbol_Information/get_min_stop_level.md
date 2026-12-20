# ດຶງຄ່າ Stop Level ຕ່ຳສຸດ (`get_min_stop_level`)

> **Sugar method:** ຄືນຄ່າໄລຍະຫ່າງຂັ້ນຕ່ຳທີ່ອະນຸຍາດສຳລັບ Stop Loss ແລະ Take Profit ເປັນ points.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_min_stop_level(symbol)`
* **ຄ່າທີ່ສົ່ງກັບ:** ລະດັບ stop ຂັ້ນຕ່ຳເປັນ points (integer)
* **ຊັ້ນ:** ລະດັບສູງ (MT5Sugar)

---

## ຮູບແບບເມທອດ

```python
async def get_min_stop_level(self, symbol: str) -> int
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` -| | ແມ່ນ | - || - | symbol ສຳລັບເທຣດ (ຕົວຢ່າງ: "EURUSD") |

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|------|-------------|
 Number of decimal places (e.g., 5 for EURUSD, 3 for USDJPY, 2 for XAUUSD) || `int` | ຈຳນວນຕຳແໜ່ງທົດສະນິຍົມ (ເຊັ່ນ EURUSD 5, USDJPY 3, XAUUSD 2) || ລະດັບ stop ຂັ້ນຕ່ຳເປັນ points (0 ໝາຍເຖິງບໍ່ມີຂໍ້ຈຳກັດ) |

---

## 🏛️ ສິ່ງສຳຄັນ

**ໜ້າທີ່:**

- ດຶງໄລຍະຫ່າງຂັ້ນຕ່ຳທີ່ອະນຸຍາດລະຫວ່າງລາຄາກັບ SL/TP
- ຄືນຄ່າເປັນ points (ບໍ່ແມ່ນ pips)
- ໃຊ້ກວດສອບຕຳແໜ່ງຂອງ SL/TP
- ເປັນຂໍ້ຈຳກັດທີ່ broker ກຳນົດ

**ພຶດຕິກຳຫຼັກ:**

- ຄືນຄ່າ 0 ຖ້າບໍ່ມີໄລຍະຂັ້ນຕ່ຳກຳນົດໄວ້
- ຄ່ານີ້ເປັນ points (EURUSD: 1 point = 0.00001)
- ໄລຍະຂັ້ນຕ່ຳດຽວກັນນຳໃຊ້ກັບທັງ SL ແລະ TP
- ວັດຈາກລາຄາປັດຈຸບັນ ບໍ່ແມ່ນລາຄາເປີດ
- ຖ້າລະເມີດຂໍ້ກຳນົດນີ້ ຄຳສັ່ງເທຣດຈະຖືກປະຕິເສດ

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.get_min_stop_level()
    ↓ ເອີ້ນ
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ ເອີ້ນ
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ MT5 Terminal
    ↓ ສົ່ງຄ່າກັບ minimum stop level
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ເອີ້ນ Service.get_symbol_integer() ໂດຍລະບຸ property SYMBOL_TRADE_STOPS_LEVEL
2. Service ສົ່ງຄຳຮ້ອງຕໍ່ໄປຫາ Account.symbol_info_integer()
3. Account ສົ່ງ gRPC request ພ້ອມ property enum
4. Terminal ດຶງລະດັບ stop ຂັ້ນຕ່ຳຂອງ symbol
5. ຄືນຄ່າ integer ເປັນ points

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `get_min_stop_level()` ເມື່ອ:**

- ກວດສອບ SL/TP ກ່ອນສົ່ງຄຳສັ່ງ
- ຄຳນວນໄລຍະຫ່າງ SL/TP ທີ່ປອດໄພ
- ສ້າງ logic ສຳລັບກວດສອບຄຳສັ່ງ
- ປ້ອງກັນ error ໃນການເທຣດອັດຕະໂນມັດ
- ປັບ SL/TP ໃຫ້ຕົງຕາມຂໍ້ກຳນົດຂອງ broker

**Don't use ເມື່ອ:**

- broker ບໍ່ມີຂໍ້ຈຳກັດ (ແຕ່ຄ່າທີ່ຄືນມາກໍເປັນ 0)
- ຮູ້ລະດັບຂັ້ນຕ່ຳຢູ່ແລ້ວ
- ບໍ່ໄດ້ໃຊ້ SL/TP ໃນຄຳສັ່ງ
- ສົ່ງແຕ່ຄຳສັ່ງ market ໂດຍບໍ່ກຳນົດ SL/TP

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ກວດລະດັບ stop ຂັ້ນຕ່ຳ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # ດຶງລະດັບ stop ຂັ້ນຕ່ຳ
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: ບໍ່ມີຂໍ້ຈຳກັດລະດັບ stop ຂັ້ນຕ່ຳ")
    else:
        print(f"{symbol}: ລະດັບ stop ຂັ້ນຕ່ຳ = {min_level} points")

        # ດຶງຂໍ້ມູນ symbol ເພື່ອປ່ຽນ points ເປັນລາຄາ
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"ໄລຍະຫ່າງ SL/TP ຂັ້ນຕ່ຳ: {min_distance:.{info.digits}f}")

# ຜົນລັບ:
# EURUSD: ລະດັບ stop ຂັ້ນຕ່ຳ = 20 points
# ໄລຍະຫ່າງ SL/TP ຂັ້ນຕ່ຳ: 0.00020
```

### ຕົວຢ່າງ 2: ກວດ SL/TP ກ່ອນສົ່ງຄຳສັ່ງ

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # ດຶງລາຄາປັດຈຸບັນ ແລະ ລະດັບຂັ້ນຕ່ຳ
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # ກຳນົດ SL ໃຫ້ຫ່າງຈາກລາຄາ 10 points
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # ກວດສອບ
    if min_level > 0 and desired_sl_points < min_level:
        print(f"ERROR: SL ໃກ້ລາຄາເກີນໄປ")
        print(f"ຄ່າທີ່ຕ້ອງການ: {desired_sl_points} points")
        print(f"ຄ່າຂັ້ນຕ່ຳ: {min_level} points")

        # ປັບໃຫ້ຫ່າງຕາມຄ່າຂັ້ນຕ່ຳ
        adjusted_sl = bid - (min_level * info.point)
        print(f"SL ຫຼັງປັບ: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"ການກວດ SL ຜ່ານ")

        # ສາມາດສົ່ງຄຳສັ່ງໄດ້ຢ່າງປອດໄພ
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# ຜົນລັບ:
# ERROR: SL ໃກ້ລາຄາເກີນໄປ
# ຄ່າທີ່ຕ້ອງການ: 10 points
# ຄ່າຂັ້ນຕ່ຳ: 20 points
# SL ຫຼັງປັບ: 1.08412
```

### ຕົວຢ່າງ 3: ຄຳນວນ SL/TP ຢ່າງປອດໄພ

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # ດຶງຂໍ້ກຳນົດ
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # ຜູ້ໃຊ້ຕ້ອງການ SL/TP ຫ່າງ 50 pips
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # ກວດທຽບກັບຄ່າຂັ້ນຕ່ຳ
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"ປັບຈາກ {desired_pips} ເປັນ {actual_points/10} pips (ຕາມຄ່າຂັ້ນຕ່ຳຂອງ broker)")

    # ຄຳນວນ SL/TP ສຳລັບຄຳສັ່ງ BUY
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"ລາຄາເຂົ້າ: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    # ສົ່ງຄຳສັ່ງ
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"ສົ່ງຄຳສັ່ງແລ້ວ: {ticket}")
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ສັບສົນລະຫວ່າງ points ກັບ pips**
```python
# ERROR: min_level ມີຫົວໜ່ວຍເປັນ points ບໍ່ແມ່ນ pips
min_level = await sugar.get_min_stop_level("EURUSD")
# ຄືນຄ່າ 20 (points) ບໍ່ແມ່ນ 2 (pips)

# ຕັ້ງ SL ຫ່າງ 20 pips ແທນທີ່ຈະເປັນ 20 points
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # WRONG! Too far
```

**ວິທີແກ້:** ໃຊ້ຄ່າ points ໂດຍກົງ
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# ຖືກຕ້ອງ: min_level ມີຫົວໜ່ວຍເປັນ points ຢູ່ແລ້ວ
sl = bid - (min_level * info.point)
```

**ຂໍ້ຜິດພາດ 2: ບໍ່ກວດຄ່າ 0**
```python
# ສົມມຸດວ່າມີຄ່າຂັ້ນຕ່ຳສະເໝີ
min_level = await sugar.get_min_stop_level("EURUSD")

# ຖ້າຄືນຄ່າ 0 ແມ່ນບໍ່ມີຂໍ້ກຳນົດຂັ້ນຕ່ຳ
# logic ກວດສອບຂອງທ່ານອາດເຮັດວຽກຜິດພາດ
if desired_points < min_level:  # Always False if min_level=0
    print("ໃກ້ເກີນໄປ")
```

**ວິທີແກ້:** ກວດຄ່າ 0 ໃຫ້ຊັດເຈນ
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"ໃກ້ເກີນໄປ, ຄ່າຕ່ຳສຸດແມ່ນ {min_level} points")
```

**ຂໍ້ຜິດພາດ 3: ໃຊ້ລາຄາເປີດແທນລາຄາປັດຈຸບັນ**
```python
# ERROR: ວັດໄລຍະຂັ້ນຕ່ຳຈາກລາຄາ CURRENT ບໍ່ແມ່ນລາຄາເປີດ
open_price = 1.08500
sl = open_price - (min_level * info.point)

# ຖ້າລາຄາປັດຈຸບັນປ່ຽນໄປ SL ນີ້ອາດຜິດຂໍ້ກຳນົດຂັ້ນຕ່ຳ
```

**ວິທີແກ້:** ໃຊ້ລາຄາຕະຫຼາດປັດຈຸບັນສະເໝີ
```python
# ສຳລັບ position BUY (ກວດທຽບກັບ BID)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# ສຳລັບ position SELL (ກວດທຽບກັບ ASK)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## ເຄັດລັບ

**ເຄັດລັບ 1: helper ສຳລັບກວດ SL/TP**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """Validate SL/TP meet minimum distance requirement."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # No restriction

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # ກວດ SL
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL ໃກ້ເກີນໄປ: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # ກວດ TP
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP ໃກ້ເກີນໄປ: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# ວິທີໃຊ້
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**ເຄັດລັບ 2: ປັບໄປຫາຄ່າຂັ້ນຕ່ຳອັດຕະໂນມັດ**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """Ensure SL/TP meets minimum requirement."""
    min_level = await sugar.get_min_stop_level(symbol)

    # ໃຊ້ຄ່າທີ່ຫຼາຍກວ່າລະຫວ່າງຄ່າທີ່ຕ້ອງການກັບຄ່າຂັ້ນຕ່ຳ
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"ປັບຈາກ {desired_points} ເປັນ {actual_points} points (ຕາມຄ່າຂັ້ນຕ່ຳຂອງ broker)")

    return actual_points

# ວິທີໃຊ້
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**ເຄັດລັບ 3: helper ປ່ຽນ points ເປັນລາຄາ**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """Calculate SL/TP prices ensuring minimum distance."""
    # ດຶງຄ່າຂັ້ນຕ່ຳແລ້ວປັບຄ່າ
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# ວິທີໃຊ້
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"ລາຄາເຂົ້າ: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_symbol_info](get_symbol_info.md)  - ດຶງພາຣາມິເຕີ symbol ລວມທັງຄ່າ point
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md)  - ເປີດ BUY ພ້ອມ SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md)  - ປັບ SL/TP ຂອງ position

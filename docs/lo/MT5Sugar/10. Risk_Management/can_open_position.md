# ກວດວ່າສາມາດເປີດ position ໄດ້ຫຼືບໍ່ (`can_open_position`)

 **Sugar method:** ກວດວ່າສາມາດເປີດ position ຕາມພາຣາມິເຕີທີ່ລະບຸໄດ້ຫຼືບໍ່.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.can_open_position(symbol, volume)`
* **ຄ່າທີ່ສົ່ງກັບ:** tuple (can_open: bool, reason: str)
* **ຊັ້ນ:** ລະດັບສູງ (MT5Sugar)

---

## ຮູບແບບເມທອດ

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ແມ່ນ | - | symbol ສຳລັບເທຣດ (ຕົວຢ່າງ: "EURUSD") |
| `volume` | `float` | ແມ່ນ | - | volume ຂອງ position ເປັນ lots |

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|------|-------------|
| `Tuple[bool, str]` | ຄ່າທຳອິດແມ່ນ True ຖ້າເປີດໄດ້ ຫຼື False ຖ້າເປີດບໍ່ໄດ້; ຄ່າທີສອງແມ່ນ reason ("OK" ຫຼື ຄຳອະທິບາຍ error) |

---

## 🏛️ ສິ່ງສຳຄັນ

**ໜ້າທີ່:**

- ກວດສອບຄຳສັ່ງກ່ອນສົ່ງຈິງ
- ກວດຂໍ້ກຳນົດ margin
- ກວດວ່າ symbol ພ້ອມໃຊ້ຫຼືບໍ່
- ກວດຂໍ້ຈຳກັດ volume
- ຄືນຜົນການກວດພ້ອມເຫດຜົນ

**ພຶດຕິກຳຫຼັກ:**

- ຈຳລອງຄຳສັ່ງ BUY ໂດຍໃຊ້ລາຄາ ASK ປັດຈຸບັນ
- ບໍ່ໄດ້ສົ່ງຄຳສັ່ງເທຣດຈິງ
- ໃຊ້ function order_check ຂອງ MT5
- ຄືນ tuple (success, message)
- ລະຫັດຜົນລັບ 0 = OK
- ຖ້າລະຫັດບໍ່ແມ່ນ 0 ການກວດຈະບໍ່ຜ່ານ

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.can_open_position()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates MrpcMqlTradeRequest (BUY at ASK)
    ↓ wraps in OrderCheckRequest
    ↓ calls
MT5Service.check_order(request)
    ↓ calls
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ MT5 Terminal validates order
    ↓ returns (returned_code, comment)
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ເອີ້ນ Service.get_symbol_tick() ເພື່ອດຶງລາຄາປັດຈຸບັນ
2. Sugar ສ້າງ MrpcMqlTradeRequest ສຳລັບຄຳສັ່ງ BUY
3. Sugar ຫໍ່ request ໄວ້ໃນ OrderCheckRequest
4. Sugar ເອີ້ນ Service.check_order()
5. Service ສົ່ງຄຳຮ້ອງຕໍ່ໄປຫາ Account.order_check()
6. Account ສົ່ງ gRPC request ເພື່ອກວດຄຳສັ່ງ
7. Terminal ກວດພາຣາມິເຕີຄຳສັ່ງ
8. ຄືນຜົນກວດພ້ອມລະຫັດ ແລະ ຂໍ້ຄວາມອະທິບາຍ
9. Sugar ຄືນ tuple (success: bool, reason: str)

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## ເມື່ອໃດຄວນໃຊ້

**ໃຊ້ `can_open_position()` ເມື່ອ:**
- ກວດຄຳສັ່ງກ່ອນສົ່ງ
- ກວດວ່າມີ margin ພຽງພໍຫຼືບໍ່
- ກວດຄວາມພ້ອມຂອງລະບົບກ່ອນເລີ່ມເທຣດ
- ປ້ອງກັນ error
- ສ້າງແອັບເທຣດທີ່ປອດໄພ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**
- ໝັ້ນໃຈຢູ່ແລ້ວວ່າຄຳສັ່ງຈະສຳເລັດ
- ຕ້ອງການຄວາມໄວສູງສຸດ (ເພີ່ມການເອີ້ນ API ອີກຄັ້ງ)
- ມີການກວດຄຳສັ່ງຂັ້ນອື່ນຊ້ຳຢູ່ແລ້ວ
- ກຳລັງທົດສອບກັບບັນຊີ demo

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ກວດກ່ອນເປີດ position

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # ກວດວ່າສາມາດເປີດ position ໄດ້ຫຼືບໍ່
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"ການກວດຜ່ານ: {reason}")

        # ສາມາດເປີດ position ໄດ້ຢ່າງປອດໄພ
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"ເປີດຄຳສັ່ງແລ້ວ: {ticket}")
    else:
        print(f"ບໍ່ສາມາດເປີດ position ໄດ້: {reason}")

# ຜົນທີ່ໄດ້:
# ການກວດຜ່ານ: OK
# ເປີດຄຳສັ່ງແລ້ວ: 123456789
```

### ຕົວຢ່າງ 2: ກວດ margin ກ່ອນເທຣດ

```python
async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # ຕ້ອງການເປີດ position ຂະໜາດໃຫຍ່
    desired_volume = 10.0

    # ກວດວ່າເປີດໄດ້ຫຼືບໍ່
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"ບໍ່ສາມາດເປີດ {desired_volume} lots ໄດ້: {reason}")

        # ລອງໃຊ້ຂະໜາດນ້ອຍລົງ
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"ສາມາດເປີດໄດ້ {volume} lots")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"ເປີດແລ້ວ: {ticket}")
                break
    else:
        print(f"ສາມາດເປີດໄດ້ full {desired_volume} lots")

# ຜົນທີ່ໄດ້:
# ບໍ່ສາມາດເປີດ 10.0 lots ໄດ້: Check failed: code=1
# ສາມາດເປີດໄດ້ 2.0 lots
# ເປີດແລ້ວ: 123456789
```

### ຕົວຢ່າງ 3: ກວດຫຼາຍ symbol

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ກວດຫຼາຍ symbol
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("ກຳລັງກວດວ່າ symbol ໃດເທຣດໄດ້:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\nເທຣດໄດ້ ({len(tradable)}): {tradable}")
    print(f"ເທຣດບໍ່ໄດ້ ({len(not_tradable)}): {not_tradable}")
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ຄາດຫວັງຂໍ້ຄວາມ error ລະອຽດຄົບຖ້ວນ**
```python
# ຂໍ້ຜິດພາດ: ຂໍ້ຄວາມເຫດຜົນອາດບໍ່ໄດ້ອະທິບາຍລະອຽດຫຼາຍ
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # ອາດສະແດງພຽງ "Check failed: code=1"
```

**ວິທີແກ້:** ກວດເງື່ອນໄຂແຕ່ລະຂໍ້ແຍກກັນ
```python
# ກວດ margin ແຍກຕ່າງຫາກ
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"Margin ບໍ່ພຽງພໍ: ຕ້ອງໃຊ້ ${margin_needed:.2f}, ມີ ${free_margin:.2f}")
```

**ຂໍ້ຜິດພາດ 2: ຄິດວ່າກວດຜ່ານແລ້ວຄຳສັ່ງຈະສຳເລັດແນ່ນອນ**
```python
# ເຖິງການກວດຜ່ານ ແຕ່ຄຳສັ່ງກໍຍັງອາດລົ້ມເຫຼວ
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # ສະພາບຕະຫຼາດອາດປ່ຽນລະຫວ່າງການກວດ ແລະ ການສົ່ງຄຳສັ່ງ
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # May still fail
```

**ວິທີແກ້:** ຈັດການ error ຈາກຄຳສັ່ງເທຣດ
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"ຄຳສັ່ງລົ້ມເຫຼວເຖິງແມ່ນກວດຜ່ານແລ້ວ: {e}")
```

**ຂໍ້ຜິດພາດ 3: ກວດສະເພາະຄຳສັ່ງ BUY**
```python
# can_open_position ກວດສະເພາະຄຳສັ່ງ BUY
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# ແຕ່ທ່ານອາດຕ້ອງການເປີດ SELL
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**ວິທີແກ້:** ການກວດ margin ບໍ່ຂຶ້ນກັບທິດທາງຄຳສັ່ງ
```python
# ສຳລັບການກວດ margin ຜົນຂອງ BUY ແລະ SELL ໃກ້ຄຽງກັນ
# ຂໍ້ກຳນົດ volume ແລະ margin ເທົ່າກັນ
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # ຄວນໃຊ້ໄດ້ກັບທັງສອງທິດທາງ
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## ເຄັດລັບ

**ເຄັດລັບ 1: wrapper ເທຣດຢ່າງປອດໄພ**
```python
async def safe_buy_market(sugar, symbol, volume):
    """Open BUY position ໂດຍມີvalidation."""
    # ກວດສອບກ່ອນ
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"ບໍ່ສາມາດເປີດ position ໄດ້: {reason}")

    # ເປີດ position
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# ວິທີໃຊ້
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"ເປີດແລ້ວ: {ticket}")
except ValueError as e:
    print(f"ຂໍ້ຜິດພາດ: {e}")
```

**ເຄັດລັບ 2: ຫາ volume ສູງສຸດທີ່ເທຣດໄດ້**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """ຫາ volume ສູງສຸດທີ່ສາມາດເປີດໄດ້."""
    volume = start_volume

    # ໃຊ້ binary search ຫາຄ່າສູງສຸດ
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # ລອງຄ່າເຄິ່ງໜຶ່ງ
        volume = volume / 2

    return 0.01  # Minimum

# ວິທີໃຊ້
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"Volume ສູງສຸດ: {max_vol} lots")
```

**ເຄັດລັບ 3: ລາຍການກວດກ່ອນເທຣດ**
```python
async def validate_trade(sugar, symbol, volume):
    """ກວດສອບຄຳສັ່ງເທຣດຄົບທຸກດ້ານ."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # ການກວດ 1: ມີ symbol ນີ້ຢູ່
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Symbol not available"

    # ການກວດ 2: ສາມາດເປີດ position ໄດ້
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Validation failed: {reason}"

    # ການກວດ 3: ກວດ margin
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Margin ບໍ່ພຽງພໍ: ${margin_needed:.2f} needed, ${free_margin:.2f} available"

    return checks, "All checks passed"

# ວິທີໃຊ້
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"ຜົນການກວດ: {message}")
print(f"ລາຍການກວດ: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [calculate_required_margin](calculate_required_margin.md) - ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - ກວດ margin ທີ່ຍັງໃຊ້ໄດ້
- [buy_market](../4.%20Simple_Trading/buy_market.md) - ເປີດ position BUY
- [calculate_position_size](calculate_position_size.md) - ຄຳນວນຂະໜາດ position ທີ່ປອດໄພ

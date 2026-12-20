# ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້ (`calculate_required_margin`)

 **Sugar method:** ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້ເພື່ອເປີດ position ຕາມພາຣາມິເຕີທີ່ລະບຸ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **ຄ່າທີ່ສົ່ງກັບ:** margin ທີ່ຕ້ອງໃຊ້ເປັນສະກຸນເງິນບັນຊີ (float)
* **ຊັ້ນ:** ລະດັບສູງ (MT5Sugar)

---

## ຮູບແບບເມທອດ

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ແມ່ນ | - | symbol ສຳລັບເທຣດ (ຕົວຢ່າງ: "EURUSD") |
| `volume` | `float` | ແມ່ນ | - | volume ຂອງ position ເປັນ lots |
| `order_type` | `Optional[int]` | ບໍ່ | `None` | enum ປະເພດຄຳສັ່ງ (ຖ້າບໍ່ລະບຸ ຈະໃຊ້ BUY) |

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|------|-------------|
| `float` | margin ທີ່ຕ້ອງໃຊ້ເປັນສະກຸນເງິນບັນຊີ (ເຊັ່ນ USD) |

---

## 🏛️ ສິ່ງສຳຄັນ

**ໜ້າທີ່:**

- ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້ເພື່ອເປີດ position
- ໃຊ້ຟັງຊັນຄຳນວນ margin ທີ່ມີມາໃນ MT5
- ຄຳນຶງເຖິງ leverage ແລະຂໍ້ກຳນົດຂອງ symbol
- ຄືນຈຳນວນເງິນເປັນສະກຸນເງິນບັນຊີ

**ພຶດຕິກຳຫຼັກ:**

- ຖ້າບໍ່ລະບຸປະເພດຄຳສັ່ງ ຈະໃຊ້ BUY ເປັນຄ່າເລີ່ມຕົ້ນ
- ໃຊ້ລາຄາຕະຫຼາດປັດຈຸບັນ (ASK ສຳລັບ BUY, BID ສຳລັບ SELL)
- ສູດຄຳນວນ: `margin = (volume × contract_size × price) / leverage`
- ຂ້າມຊັ້ນ Service ແລະ ເອີ້ນ Account ໂດຍກົງ
- ຄືນຄ່າ margin ທີ່ MT5 ຄຳນວນໄດ້ຈິງ

**ສູດຄຳນວນ:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.calculate_required_margin()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates OrderCalcMarginRequest
    ↓ calls
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ MT5 Terminal calculates margin
    ↓ returns result.margin
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ເອີ້ນ Service.get_symbol_tick() ເພື່ອດຶງລາຄາປັດຈຸບັນ
2. Sugar ເລືອກລາຄາຕາມ order_type (ASK ສຳລັບ BUY, BID ສຳລັບ SELL)
3. Sugar ສ້າງ OrderCalcMarginRequest ໂດຍລະບຸ symbol, type, volume ແລະ price
4. Sugar ດຶງ instance ຂອງ Account ຈາກ Service
5. Sugar ເອີ້ນ Account.order_calc_margin() ໂດຍກົງ
6. Account ສົ່ງ gRPC request ເພື່ອຄຳນວນ margin
7. Terminal ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້ຢ່າງແມ່ນຍຳ
8. ຄືນຄ່າ margin ເປັນ float

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## ເມື່ອໃດຄວນໃຊ້

**ໃຊ້ `calculate_required_margin()` ເມື່ອ:**

- ກວດວ່າມີ margin ພຽງພໍກ່ອນເທຣດຫຼືບໍ່
- ຄຳນວນຂະໜາດ position ສູງສຸດທີ່ສາມາດເປີດໄດ້
- ຄຳນວນຄວາມສ່ຽງ
- ກວດສອບກ່ອນເທຣດ
- ຕິດຕາມລະດັບ margin

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ບໍ່ຕ້ອງການຄ່າ margin ທີ່ແມ່ນຍຳ (ໃຊ້ຄ່າປະເມີນໄດ້)
- ຮູ້ຄ່າ margin ໂດຍປະມານຢູ່ແລ້ວ
- ບໍ່ມີຂໍ້ຈຳກັດດ້ານ margin
- ຕ້ອງການຄວາມໄວສູງສຸດ

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ກວດ margin ກ່ອນເທຣດ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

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
    volume = 1.0

    # ຄຳນວນ required margin
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # ດຶງ margin ທີ່ຍັງໃຊ້ໄດ້
    free_margin = await sugar.get_free_margin()

    print(f"Margin ທີ່ຕ້ອງໃຊ້: ${margin_needed:.2f}")
    print(f"Margin ທີ່ຍັງໃຊ້ໄດ້: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("Margin ພຽງພໍ - ກຳລັງເປີດ position")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"ເປີດຄຳສັ່ງແລ້ວ: {ticket}")
    else:
        print("Margin ບໍ່ພຽງພໍ")
        shortage = margin_needed - free_margin
        print(f"ຂາດອີກ: ${shortage:.2f}")

# ຜົນທີ່ໄດ້:
# Margin ທີ່ຕ້ອງໃຊ້: $1084.32
# Margin ທີ່ຍັງໃຊ້ໄດ້: $5000.00
# Margin ພຽງພໍ - ກຳລັງເປີດ position
# ເປີດຄຳສັ່ງແລ້ວ: 123456789
```

### ຕົວຢ່າງ 2: ຄຳນວນ volume ສູງສຸດທີ່ຮອງຮັບໄດ້

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # ດຶງ margin ທີ່ຍັງໃຊ້ໄດ້
    free_margin = await sugar.get_free_margin()

    print(f"Margin ທີ່ຍັງໃຊ້ໄດ້: ${free_margin:.2f}")

    # ໃຊ້ binary search ເພື່ອຫາ volume ສູງສຸດ
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # ປັດຄ່າຕາມຂັ້ນຂອງ symbol
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"Volume ສູງສຸດທີ່ຮອງຮັບໄດ້: {best_volume} lots")
    print(f"Margin ທີ່ຕ້ອງໃຊ້: ${margin_for_best:.2f}")

# ຜົນທີ່ໄດ້:
# Margin ທີ່ຍັງໃຊ້ໄດ້: $5000.00
# Volume ສູງສຸດທີ່ຮອງຮັບໄດ້: 4.61 lots
# Margin ທີ່ຕ້ອງໃຊ້: $4998.23
```

### ຕົວຢ່າງ 3: ປຽບທຽບ margin ຂອງແຕ່ລະ symbol

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"Margin ທີ່ຕ້ອງໃຊ້ສຳລັບ {volume} lot:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # ດຶງ margin ທີ່ຍັງໃຊ້ໄດ້
    free_margin = await sugar.get_free_margin()
    print(f"\nMargin ທີ່ຍັງໃຊ້ໄດ້: ${free_margin:.2f}")

    # ຫາ symbol ທີ່ມີຄ່າຕ່ຳສຸດ
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nເທຣດໄດ້ດ້ວຍຕົ້ນທຶນ margin ຕ່ຳສຸດ: {cheapest} (${margins[cheapest]:.2f})")

# ຜົນທີ່ໄດ້:
# Margin ທີ່ຕ້ອງໃຊ້ສຳລັບ 1.0 lot:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Margin ທີ່ຍັງໃຊ້ໄດ້: $5000.00
#
# ເທຣດໄດ້ດ້ວຍຕົ້ນທຶນ margin ຕ່ຳສຸດ: EURUSD ($1084.32)
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ບໍ່ຄຳນຶງເຖິງ position ທີ່ເປີດຢູ່ແລ້ວ**
```python
# ຂໍ້ຜິດພາດ: free margin ຄຳນຶງເຖິງ position ທີ່ເປີດຢູ່ແລ້ວ
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# ນີ້ແມ່ນພຶດຕິກຳທີ່ຖືກຕ້ອງ: free_margin ຖືກຫັກຕາມ position ທີ່ເປີດຢູ່ແລ້ວ
if margin_needed <= free_margin:
    # ສາມາດເປີດ position ໄດ້ຢ່າງປອດໄພ
```

**ຂໍ້ຜິດພາດ 2: ໃຊ້ຄ່າ margin ທີ່ຄຳນວນໄວ້ກ່ອນໜ້າ**
```python
# ຂໍ້ຜິດພາດ: ເມື່ອລາຄາປ່ຽນ margin ກໍປ່ຽນຕາມ
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# ຄ່າ margin ທີ່ຄຳນວນໄວ້ກາຍເປັນຄ່າເກົ່າແລ້ວ
if margin <= free_margin:  # Old margin value
    await sugar.buy_market("EURUSD", volume=1.0)
```

**ວິທີແກ້:** ຄຳນວນໃໝ່ທັນທີກ່ອນເທຣດ
```python
# ຄຳນວນ margin ໃໝ່ທັນທີກ່ອນເທຣດ
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # ດຳເນີນການທັນທີ
    await sugar.buy_market("EURUSD", volume=1.0)
```

**ຂໍ້ຜິດພາດ 3: ບໍ່ສົນໃຈພາຣາມິເຕີ order_type**
```python
# ໃນກໍລະນີສ່ວນໃຫຍ່ margin ຂອງ BUY ແລະ SELL ເທົ່າກັນ
# ແຕ່ symbol ບາງລາຍການອາດກຳນົດ margin ຕ່າງກັນຕາມທິດທາງຄຳສັ່ງ

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# ຖ້າບໍ່ລະບຸ ຈະໃຊ້ BUY ເປັນຄ່າເລີ່ມຕົ້ນ
```

**ວິທີແກ້:** ລະບຸປະເພດຄຳສັ່ງເມື່ອຈຳເປັນ
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# ສຳລັບ BUY
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# ສຳລັບ SELL
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## ເຄັດລັບ

**ເຄັດລັບ 1: helper ກວດ margin**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """ກວດວ່າ position ມີ margin ພຽງພໍຫຼືບໍ່."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Margin ບໍ່ພຽງພໍ: ຕ້ອງໃຊ້ ${margin_needed:.2f}, "
            f"have ${free_margin:.2f}, short ${shortage:.2f}"
        )

    return True

# ວິທີໃຊ້
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"ບໍ່ສາມາດເປີດໄດ້: {e}")
```

**ເຄັດລັບ 2: ຄຳນວນລະດັບ margin ຫຼັງເທຣດ**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """ສະແດງວ່າລະດັບ margin ຈະປ່ຽນແນວໃດຫຼັງເທຣດ."""
    # ສະຖານະປັດຈຸບັນ
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # ຄຳນວນ margin ເພີ່ມເຕີມທີ່ຕ້ອງໃຊ້
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # ຈຳລອງສະຖານະຫຼັງເທຣດ
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("ສະຖານະປັດຈຸບັນ:")
    print(f"  Margin: ${margin:.2f}")
    print(f"  Free margin: ${free_margin:.2f}")
    print(f"  ລະດັບ margin: {margin_level:.2f}%")

    print(f"\nຫຼັງຈາກເປີດ {volume} lots ຂອງ {symbol}:")
    print(f"  Margin: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  Free margin: ${new_free_margin:.2f}")
    print(f"  ລະດັບ margin: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nຄຳເຕືອນ: ລະດັບ margin ຈະຫຼຸດຕ່ຳກວ່າ 100%!")

# ວິທີໃຊ້
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**ເຄັດລັບ 3: ຄຳນວນ volume ທີ່ເໝາະສົມສຳລັບລະດັບ margin ເປົ້າໝາຍ**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """ຄຳນວນ volume ທີ່ຮັກສາລະດັບ margin ເປົ້າໝາຍໄວ້ໄດ້."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # ຄຳນວນ margin ເພີ່ມເຕີມສູງສຸດທີ່ອະນຸຍາດ
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"ຕ່ຳກວ່າລະດັບ margin ເປົ້າໝາຍຢູ່ແລ້ວ")
        return 0.0

    # ໃຊ້ binary search ເພື່ອຫາ volume
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # ປັດຄ່າຕາມຂັ້ນຂອງ symbol
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# ວິທີໃຊ້
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"Volume ທີ່ປອດໄພເພື່ອຮັກສາລະດັບ margin 200%: {volume} lots")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - ດຶງ margin ທີ່ຍັງໃຊ້ໄດ້
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - ດຶງລະດັບ margin ເປັນເປີເຊັນ
- [can_open_position](can_open_position.md) - ກວດວ່າສາມາດເປີດ position ໄດ້ຫຼືບໍ່
- [calculate_position_size](calculate_position_size.md) - ຄຳນວນຂະໜາດ position ຕາມຄວາມສ່ຽງ

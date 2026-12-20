# ດຶງຂໍ້ມູນ symbol (`get_symbol_info`)

> **Sugar method:** ຄືນຄ່າພາຣາມິເຕີການເທຣດທັງໝົດຂອງ symbol.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_symbol_info(symbol)`
* **ຄ່າທີ່ສົ່ງກັບ:** dataclass `SymbolInfo` ທີ່ມີຄ່າພາຣາມິເຕີການເທຣດ
* **ຊັ້ນ:** ລະດັບສູງ (MT5Sugar)

---

## ຮູບແບບເມທອດ

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ແມ່ນ | - | symbol ສຳລັບເທຣດ (ຕົວຢ່າງ: "EURUSD") |

---

## ຄ່າທີ່ສົ່ງກັບ

dataclass `SymbolInfo` ມີຟິວດັ່ງນີ້:

| ຟິວ | ປະເພດ | ຄຳອະທິບາຍ |
|-------|------|-------------|
| `name` | `str` | ຊື່ symbol |
| `bid` | `float` | ລາຄາ BID ປັດຈຸບັນ |
| `ask` | `float` | ລາຄາ ASK ປັດຈຸບັນ |
| `spread` | `int` | spread ປັດຈຸບັນເປັນ points |
| `digits` | `int` | ຈຳນວນຕຳແໜ່ງທົດສະນິຍົມຂອງລາຄາ |
| `point` | `float` | ການປ່ຽນແປງລາຄາຂັ້ນຕ່ຳ (EURUSD ເທົ່າກັບ 0.00001) |
| `volume_min` | `float` | volume ຂັ້ນຕ່ຳເປັນ lots |
| `volume_max` | `float` | volume ສູງສຸດເປັນ lots |
| `volume_step` | `float` | ຂັ້ນການປ່ຽນ volume (ເຊັ່ນ 0.01) |
| `contract_size` | `float` | ຂະໜາດສັນຍາ (100,000 ສຳລັບ forex ມາດຕະຖານ) |

**ອາດໂຍນ error:**

- `ValueError` ຖ້າບໍ່ພົບ symbol

---

## 🏛️ ສິ່ງສຳຄັນ

**ໜ້າທີ່:**

- ດຶງຄ່າພາຣາມິເຕີ symbol ທັງໝົດໃນການເອີ້ນຄັ້ງດຽວ
- ຄືນ object SymbolInfo ທີ່ຈັດຂໍ້ມູນເປັນໂຄງສ້າງ
- ມີປະສິດທິພາບກວ່າການເອີ້ນຫຼາຍຄັ້ງແຍກກັນ
- ລວມລາຄາປັດຈຸບັນ ແລະ ຂໍ້ຈຳກັດການເທຣດ

**ພຶດຕິກຳຫຼັກ:**

- ໂຍນ ValueError ຖ້າບໍ່ມີ symbol ນັ້ນ
- ຄືນລາຄາປັດຈຸບັນ (bid/ask)
- ລວມຂໍ້ຈຳກັດ volume ເພື່ອໃຊ້ກວດສອບ
- ຂະໜາດສັນຍາສຳລັບຄຳນວນ margin/pip

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.get_symbol_info()
    ↓ ເອີ້ນ
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ ເອີ້ນ
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts 10 key fields into SymbolInfo
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ເອີ້ນ Service.get_symbol_params_many() ໂດຍກຳນົດ filter ຕາມ symbol
2. Service ສົ່ງຕໍ່ request ໄປຫາ Account.symbol_params_many()
3. Account ສົ່ງ gRPC request ໄປຫາ terminal
4. Sugar ດຶງ 10 ຟິວສຳຄັນຈາກ SymbolParams
5. ຄືນ dataclass SymbolInfo

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- SymbolInfo dataclass: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `get_symbol_info()` ເມື່ອ:**

- ຕ້ອງການຄ່າພາຣາມິເຕີຫຼາຍຢ່າງຂອງ symbol
- ກວດສອບ volume ກ່ອນເທຣດ
- ຄຳນວນມູນຄ່າ pip
- ຈັດຮູບແບບລາຄາຕາມຈຳນວນ digits ທີ່ຖືກຕ້ອງ
- ກວດສອບຂໍ້ຈຳກັດການເທຣດ

**Don't use ເມື່ອ:**

- ຕ້ອງການພຽງລາຄາປັດຈຸບັນ (ໃຊ້ `get_bid()`/`get_ask()`)
- ຕ້ອງການພຽງຄ່າດຽວ (ໃຊ້ method ສະເພາະ)
- ຕ້ອງການລາຍຊື່ symbol ທັງໝົດ (ໃຊ້ `get_all_symbols()`)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ຂໍ້ມູນ symbol ພື້ນຖານ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ດຶງຂໍ້ມູນ EURUSD
    info = await sugar.get_symbol_info("EURUSD")

    print(f"ສັນຍາລັກ: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"ຈຳນວນຫຼັກທົດສະນິຍົມ: {info.digits}")
    print(f"ຄ່າ point: {info.point}")
    print(f"ຂອບເຂດ volume: {info.volume_min} - {info.volume_max}")
    print(f"ຂັ້ນ volume: {info.volume_step}")
    print(f"ຂະໜາດສັນຍາ: {info.contract_size}")

# ຜົນລັບ:
# symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# Digits: 5
# Point: 0.00001
# ຂອບເຂດ volume: 0.01 - 100.0
# ຂັ້ນ volume: 0.01
# ຂະໜາດສັນຍາ: 100000.0
```

### ຕົວຢ່າງ 2: ກວດສອບ volume

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # ດຶງຂໍ້ມູນ symbol
    info = await sugar.get_symbol_info(symbol)

    # ກວດສອບ volume
    if desired_volume < info.volume_min:
        print(f"volume ນ້ອຍເກີນໄປ (ຂັ້ນຕ່ຳ: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"volume ໃຫຍ່ເກີນໄປ (ສູງສຸດ: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # ປັດໃຫ້ກົງກັບຂັ້ນທີ່ໃກ້ທີ່ສຸດ
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"ປັບ volume ແລ້ວ: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # ຕອນນີ້ສາມາດເທຣດໄດ້ຢ່າງປອດໄພ
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### ຕົວຢ່າງ 3: ຄຳນວນມູນຄ່າ Pip

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # ຄຳນວນມູນຄ່າ pip ສຳລັບ 1 lot
    # ສຳລັບ forex: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"ມູນຄ່າ Pip ຂອງ {symbol} (1 lot):")
    print(f"  ຄ່າ point: {info.point}")
    print(f"  ຂະໜາດສັນຍາ: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # ສຳລັບ 0.1 lot
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: ${pip_value_mini:.2f} ຕໍ່ pip")

# ຜົນລັບ:
# ມູນຄ່າ Pip EURUSD (1 lot):
#   Point: 1e-05
#   ຂະໜາດສັນຍາ: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 ຕໍ່ pip
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ບໍ່ຈັດການ ValueError**
```python
# ERROR: symbol ນີ້ບໍ່ມີຢູ່
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**ວິທີແກ້:** ຄອບໃນ try-except ຫຼື ກວດກ່ອນ
```python
# ກວດກ່ອນວ່າ symbol ມີຢູ່ຫຼືບໍ່
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**ຂໍ້ຜິດພາດ 2: ໃຊ້ລາຄາເກົ່າ**
```python
# ລາຄາໃນ SymbolInfo ເປັນຄ່າ snapshot
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid ແລະ info.ask ເປັນຄ່າເກົ່າມາແລ້ວ 60 ວິນາທີ!
```

**ວິທີແກ້:** ດຶງຂໍ້ມູນໃໝ່ ຫຼື ໃຊ້ get_bid()/get_ask()
```python
# ຖ້າຕ້ອງການລາຄາປັດຈຸບັນ ໃຫ້ໃຊ້ method ສະເພາະ
current_bid = await sugar.get_bid("EURUSD")

# ຫຼື ດຶງຂໍ້ມູນ symbol ໃໝ່
info = await sugar.get_symbol_info("EURUSD")
```

**ຂໍ້ຜິດພາດ 3: ສັບສົນ point ກັບ pip**
```python
# Point ບໍ່ເທົ່າກັບ Pip
info = await sugar.get_symbol_info("EURUSD")

# Point = ການປ່ຽນແປງລາຄາຂັ້ນຕ່ຳ (0.00001)
# Pip = 10 points (0.0001)

# ຄຳນວນ pips ຈາກ points
spread_pips = info.spread / 10  # Convert points to pips
```

---

## ເຄັດລັບ

**ເຄັດລັບ 1: ຈັດຮູບແບບລາຄາໃຫ້ຖືກຕ້ອງ**
```python
info = await sugar.get_symbol_info("EURUSD")

# ໃຊ້ digits ເພື່ອຈັດຮູບແບບ
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Price: {formatted}")  # 1.08432 (5 decimals)
```

**ເຄັດລັບ 2: ກວດແລະປັບ volume**
```python
def adjust_volume(desired, info):
    """Adjust volume to symbol constraints."""
    # ຈຳກັດຄ່າໃຫ້ຢູ່ລະຫວ່າງ min ແລະ max
    volume = max(info.volume_min, min(desired, info.volume_max))

    # ປັດຄ່າຕາມຂັ້ນ
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**ເຄັດລັບ 3: ເກັບຂໍ້ມູນ symbol ໄວ້ໃນ cache**
```python
# ເກັບ symbol ທີ່ໃຊ້ເລື້ອຍໆໄວ້ໃນ cache
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Get symbol info with caching."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# ໃຊ້ຂໍ້ມູນຈາກ cache
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_all_symbols](get_all_symbols.md)  - ສະແດງລາຍຊື່ symbol ທີ່ໃຊ້ໄດ້ທັງໝົດ
- [is_symbol_available](is_symbol_available.md)  - ກວດວ່າມີ symbol ຫຼືບໍ່
- [get_symbol_digits](get_symbol_digits.md)  - ດຶງສະເພາະຈຳນວນຕຳແໜ່ງທົດສະນິຍົມ
- [get_min_stop_level](get_min_stop_level.md)  - ດຶງໄລຍະຫ່າງ SL/TP ຂັ້ນຕ່ຳ
# ດຶງຂະໜາດ lot ສູງສຸດ (`get_max_lot_size`)

 **Sugar method:** ຄືນຂະໜາດ position ສູງສຸດທີ່ອະນຸຍາດສຳລັບ symbol ນີ້.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_max_lot_size(symbol)`
* **ຄ່າທີ່ສົ່ງກັບ:** volume ສູງສຸດເປັນ lots (float)
* **ຊັ້ນ:** ລະດັບສູງ (MT5Sugar)

---

## ຮູບແບບເມທອດ

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ແມ່ນ | - | symbol ສຳລັບເທຣດ (ຕົວຢ່າງ: "EURUSD") |

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|------|-------------|
| `float` | volume ສູງສຸດເປັນ lots (ເຊັ່ນ 100.0 ສຳລັບຄູ່ forex ສ່ວນໃຫຍ່) |

---

## 🏛️ ສິ່ງສຳຄັນ

**ໜ້າທີ່:**

- ດຶງຂະໜາດ lot ສູງສຸດທີ່ broker ອະນຸຍາດ
- ເປັນຂໍ້ຈຳກັດສະເພາະຂອງ symbol
- ຈຳເປັນສຳລັບກວດ volume
- ເປັນສ່ວນໜຶ່ງຂອງພາຣາມິເຕີການເທຣດຂອງ symbol

**ພຶດຕິກຳຫຼັກ:**

- ຄືນຄ່າສູງສຸດທີ່ broker ກຳນົດ
- ຄູ່ forex ຫຼັກມັກມີຄ່າ 100.0 lots
- ຄ່ານີ້ອາດແຕກຕ່າງຕາມປະເພດ symbol
- ຖ້າເກີນຂີດຈຳກັດນີ້ ຄຳສັ່ງຈະຖືກປະຕິເສດ
- ຄ່າດຽວກັບ SymbolInfo.volume_max

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.get_max_lot_size()
    ↓ calls
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ calls
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ MT5 Terminal
    ↓ returns maximum volume
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ເອີ້ນ Service.get_symbol_double() ໂດຍລະບຸ property SYMBOL_VOLUME_MAX
2. Service ສົ່ງຕໍ່ໄປຫາ Account.symbol_info_double()
3. Account ສົ່ງ gRPC request ພ້ອມ property enum
4. Terminal ດຶງ volume ສູງສຸດຂອງ symbol
5. ຄືນຄ່າ float (ຈຳນວນ lots ສູງສຸດ)

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## ເມື່ອໃດຄວນໃຊ້

**ໃຊ້ `get_max_lot_size()` ເມື່ອ:**

- ກວດຂະໜາດ position ທີ່ໃຫຍ່
- ສ້າງຕົວກວດຂະໜາດ position
- ກວດຂີດຈຳກັດການເທຣດ
- ຈຳກັດ volume ທີ່ຄຳນວນໄດ້
- ສ້າງລະບົບຈັດການຄວາມສ່ຽງ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ມີ SymbolInfo ແລ້ວ (ໃຊ້ info.volume_max)
- ເທຣດ position ຂະໜາດນ້ອຍ (ໂອກາດເຖິງຂີດຈຳກັດມີໜ້ອຍ)
- ກຳນົດຄ່າສູງສຸດໄວ້ຄົງທີ່ ແລະ ຮູ້ຄ່ານັ້ນແລ້ວ
- ບໍ່ໄດ້ກວດສອບ volume

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ກວດຂະໜາດ lot ສູງສຸດ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("ຂະໜາດ lot ສູງສຸດ:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# ຜົນທີ່ໄດ້:
# ຂະໜາດ lot ສູງສຸດ:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### ຕົວຢ່າງ 2: ກວດ volume ກ່ອນເທຣດ

```python
async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 150.0  # Too large

    # ດຶງຄ່າສູງສຸດ
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"ຂໍ້ຜິດພາດ: {desired_volume} lots ເກີນຄ່າສູງສຸດ {max_volume}")
        print(f"ກຳລັງປັບລົງເປັນຄ່າສູງສຸດ: {max_volume}")
        desired_volume = max_volume

    # ຕອນນີ້ສາມາດເທຣດໄດ້ຢ່າງປອດໄພ
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"ສົ່ງຄຳສັ່ງແລ້ວ: {ticket} ({desired_volume} lots)")

# ຜົນທີ່ໄດ້:
# ຂໍ້ຜິດພາດ: 150.0 lots ເກີນຄ່າສູງສຸດ 100.0
# ກຳລັງປັບລົງເປັນຄ່າສູງສຸດ: 100.0
# ສົ່ງຄຳສັ່ງແລ້ວ: 123456789 (100.0 lots)
```

### ຕົວຢ່າງ 3: ຈຳກັດ volume ທີ່ຄຳນວນໄດ້

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # ຄຳນວນຂະໜາດ position based on risk
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # High risk
        sl_pips=10  # Tight SL
    )

    print(f"Volume ທີ່ຄຳນວນໄດ້: {calculated_volume} lots")

    # ດຶງຂີດຈຳກັດ
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # ຈຳກັດຄ່າໃຫ້ຢູ່ໃນຊ່ວງ
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"ຈຳກັດ volume ເປັນ: {final_volume} lots")

    # ເທຣດໂດຍໃຊ້ volume ທີ່ປອດໄພ
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"ສົ່ງຄຳສັ່ງແລ້ວ: {ticket}")

# ຜົນທີ່ໄດ້:
# Volume ທີ່ຄຳນວນໄດ້: 200.0 lots
# ຈຳກັດ volume ເປັນ: 100.0 lots
# ສົ່ງຄຳສັ່ງແລ້ວ: 123456789
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ຄິດວ່າທຸກ symbol ມີຄ່າສູງສຸດຄືກັນ**
```python
# ຂໍ້ຜິດພາດ: ຄ່າສູງສຸດແຕກຕ່າງຕາມ symbol
max_forex = 100.0  # Hardcoded for forex

# crypto ອາດມີຄ່າສູງສຸດຕ່າງອອກໄປ
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # May fail
```

**ວິທີແກ້:** ດຶງຄ່າປັດຈຸບັນຈາກລະບົບສະເໝີ
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**ຂໍ້ຜິດພາດ 2: ບໍ່ກວດຄ່າຂັ້ນຕ່ຳຄວບຄູ່ກັນ**
```python
# ກວດສະເພາະຄ່າສູງສຸດ
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# ແຕ່ຄ່າຂັ້ນຕ່ຳອາດເປັນ 0.01
await sugar.buy_market("EURUSD", volume=volume)  # Fails
```

**ວິທີແກ້:** ກວດທັງຄ່າຂັ້ນຕ່ຳ ແລະ ສູງສຸດ
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**ຂໍ້ຜິດພາດ 3: ເກີນຄ່າສູງສຸດເລັກນ້ອຍຍ້ອນການປັດເສດ**
```python
# ຜົນຄຳນວນອາດເກີນມາເລັກນ້ອຍຍ້ອນ floating point
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# ການປຽບທຽບແບບເຄັ່ງຄັດອາດບໍ່ຜ່ານ
if calculated > max_vol:
    # ປັດຄ່າລົງໂດຍບໍ່ຈຳເປັນ
```

**ວິທີແກ້:** ປັດຄ່າຕາມ volume step ກ່ອນ
```python
info = await sugar.get_symbol_info("EURUSD")

# ປັດຄ່າຕາມຂັ້ນ
volume = round(calculated / info.volume_step) * info.volume_step

# ຈາກນັ້ນຈຳກັດໃຫ້ຢູ່ໃນຊ່ວງ
volume = min(volume, info.volume_max)
```

---

## ເຄັດລັບ

**ເຄັດລັບ 1: helper ກວດ volume**
```python
async def validate_volume(sugar, symbol, volume):
    """Validate and adjust volume ເປັນ constraints."""
    info = await sugar.get_symbol_info(symbol)

    # ປັດຄ່າຕາມຂັ້ນ
    volume = round(volume / info.volume_step) * info.volume_step

    # ຈຳກັດຄ່າໃຫ້ຢູ່ໃນຊ່ວງ
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# ວິທີໃຊ້
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"ປັບຈາກ {desired} ເປັນ {safe_volume}")
```

**ເຄັດລັບ 2: ດຶງຂໍ້ຈຳກັດ volume ທັງໝົດ**
```python
async def get_volume_constraints(sugar, symbol):
    """ດຶງຂໍ້ຈຳກັດທັງໝົດທີ່ກ່ຽວກັບ volume."""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# ວິທີໃຊ້
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"ຊ່ວງ volume: {constraints['range']}")
print(f"ຂັ້ນ: {constraints['step']}")
print(f"ຈຳນວນຄ່າທີ່ໃຊ້ໄດ້: {constraints['step_count']}")

# ຜົນທີ່ໄດ້:
# ຊ່ວງ volume: 0.01 - 100.0
# ຂັ້ນ: 0.01
# ຈຳນວນຄ່າທີ່ເປັນໄປໄດ້: 9991
```

**ເຄັດລັບ 3: ຄຳນວນ volume ຢ່າງປອດໄພ**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """ຄຳນວນ volume ໃຫ້ສອດຄ່ອງກັບຂໍ້ຈຳກັດທັງໝົດ."""
    info = await sugar.get_symbol_info(symbol)

    # ປັດຄ່າຕາມຂັ້ນ
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # ຈຳກັດຄ່າໃຫ້ຢູ່ໃນຊ່ວງ
    if volume < info.volume_min:
        print(f"Volume {desired_volume} ຕ່ຳກວ່າຄ່າຂັ້ນຕ່ຳ {info.volume_min}, ກຳລັງໃຊ້ຄ່າຂັ້ນຕ່ຳ")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"Volume {desired_volume} ເກີນຄ່າສູງສຸດ {info.volume_max}, ກຳລັງໃຊ້ຄ່າສູງສຸດ")
        volume = info.volume_max

    # ກວດສອບຄັ້ງສຸດທ້າຍ
    if volume != desired_volume:
        print(f"Volume ຫຼັງປັບ: {desired_volume} → {volume}")

    return volume

# ວິທີໃຊ້
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# ຜົນທີ່ໄດ້: Volume 150.0 ເກີນຄ່າສູງສຸດ 100.0, ກຳລັງໃຊ້ຄ່າສູງສຸດ
# ຜົນທີ່ໄດ້: Volume ຫຼັງປັບ: 150.0 → 100.0
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - ດຶງຂໍ້ມູນ symbol ຄົບຖ້ວນ (ລວມ volume_max)
- [calculate_position_size](calculate_position_size.md) - ຄຳນວນຂະໜາດ position ຕາມຄວາມສ່ຽງ
- [can_open_position](can_open_position.md) - ກວດວ່າສາມາດເປີດ position ໄດ້ຫຼືບໍ່

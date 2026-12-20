# ກວດວ່າ symbol ພ້ອມໃຊ້ຫຼືບໍ່ (`is_symbol_available`)

> **Sugar method:** ກວດວ່າ symbol ສຳລັບເທຣດມີຢູ່ ແລະ ພ້ອມໃຊ້ຫຼືບໍ່.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.is_symbol_available(symbol)`
* **ຄ່າທີ່ສົ່ງກັບ:** ຄ່າ boolean ທີ່ບອກວ່າ symbol ມີຢູ່ຫຼືບໍ່
* **ຊັ້ນ:** ລະດັບສູງ (MT5Sugar)

---

## ຮູບແບບເມທອດ

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` -| | ແມ່ນ | - || - | symbol ສຳລັບເທຣດທີ່ຈະກວດ (ຕົວຢ່າງ: "EURUSD") |

---

## ຄ່າທີ່ສົ່ງກັບ

| ປະເພດ | ຄຳອະທິບາຍ |
|------|-------------|
| `bool` | `True` ຖ້າມີ symbol ແລະ ພ້ອມໃຊ້, ຖ້າບໍ່ແມ່ນແມ່ນ `False` |

---

## 🏛️ ສິ່ງສຳຄັນ

**ໜ້າທີ່:**

- ກວດວ່າ broker ມີ symbol ນີ້ຫຼືບໍ່
- ກວດວ່າ symbol ພ້ອມໃຊ້ໃນຂະນະນີ້ຫຼືບໍ່
- ກວດສອບຢ່າງໄວກ່ອນເທຣດ
- ຄືນຄ່າ boolean (True/False)

**ພຶດຕິກຳຫຼັກ:**

- ຄືນ False ຖ້າບໍ່ມີ symbol ນັ້ນ
- ຄືນ False ຖ້າ symbol ຖືກປິດໃຊ້ງານ
- ຊື່ symbol ແຍກຕົວພິມໃຫຍ່-ນ້ອຍ
- ສອບຖາມຄັ້ງດຽວໄດ້ໄວ (ບໍ່ແມ່ນ batch)
- ບໍ່ໄດ້ກວດວ່າ symbol ສາມາດເທຣດໄດ້ຫຼືບໍ່ (ກວດພຽງວ່າມີຢູ່)

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.is_symbol_available()
    ↓ ເອີ້ນ
MT5Service.symbol_exist(symbol)
    ↓ ເອີ້ນ
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ MT5 Terminal
    ↓ ສົ່ງຄ່າກັບ (exists: bool, _)
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ເອີ້ນ Service.symbol_exist() ໂດຍສົ່ງຊື່ symbol
2. Service ສົ່ງຄຳຮ້ອງຕໍ່ໄປຫາ Account.symbol_exist()
3. Account ສົ່ງ gRPC request ໄປຫາ terminal
4. Terminal ກວດວ່າມີ symbol ນັ້ນຫຼືບໍ່
5. ຄືນ tuple (exists: bool, unknown)
6. Sugar ດຶງຄ່າ exists ຈາກ tuple ແລະ ຄືນເປັນ boolean

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `is_symbol_available()` ເມື່ອ:**

- ກວດຄ່າທີ່ຜູ້ໃຊ້ປ້ອນກ່ອນເທຣດ
- ກວດວ່າມີ symbol ກ່ອນດຶງຂໍ້ມູນ
- ປ້ອງກັນ error ໃນ loop ການເທຣດ
- ກວດສອບ symbol ໃນ configuration
- ສ້າງແອັບສຳລັບເທຣດທີ່ປອດໄພ

**Don't use ເມື່ອ:**

- ຮູ້ຢູ່ແລ້ວວ່າມີ symbol (ຂ້າມການກວດໄດ້)
- ຖ້າຕ້ອງການຂໍ້ມູນ symbol ແບບຄົບຖ້ວນ (ໃຊ້ `get_symbol_info()`)
- ຕ້ອງການລາຍຊື່ symbol ທັງໝົດ (ໃຊ້ `get_all_symbols()`)
- symbol ກຳນົດໄວ້ຄົງທີ່ ແລະ ຮູ້ວ່າໃຊ້ໄດ້

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ກວດ symbol ກ່ອນເທຣດ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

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

    # ກວດວ່າມີ symbol ນີ້ຫຼືບໍ່
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} ພ້ອມໃຊ້")

        # ສາມາດເທຣດໄດ້ຢ່າງປອດໄພ
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"ສົ່ງຄຳສັ່ງແລ້ວ: {ticket}")
    else:
        print(f"broker ນີ້ບໍ່ມີ {symbol} ໃຫ້ໃຊ້")

# ຜົນລັບ:
# EURUSD ພ້ອມໃຊ້
# ສົ່ງຄຳສັ່ງແລ້ວ: 123456789
```

### ຕົວຢ່າງ 2: ກວດຄ່າທີ່ຜູ້ໃຊ້ປ້ອນ

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ຜູ້ໃຊ້ປ້ອນຊື່ symbol
    user_symbol = input("ປ້ອນຊື່ symbol: ").upper()

    # ກວດສອບ
    if not await sugar.is_symbol_available(user_symbol):
        print(f"ຂໍ້ຜິດພາດ: ບໍ່ມີ '{user_symbol}' ໃຫ້ໃຊ້")
        print("ກະລຸນາກວດຊື່ symbol ແລ້ວລອງອີກຄັ້ງ")
        return

    # ດຳເນີນຕໍ່ໂດຍໃຊ້ symbol ທີ່ຖືກຕ້ອງ
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# ຕົວຢ່າງການໂຕ້ຕອບ:
# ປ້ອນຊື່ symbol: FAKEUSD
# Error: ບໍ່ມີ 'FAKEUSD' ໃຫ້ໃຊ້
# ກະລຸນາກວດຊື່ symbol ແລ້ວລອງອີກຄັ້ງ
```

### ຕົວຢ່າງ 3: ກວດລາຍຊື່ symbol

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

    # watchlist ຂອງຜູ້ໃຊ້
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # ກວດສອບ all symbols
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"symbol ທີ່ໃຊ້ໄດ້ ({len(valid_symbols)}): {valid_symbols}")
    print(f"symbol ທີ່ໃຊ້ບໍ່ໄດ້ ({len(invalid_symbols)}): {invalid_symbols}")

# ຜົນລັບ:
# symbol ທີ່ໃຊ້ໄດ້ (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# symbol ທີ່ໃຊ້ບໍ່ໄດ້ (1): ['FAKEUSD']
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ຕົວພິມໃຫຍ່-ນ້ອຍມີຜົນຕໍ່ຊື່**
```python
# ERROR: ຕົວພິມໃຫຍ່-ນ້ອຍໃນຊື່ symbol ມີຜົນ
exists = await sugar.is_symbol_available("eurusd")
# ຈະຄືນ False ຖ້າ broker ໃຊ້ຊື່ "EURUSD"
```

**ວິທີແກ້:** ໃຊ້ຕົວພິມໃຫຍ່ສະເໝີ
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**ຂໍ້ຜິດພາດ 2: ຄິດວ່າມີ symbol ແລ້ວເທຣດໄດ້**
```python
# ມີ symbol ນີ້ ແຕ່ໃນຂະນະນີ້ອາດຍັງເທຣດບໍ່ໄດ້
if await sugar.is_symbol_available("EURUSD"):
    # ມີ symbol ນີ້ ແຕ່ອາດເທຣດບໍ່ໄດ້ເພາະ:
    # - ຕະຫຼາດປິດຢູ່
    # - ປິດການເທຣດ
    # - margin ບໍ່ພຽງພໍ
    await sugar.buy_market("EURUSD", volume=0.1)  # May still fail
```

**ວິທີແກ້:** ຈັດການ error ຈາກການເທຣດແຍກຕ່າງຫາກ
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"ເທຣດບໍ່ສຳເລັດ: {e}")
```

**ຂໍ້ຜິດພາດ 3: ກວດກ່ອນທຸກການດຳເນີນການ**
```python
# ການກວດຊ້ຳຊ້ອນ
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Already validates

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # Also validates
```

**ວິທີແກ້:** ກວດພຽງຄັ້ງດຽວ ແລ້ວດຳເນີນການຕໍ່
```python
# ກວດພຽງຄັ້ງດຽວ
if await sugar.is_symbol_available("EURUSD"):
    # ການເອີ້ນຄັ້ງຕໍ່ໄປຈະໃຊ້ງານໄດ້
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## ເຄັດລັບ

**ເຄັດລັບ 1: ກວດແລ້ວໃຊ້ symbol ສຳຮອງ**
```python
async def get_symbol_with_fallback(primary, fallback):
    """Try primary symbol, fall back if unavailable."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"ບໍ່ມີ {primary} ໃຫ້ໃຊ້, ຈຶ່ງປ່ຽນໄປໃຊ້ {fallback}")
        return fallback
    else:
        raise ValueError(f"ບໍ່ມີທັງ {primary} ແລະ {fallback} ໃຫ້ໃຊ້")

# ວິທີໃຊ້
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**ເຄັດລັບ 2: helper ກວດຫຼາຍ symbol ເປັນຊຸດ**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """Validate multiple symbols efficiently."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# ວິທີໃຊ້
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"ໃຊ້ໄດ້: {valid}")
print(f"ໃຊ້ບໍ່ໄດ້: {invalid}")
```

**ເຄັດລັບ 3: ຟັງຊັນດຶງ symbol ຢ່າງປອດໄພ**
```python
async def get_symbol_info_safe(symbol: str):
    """Get symbol info with existence check."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbol '{symbol}' not available")

    return await sugar.get_symbol_info(symbol)

# ວິທີໃຊ້
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"ໄດ້ຂໍ້ມູນແລ້ວ: {info.name}")
except ValueError as e:
    print(f"ຂໍ້ຜິດພາດ: {e}")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_symbol_info](get_symbol_info.md)  - ດຶງຂໍ້ມູນ symbol ຄົບຖ້ວນ
- [get_all_symbols](get_all_symbols.md)  - ສະແດງລາຍຊື່ symbol ທີ່ໃຊ້ໄດ້ທັງໝົດ
- [get_symbol_digits](get_symbol_digits.md) - ດຶງຈຳນວນຫຼັກທົດສະນິຍົມ

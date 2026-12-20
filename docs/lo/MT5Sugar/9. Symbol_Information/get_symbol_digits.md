# ດຶງຈຳນວນຫຼັກທົດສະນິຍົມຂອງ symbol (`get_symbol_digits`)

> **Sugar method:** ຄືນຈຳນວນຕຳແໜ່ງຫຼັງຈຸດທົດສະນິຍົມຂອງລາຄາ symbol.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_symbol_digits(symbol)`
* **ຄ່າທີ່ສົ່ງກັບ:** ຈຳນວນຕຳແໜ່ງຫຼັງຈຸດທົດສະນິຍົມ (integer)
* **ຊັ້ນ:** ລະດັບສູງ (MT5Sugar)

---

## ຮູບແບບເມທອດ

```python
async def get_symbol_digits(self, symbol: str) -> int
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
 Number of decimal places (e.g., 5 for EURUSD, 3 for USDJPY, 2 for XAUUSD) || `int` | ຈຳນວນຕຳແໜ່ງທົດສະນິຍົມ (ເຊັ່ນ EURUSD 5, USDJPY 3, XAUUSD 2) || ຈຳນວນຕຳແໜ່ງທົດສະນິຍົມ (ເຊັ່ນ EURUSD ໃຊ້ 5, USDJPY ໃຊ້ 3, XAUUSD ໃຊ້ 2) |

---

## 🏛️ ສິ່ງສຳຄັນ

**ໜ້າທີ່:**

- ດຶງຄວາມລະອຽດຈຸດທົດສະນິຍົມຂອງລາຄາ symbol
- ຈຳເປັນສຳລັບຈັດຮູບແບບລາຄາ
- ໃຊ້ໃນການຄຳນວນລາຄາ
- ເປັນຄ່າສະເພາະຂອງ broker

**ພຶດຕິກຳຫຼັກ:**

- ຄູ່ສະກຸນເງິນຫຼັກມັກສະແດງ 5 ຕຳແໜ່ງ (EURUSD: 1.08432)
- ຄູ່ທີ່ມີ JPY ມັກສະແດງ 3 ຕຳແໜ່ງ (USDJPY: 149.385)
- ໂລຫະມີຄ່າມັກສະແດງ 2 ຕຳແໜ່ງ (XAUUSD: 2043.50)
- ຈຳເປັນເພື່ອສະແດງລາຄາໃຫ້ຖືກຕ້ອງ
- ໃຊ້ໃນການຄຳນວນປັດເສດ

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.get_symbol_digits()
    ↓ ເອີ້ນ
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ ເອີ້ນ
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ MT5 Terminal
    ↓ ສົ່ງຄ່າກັບ digits value
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ເອີ້ນ Service.get_symbol_integer() ໂດຍລະບຸ property SYMBOL_DIGITS
2. Service ສົ່ງຄຳຮ້ອງຕໍ່ໄປຫາ Account.symbol_info_integer()
3. Account ສົ່ງ gRPC request ພ້ອມ property enum
4. Terminal ດຶງຄ່າ digits ຂອງ symbol
5. ຄືນຄ່າ integer (ຈຳນວນຕຳແໜ່ງຫຼັງຈຸດທົດສະນິຍົມ)

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `get_symbol_digits()` ເມື່ອ:**

- ຈັດຮູບແບບລາຄາກ່ອນສະແດງ
- ປັດລາຄາໃຫ້ມີຄວາມລະອຽດທີ່ຖືກຕ້ອງ
- ຄຳນວນຜົນຕ່າງຂອງລາຄາ
- ບັນທຶກຄ່າລາຄາໃນ log
- ສ້າງການກວດສອບລາຄາທີ່ປ້ອນເຂົ້າ

**Don't use ເມື່ອ:**

- ມີ SymbolInfo ແລ້ວ (ໃຊ້ info.digits)
- symbol ຖືກກຳນົດໄວ້ຄົງທີ່ ແລະ ຮູ້ digits ແລ້ວ
- ບໍ່ຈຳເປັນຕ້ອງຈັດຮູບແບບຢ່າງລະອຽດ
- ເຮັດວຽກກັບ volume (ບໍ່ແມ່ນລາຄາ)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ຈັດຮູບແບບລາຄາໃຫ້ຖືກຕ້ອງ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def format_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "USDJPY", "XAUUSD"]

    for symbol in symbols:
        # ດຶງຄ່າ digits
        digits = await sugar.get_symbol_digits(symbol)

        # ດຶງລາຄາປັດຈຸບັນ
        bid = await sugar.get_bid(symbol)

        # ຈັດຮູບແບບຕາມຄວາມລະອຽດທີ່ຖືກຕ້ອງ
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} ຫຼັກທົດສະນິຍົມ)")

# ຜົນລັບ:
# EURUSD: 1.08432 (5 digits)
# USDJPY: 149.385 (3 digits)
# XAUUSD: 2043.50 (2 digits)
```

### ຕົວຢ່າງ 2: ປັດລາຄາໃຫ້ໄດ້ຄວາມລະອຽດທີ່ຖືກຕ້ອງ

```python
async def round_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # ຜູ້ໃຊ້ຄຳນວນລາຄາເອງ
    calculated_price = 1.084567890123  # Too many decimals

    # ດຶງຄວາມລະອຽດທີ່ຖືກຕ້ອງ
    digits = await sugar.get_symbol_digits(symbol)

    # ປັດລາຄາໃຫ້ໄດ້ຄວາມລະອຽດທີ່ຖືກຕ້ອງ
    valid_price = round(calculated_price, digits)

    print(f"ຄ່າທີ່ຄຳນວນໄດ້: {calculated_price}")
    print(f"ຄ່າຫຼັງປັດເສດ ({digits} ຫຼັກທົດສະນິຍົມ): {valid_price:.{digits}f}")

    # ຕອນນີ້ສາມາດໃຊ້ໃນຄຳສັ່ງໄດ້ຢ່າງປອດໄພ
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# ຜົນລັບ:
# ລາຄາທີ່ຄຳນວນໄດ້: 1.084567890123
# ຫຼັງປັດ (5 digits): 1.08457
```

### ຕົວຢ່າງ 3: ຄຳນວນມູນຄ່າ Pip

```python
async def calculate_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # ດຶງລາຄາສອງຄ່າ
    price1 = 1.08432
    price2 = 1.08567

    # ດຶງຄ່າ digits to determine pip size
    digits = await sugar.get_symbol_digits(symbol)

    # ຄຳນວນຜົນຕ່າງ
    diff = abs(price2 - price1)

    # ປ່ຽນເປັນ pips ຕາມຄ່າ digits
    if digits == 5 or digits == 3:
        # 5-digit pricing: 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # 4-digit pricing: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} ຫຼັກທົດສະນິຍົມ):")
    print(f"ລາຄາ 1: {price1:.{digits}f}")
    print(f"ລາຄາ 2: {price2:.{digits}f}")
    print(f"ຜົນຕ່າງ: {pips:.1f} pips")

# ຜົນລັບ:
# EURUSD (5 digits):
# ລາຄາ 1: 1.08432
# ລາຄາ 2: 1.08567
# ຜົນຕ່າງ: 13.5 pips
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ກຳນົດ digits ໄວ້ຄົງທີ່**
```python
# ERROR: digits ອາດແຕກຕ່າງກັນຕາມ broker
price = 1.08432
formatted = f"{price:.5f}"  # Assumes 5 digits

# ໃຊ້ໄດ້ກັບ broker ບາງລາຍ ແຕ່ອາດໃຊ້ບໍ່ໄດ້ກັບລາຍອື່ນ
```

**ວິທີແກ້:** ດຶງຄ່າຈາກລະບົບທຸກຄັ້ງ
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**ຂໍ້ຜິດພາດ 2: ສັບສົນ digits ກັບ point**
```python
# ERROR: digits ບໍ່ເທົ່າກັບຄ່າ point
digits = await sugar.get_symbol_digits("EURUSD")  # Returns 5

# ຄ່ານີ້ບໍ່ແມ່ນ point (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```

**ວິທີແກ້:** ໃຊ້ SymbolInfo ເພື່ອອ່ານຄ່າ point
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**ຂໍ້ຜິດພາດ 3: ໃຊ້ຕົວຄັ່ນທົດສະນິຍົມຜິດ**
```python
# locale ຂອງລະບົບອາດໃຊ້ comma
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # Might print "1,08432" in some locales

# MT5 ຕ້ອງການ dot ບໍ່ແມ່ນ comma
```

**ວິທີແກ້:** ກຳນົດໃຫ້ໃຊ້ຈຸດເປັນຕົວຄັ່ນສະເໝີ
```python
# ໃຫ້ໃຊ້ dot ສຳລັບ MT5 ສະເໝີ
formatted = f"{price:.{digits}f}".replace(',', '.')

# ຫຼື ຈັດຮູບແບບໂດຍກຳນົດຄ່າຢ່າງຊັດເຈນ
formatted = "{:.{}f}".format(price, digits)
```

---

## ເຄັດລັບ

**ເຄັດລັບ 1: helper ຈັດຮູບແບບລາຄາ**
```python
async def format_price(sugar, symbol, price):
    """Format price with correct precision for symbol."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# ວິທີໃຊ້
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**ເຄັດລັບ 2: ກວດສອບລາຄາ**
```python
async def validate_price_precision(sugar, symbol, price):
    """Check if price has valid precision."""
    digits = await sugar.get_symbol_digits(symbol)

    # ປັດລາຄາໃຫ້ໄດ້ຄວາມລະອຽດທີ່ຖືກຕ້ອງ
    rounded = round(price, digits)

    # ກວດວ່າຄ່າປ່ຽນແປງຫຼືບໍ່
    if rounded != price:
        print(f"ຄຳເຕືອນ: ປັດລາຄາ {price} ເປັນ {rounded:.{digits}f} ແລ້ວ")
        return rounded

    return price

# ວິທີໃຊ້
price = 1.084567890  # Too many decimals
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**ເຄັດລັບ 3: ຕາຕະລາງລາຄາຫຼາຍ symbol**
```python
async def price_table(sugar, symbols):
    """Display formatted prices for multiple symbols."""
    print(f"{'ສັນຍາລັກ':<10} {'BID':<12} {'ASK':<12} {'Spread'}")
    print("-" * 50)

    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        ask = await sugar.get_ask(symbol)
        spread = ask - bid

        print(f"{symbol:<10} "
              f"{bid:<12.{digits}f} "
              f"{ask:<12.{digits}f} "
              f"{spread:.{digits}f}")

# ວິທີໃຊ້
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# ຜົນລັບ:
# Symbol     BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_symbol_info](get_symbol_info.md)  - ດຶງຂໍ້ມູນ symbol ຄົບຖ້ວນ (ລວມ digits)
- [get_bid](../3.%20Prices_Quotes/get_bid.md)  - ດຶງລາຄາ BID ປັດຈຸບັນ
- [get_ask](../3.%20Prices_Quotes/get_ask.md)  - ດຶງລາຄາ ASK ປັດຈຸບັນ

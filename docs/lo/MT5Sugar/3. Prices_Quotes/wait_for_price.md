# ລໍຖ້າລາຄາອັບເດດ (`wait_for_price`)

> **Sugar method:** ລໍຖ້າລາຄາອັບເດດທີ່ໃຊ້ໄດ້ ໂດຍກຳນົດ timeout ເອງໄດ້.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **ຄ່າທີ່ສົ່ງກັບ:** dataclass `PriceInfo` ເມື່ອໄດ້ຮັບລາຄາ
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | ບໍ່ | `None` | ຊື່ symbol (ຖ້າບໍ່ລະບຸ ຈະໃຊ້ຄ່າເລີ່ມຕົ້ນ) |
| `timeout` | `float` | ບໍ່ | `5.0` | ເວລາລໍຖ້າສູງສຸດເປັນວິນາທີ |

---

## ຄ່າທີ່ສົ່ງກັບ

| field | ປະເພດ | ຄຳອະທິບາຍ |
|-------|------|-------------|
| `symbol` | `str` | ຊື່ symbol |
| `bid` | `float` | ລາຄາ BID ປັດຈຸບັນ (ລາຄາຂາຍ) |
| `ask` | `float` | ລາຄາ ASK ປັດຈຸບັນ (ລາຄາຊື້) |
| `spread` | `float` | Spread ປັດຈຸບັນ (ask - bid) |
| `time` | `datetime` | ເວລາຂອງລາຄາ |

---

## 🏛️ ສິ່ງສຳຄັນ

**ມັນເຮັດຫຍັງ:**

- ພະຍາຍາມດຶງລາຄາພາຍໃນໄລຍະ timeout
- ໃຊ້ asyncio.timeout ເພື່ອຈຳກັດເວລາເຮັດວຽກ
- ເກີດ TimeoutError ຖ້າບໍ່ໄດ້ຮັບລາຄາພາຍໃນເວລາທີ່ກຳນົດ
- ສົ່ງ PriceInfo ກັບເມື່ອສຳເລັດ

**ພຶດຕິກຳຫຼັກ:**

- ເກີດ `ValueError` ຖ້າບໍ່ລະບຸ symbol ແລະບໍ່ໄດ້ຕັ້ງຄ່າເລີ່ມຕົ້ນ
- ເກີດ `TimeoutError` ຖ້າ timeout ໝົດກ່ອນໄດ້ຮັບລາຄາ
- timeout ເລີ່ມຕົ້ນແມ່ນ 5 ວິນາທີ
- ພາຍໃນເອີ້ນ `get_price_info()`

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
MT5Sugar.wait_for_price()
    ↓ wraps with timeout
MT5Sugar.get_price_info()
    ↓ calls
MT5Service.get_symbol_tick()
    ↓ calls
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**ລຳດັບການເອີ້ນ:**

1. Sugar ຄອບ get_price_info() ໄວ້ໃນ context asyncio.timeout
2. ຖ້າໄດ້ຮັບລາຄາກ່ອນ timeout ໝົດ ຈະສົ່ງ PriceInfo ກັບ
3. ຖ້າ timeout ໝົດ ຈະເກີດ TimeoutError ພ້ອມຂໍ້ຄວາມອະທິບາຍ
4. ກົນໄກ timeout ປ້ອງກັນບໍ່ໃຫ້ໂປຣແກຣມຄ້າງບໍ່ມີກຳນົດ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- ຈຸດທີ່ເອີ້ນ get_price_info ພາຍໃນ: `src/pymt5/mt5_sugar.py:530`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `wait_for_price()` ເມື່ອ:**

- ເລີ່ມໂປຣແກຣມ ແລະຕ້ອງການຢືນຢັນວ່າເຊື່ອມຕໍ່ຕະຫຼາດໄດ້ແລ້ວ
- ກວດວ່າ symbol ມີລາຄາຕະຫຼາດສົດ
- ຕ້ອງການດຶງລາຄາໂດຍມີຂີດຈຳກັດເວລາຊັດເຈນ
- ສ້າງຂັ້ນຕອນເລີ່ມລະບົບທີ່ເຊື່ອຖືໄດ້

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຮູ້ຢູ່ແລ້ວວ່າຕະຫຼາດເປີດ (ໃຫ້ໃຊ້ `get_price_info()`)
- ຕ້ອງການອັບເດດ streaming (ໃຫ້ໃຊ້ position profit streaming)
- ບໍ່ຈຳເປັນຕ້ອງຈຳກັດເວລາ (ໃຫ້ໃຊ້ `get_price_info()`)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ເລີ່ມການເຊື່ອມຕໍ່ຢ່າງປອດໄພ

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # ລໍຖ້າລາຄາທີ່ໃຊ້ໄດ້ສູງສຸດ 10 ວິນາທີ
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"ກວດສອບການເຊື່ອມຕໍ່ຜ່ານແລ້ວ! BID: {price.bid}")

    except TimeoutError as e:
        print(f"ດຶງລາຄາບໍ່ສຳເລັດ: {e}")
        await sugar.disconnect()
        return

    # ດຳເນີນ logic ການເທຣດຕໍ່
    await sugar.disconnect()
```

### ຕົວຢ່າງ 2: ກວດສອບຫຼາຍ symbol

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: ໃຊ້ໄດ້ (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: ບໍ່ມີລາຄາສະເໜີ")

    await sugar.disconnect()
```

### ຕົວຢ່າງ 3: ລອງຄືນໂດຍເພີ່ມເວລາລໍແບບທະວີຄູນ

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"ສຳເລັດໃນຄັ້ງທີ {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"ຄັ້ງທີ {attempt + 1} ລົ້ມເຫຼວ, ກຳລັງລອງຄືນ...")
            timeout *= 2  # ເພີ່ມເວລາລໍແບບທະວີຄູນ

            if attempt == max_attempts - 1:
                print("ການພະຍາຍາມທັງໝົດລົ້ມເຫຼວ")

    await sugar.disconnect()
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ຕັ້ງ timeout ສັ້ນເກີນໄປ**
```python
# ERROR: timeout ສັ້ນເກີນໄປສຳລັບການເຊື່ອມຕໍ່ທີ່ຊ້າ
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # ອາດລົ້ມເຫຼວເຖິງແມ່ນການເຊື່ອມຕໍ່ຈະໃຊ້ໄດ້ກໍຕາມ
    pass
```

**ວິທີແກ້:** ຕັ້ງ timeout ໃຫ້ເໝາະສົມ (5-10 ວິນາທີ)
```python
# ເຜື່ອເວລາໃຫ້ເຄືອຂ່າຍແລະ terminal ພຽງພໍ
price = await sugar.wait_for_price(timeout=10.0)
```

**ຂໍ້ຜິດພາດ 2: ເອີ້ນໃຊ້ຕອນຕະຫຼາດປິດ**
```python
# ຕະຫຼາດປິດຢູ່ ຈຶ່ງຈະໝົດເວລາລໍທຸກຄັ້ງ
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # ເປັນສິ່ງທີ່ຄາດໄວ້ໄດ້ໃນວັນສຸດສັບດາ ຫຼືວັນພັກ
    pass
```

**ວິທີແກ້:** ກວດເວລາເປີດຕະຫຼາດກ່ອນ ຫຼືຈັດການ timeout ໃຫ້ເໝາະສົມ
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("ຕະຫຼາດອາດປິດຢູ່ ຫຼື symbol ນີ້ບໍ່ພ້ອມໃຊ້")
```

**ຂໍ້ຜິດພາດ 3: ບໍ່ຈັດການ TimeoutError**
```python
# ERROR: exception ທີ່ບໍ່ໄດ້ຈັດການຈະເຮັດໃຫ້ໂປຣແກຣມຢຸດ
price = await sugar.wait_for_price(timeout=3.0)  # ອາດເກີດ exception!
```

**ວິທີແກ້:** ຄອບດ້ວຍ try-except ສະເໝີ
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # ຈັດການ timeout ຢ່າງເໝາະສົມ
    logger.error(f"ລາຄາໝົດເວລາລໍ: {e}")
```

---

## ເຄັດລັບ

**ເຄັດລັບ 1: ກວດການເຊື່ອມຕໍ່ຫຼັງຈາກເຊື່ອມຕໍ່ແລ້ວ**
```python
await sugar.quick_connect("YourBroker-Demo")

# ຢືນຢັນວ່າການເຊື່ອມຕໍ່ໃຊ້ງານໄດ້ຄົບຖ້ວນ
try:
    await sugar.wait_for_price(timeout=10.0)
    print("ການເຊື່ອມຕໍ່ພ້ອມແລ້ວ")
except TimeoutError:
    print("ເຊື່ອມຕໍ່ແລ້ວ ແຕ່ບໍ່ມີຂໍ້ມູນຕະຫຼາດ")
```

**ເຄັດລັບ 2: ໃຊ້ກວດຊ່ວງເວລາຕະຫຼາດເປີດ**
```python
# ກວດຄວາມພ້ອມຂອງຕະຫຼາດຢ່າງໄວ
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"ຕະຫຼາດ{'ເປີດ' if market_open else 'ປິດ'}")
```

**ເຄັດລັບ 3: ໃຊ້ຄູ່ກັບການເລືອກ symbol**
```python
# ຢືນຢັນວ່າເລືອກ symbol ແລ້ວ ແລະມີລາຄາສະເໜີ
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# ລໍຖ້າລາຄາເພື່ອຢືນຢັນວ່າເລືອກ symbol ສຳເລັດ
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"ເລືອກ {symbol} ແລ້ວ ແລະກຳລັງໄດ້ຮັບລາຄາສະເໜີ")
except TimeoutError:
    print(f"ເລືອກ {symbol} ບໍ່ສຳເລັດ ຫຼືບໍ່ມີລາຄາສະເໜີ")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_price_info](get_price_info.md) — ດຶງລາຄາໂດຍບໍ່ກຳນົດ timeout
- [get_bid](get_bid.md) — ດຶງສະເພາະລາຄາ BID
- [get_ask](get_ask.md) — ດຶງສະເພາະລາຄາ ASK
- [get_spread](get_spread.md) — ດຶງສະເພາະ Spread

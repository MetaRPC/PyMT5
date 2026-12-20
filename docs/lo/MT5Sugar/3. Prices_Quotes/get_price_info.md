# ດຶງຂໍ້ມູນລາຄາຄົບຖ້ວນ (`get_price_info`)

> **Sugar method:** ດຶງຂໍ້ມູນລາຄາຄົບຖ້ວນ (BID, ASK, Spread ແລະ timestamp) ດ້ວຍການເອີ້ນຄັ້ງດຽວ.

**ຂໍ້ມູນ API:**

* **ເມທອດ:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **ຄ່າທີ່ສົ່ງກັບ:** dataclass `PriceInfo` ທີ່ມີ bid, ask, spread, time ແລະ symbol
* **ຊັ້ນ:** HIGH (MT5Sugar)

---

## ຮູບແບບ method

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຈຳເປັນ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | ບໍ່ | `None` | ຊື່ symbol (ຖ້າບໍ່ລະບຸ ຈະໃຊ້ຄ່າເລີ່ມຕົ້ນ) |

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

- ດຶງຂໍ້ມູນ tick ຄົບຖ້ວນຈາກ MT5 terminal
- ຄຳນວນ Spread ໃຫ້ອັດຕະໂນມັດ
- ສົ່ງ dataclass PriceInfo ທີ່ຈັດໂຄງສ້າງແລ້ວກັບມາ
- ໃຊ້ symbol ເລີ່ມຕົ້ນ ຖ້າບໍ່ລະບຸ symbol

**ພຶດຕິກຳຫຼັກ:**

- ເກີດ `ValueError` ຖ້າບໍ່ລະບຸ symbol ແລະບໍ່ໄດ້ຕັ້ງຄ່າເລີ່ມຕົ້ນ
- ສົ່ງຂໍ້ມູນຕະຫຼາດແບບ real-time ກັບມາ
- ຄຳນວນ Spread ເອງ (ບໍ່ໄດ້ໃຊ້ຄ່າ spread field ຈາກ terminal)

---

## ⚡ ການເຮັດວຽກພາຍໃນ

```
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

1. Sugar ກວດສອບ symbol (ໃຊ້ຄ່າເລີ່ມຕົ້ນ ຫຼືເກີດ error)
2. Service ດຶງ tick ຜ່ານ Account layer
3. Account ສົ່ງ gRPC request ໄປຫາ terminal
4. Sugar ຈັດຜົນລັບໃສ່ dataclass PriceInfo ພ້ອມຄ່າ Spread ທີ່ຄຳນວນແລ້ວ

**ໄຟລ໌ທີ່ກ່ຽວຂ້ອງ:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## ຄວນໃຊ້ເມື່ອໃດ

**ໃຊ້ `get_price_info()` ເມື່ອ:**

- ຕ້ອງການ snapshot ລາຄາຄົບຖ້ວນພ້ອມ timestamp
- ກຳລັງສ້າງລະບົບຕິດຕາມລາຄາ
- ຕ້ອງການບັນທຶກຂໍ້ມູນລາຄາພ້ອມເວລາທີ່ແນ່ນອນ
- ຕ້ອງການຂໍ້ມູນທີ່ຈັດໂຄງສ້າງແລ້ວ ແທນການເອີ້ນແຍກກັນ

**ບໍ່ຄວນໃຊ້ເມື່ອ:**

- ຕ້ອງການພຽງ BID ຫຼື ASK (ໃຫ້ໃຊ້ `get_bid()` ຫຼື `get_ask()`)
- ຕ້ອງການພຽງ Spread (ໃຫ້ໃຊ້ `get_spread()`)
- ຕ້ອງການອັບເດດ streaming (ໃຫ້ໃຊ້ position profit streaming)

---

## 🔗 ຕົວຢ່າງ

### ຕົວຢ່າງ 1: ຂໍ້ມູນລາຄາພື້ນຖານ

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ດຶງຂໍ້ມູນລາຄາຄົບຖ້ວນ
    price = await sugar.get_price_info()

    print(f"ສັນຍາລັກ: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"ເວລາ: {price.time}")

    await sugar.disconnect()

# ຜົນທີ່ສະແດງ:
# symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# ເວລາ: 2026-02-03 14:23:15
```

### ຕົວຢ່າງ 2: ລາຄາຂອງ symbol ທີ່ລະບຸ

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # ດຶງລາຄາຂອງຫຼາຍ symbol
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD Spread: {eurusd.spread:.5f}")
    print(f"GBPUSD Spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### ຕົວຢ່າງ 3: ລະບົບບັນທຶກລາຄາ

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ບັນທຶກລາຄາທຸກ 5 ວິນາທີ
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## ຂໍ້ຜິດພາດທີ່ພົບເລື້ອຍ

**ຂໍ້ຜິດພາດ 1: ບໍ່ໄດ້ຕັ້ງ symbol ເລີ່ມຕົ້ນ**
```python
# ERROR: ບໍ່ໄດ້ລະບຸ symbol
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Raises ValueError
```

**ວິທີແກ້:** ລະບຸ symbol ຫຼືຕັ້ງຄ່າເລີ່ມຕົ້ນສະເໝີ
```python
# ວິທີ 1: ຕັ້ງຄ່າເລີ່ມຕົ້ນ
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# ວິທີ 2: ສົ່ງຄ່າໂດຍກົງ
price = await sugar.get_price_info("EURUSD")
```

**ຂໍ້ຜິດພາດ 2: ໃຊ້ຂໍ້ມູນລາຄາເກົ່າ
```python
# price ເປັນ snapshot, ບໍ່ໄດ້ອັບເດດຕໍ່ເນື່ອງ
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # ສະແດງລາຄາຈາກ 60 ວິນາທີກ່ອນ
```

**ວິທີແກ້:** ດຶງຂໍ້ມູນໃໝ່ກ່ອນນຳໄປໃຊ້ສະເໝີ
```python
# ດຶງ snapshot ໃໝ່ເມື່ອຕ້ອງການ
price = await sugar.get_price_info()
print(price.bid)  # ລາຄາປັດຈຸບັນ
```

---

## ເຄັດລັບ

**ເຄັດລັບ 1: ຈັດຂໍ້ມູນໄວ້ດີ ຈຶ່ງເຂົ້າເຖິງງ່າຍ**

```python
price = await sugar.get_price_info()

# ເຂົ້າເຖິງທຸກ field ໄດ້ສະດວກ
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**ເຄັດລັບ 2: ໃຊ້ກວດສອບລາຄາ**

```python
price = await sugar.get_price_info()

# ກວດວ່າ Spread ກວ້າງເກີນໄປຫຼືບໍ່
if price.spread > 0.0005:  # 5 pips for EURUSD
    print(f"ຄຳເຕືອນ: ພົບ Spread ກວ້າງ ({price.spread})")
```

**ເຄັດລັບ 3: ໃຊ້ຄູ່ກັບຂໍ້ມູນ symbol**

```python
# ດຶງລາຄາແລະຄຳນວນເປັນສະກຸນເງິນບັນຊີ
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# ໃຊ້ຄ່າ digits ຂອງ symbol ເພື່ອຈັດຮູບແບບລາຄາໃຫ້ຖືກຕ້ອງ
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

- [get_bid](get_bid.md) — ດຶງສະເພາະລາຄາ BID
- [get_ask](get_ask.md) — ດຶງສະເພາະລາຄາ ASK
- [get_spread](get_spread.md) — ດຶງສະເພາະ Spread
- [wait_for_price](wait_for_price.md) — ລໍຖ້າລາຄາອັບເດດໂດຍກຳນົດ timeout

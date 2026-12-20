# ຄຳສັບ PyMT5

> ຄຳສັບ ແລະ ແນວຄິດສະເພາະຂອງໂປຣເຈັກ. ລວມຄຳສັບດ້ານໂຄງສ້າງ PyMT5, ສ່ວນປະກອບ ແລະ ການຊື້ຂາຍແບບອັດຕະໂນມັດທີ່ໃຊ້ໃນ codebase.

---

## 🏗️ ຄຳສັບດ້ານໂຄງສ້າງ

### ໂຄງສ້າງສາມຊັ້ນ

ໂຄງສ້າງຫຼັກຂອງ PyMT5 ມີສາມລະດັບ:

- **Tier 1 (MT5Account):** ສື່ສານກັບ MT5 terminal ຜ່ານ low-level gRPC
- **Tier 2 (MT5Service):** Wrapper methods ທີ່ໃຊ້ dataclasses ແລະ Python types
- **Tier 3 (MT5Sugar):** Methods ລະດັບສູງທີ່ກຽມຮູບແບບໃຊ້ງານໄວ້ແລ້ວ

---

### MT5Account

**🔹 ຊັ້ນ 1 - Low-Level API**

ຊັ້ນພື້ນຖານທີ່ເຂົ້າເຖິງ MT5 terminal ໂດຍກົງຜ່ານ gRPC.

**ຄຸນລັກສະນະຫຼັກ:**

- ເອີ້ນ gRPC ໄປຫາ MT5 terminal ໂດຍກົງ
- ຮອງຮັບການເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ
- ໃຊ້ protobuf Request/Response objects
- ຄວບຄຸມໄດ້ເຕັມທີ່ ແຕ່ຊັບຊ້ອນທີ່ສຸດ
- **43 async methods**, ຄອບຄຸມການດຳເນີນງານ MT5 ທັງໝົດ
- ສົ່ງຄືນ protobuf Data objects
- ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດດ້ວຍ exponential backoff
- ຈັດການ session ແລະ ຕິດຕາມດ້ວຍ UUID

**ເວລາໃຊ້:** ສຳລັບຜູ້ໃຊ້ຂັ້ນສູງທີ່ຕ້ອງການຄວບຄຸມລະອຽດ, ເຊື່ອມລະບົບເອງ ຫຼື ສ້າງ wrappers ເອງ.

**ທີ່ຕັ້ງ:** `package/MetaRpcMT5/mt5_account.py` (~1900 lines) — class ທີ່ `MetaRpcMT5` export

**ເອກະສານ:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 ຊັ້ນ 2 - Wrappers API**

ຊັ້ນກາງທີ່ໃຫ້ method signatures ແບບງ່າຍ ໂດຍບໍ່ຕ້ອງຈັດການ proto ທີ່ຊັບຊ້ອນ.

**ຄຸນລັກສະນະຫຼັກ:**

- ສົ່ງຄືນ Python types ໂດຍກົງ (float, int, str, datetime)
- ແກະ protobuf .data wrappers ອັດຕະໂນມັດ
- ປ່ຽນ Timestamp ເປັນ datetime objects
- ປ່ຽນ type ຈາກ proto ເປັນ Python primitives/dataclasses
- ຊື່ methods ທີ່ງ່າຍຂຶ້ນ
- ບໍ່ປັບຄ່າອັດຕະໂນມັດ ທ່ານຄວບຄຸມ precision ເອງ
- **37 methods** ສຳລັບວຽກທົ່ວໄປ
- ໜ້າທີ່ຫຼັກແມ່ນເປັນ middleware ໃຫ້ MT5Sugar

**ລະດັບປະໂຫຍດ:**

- ✅ **11 HIGH/VERY HIGH value methods** - ລວມ RPC calls ຫຼາຍລາຍການ, ແກະ protobuf ທີ່ຊັບຊ້ອນ ແລະ ປ່ຽນ datetime

- ⚪ **25 NONE/LOW value methods** - ສົ່ງຕໍ່ໂດຍກົງ ຫຼື ດຶງພຽງ field ດຽວ

**ເວລາໃຊ້:** ສ້າງ strategies ທີ່ຕ້ອງການຄວບຄຸມຫຼາຍກວ່າ Sugar ແຕ່ງ່າຍກວ່າ MT5Account.

**ທີ່ຕັ້ງ:** `src/pymt5/mt5_service.py` (1200+ lines)

**ເອກະສານ:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 ຊັ້ນ 3 - Convenience API**

API ລະດັບສູງສຳລັບວຽກຊື້ຂາຍທົ່ວໄປ.

**ຄຸນລັກສະນະຫຼັກ:**

- Properties ສຳລັບເຂົ້າເຖິງທັນທີ (`await sugar.balance`)
- ຮອງຮັບ context manager (`async with MT5Sugar(service) as sugar`)
- ໃຊ້ enums ແທນຕົວເລກທີ່ບໍ່ມີຊື່ (`Period.TODAY`, `OrderType.BUY`)
- Methods ທີ່ໃຊ້ຮ່ວມກັນພ້ອມຄ່າເລີ່ມຕົ້ນ
- ດຳເນີນວຽກໄດ້ໃນບັນທັດດຽວ
- ມີ type hints ທົ່ວທັງ API
- API ແບບງ່າຍທີ່ສຸດ ແລະ ຈັດການກໍລະນີພິເສດໃຫ້
- **ຈຸດເລີ່ມຕົ້ນທີ່ເໝາະສົມ** ສຳລັບ 95% ຂອງການໃຊ້ງານ
- **62 methods + 7 properties = 69 total**

**ຄຸນສົມບັດຫຼັກ:**

- `buy_market(symbol, volume)` - ເປີດ position ດ້ວຍບັນທັດດຽວ
- `calculate_position_size(symbol, risk_percent, sl_pips)` - ຄຳນວນ volume ຕາມ risk ອັດຕະໂນມັດ
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` - ເປີດດ້ວຍ SL/TP ເປັນ pips
- `get_balance()`, `get_equity()` - async methods ສຳລັບຂໍ້ມູນບັນຊີ
- `close_all_positions()` - ປິດທັງໝົດໃນກໍລະນີສຸກເສີນ

**ເວລາໃຊ້:** ພັດທະນາໄວ, ສ້າງ prototype, strategies ແບບງ່າຍ ແລະ scripts ສັ້ນໆ.

**ທີ່ຕັ້ງ:** `src/pymt5/mt5_sugar.py` (2100+ lines)

**ເອກະສານ:** [MT5Sugar Overview](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 ແນວຄິດສະເພາະຂອງ Python

### ຮູບແບບ Async/Await
ຮູບແບບການຂຽນໂປຣແກຣມ asynchronous ທີ່ມີໃນ Python.

**Methods ໃນ PyMT5 ໃຊ້ async:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # ສ້າງ ແລະ ເຊື່ອມຕໍ່
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # ຕ້ອງໃຊ້ 'await' ກັບ async operations ທັງໝົດ
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# ເອີ້ນ async function
asyncio.run(main())
```

**ເປັນຫຍັງຈຶ່ງໃຊ້ async?**

- I/O ແບບ non-blocking ສຳລັບ gRPC calls
- ປະສິດທິພາບດີຂຶ້ນເມື່ອມີຫຼາຍວຽກ
- ຈັດການ streaming data ໄດ້ດີ
- ຮູບແບບມາດຕະຖານຂອງ Python ສຳລັບວຽກ network

**ເອກະສານ:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclasses
ຕົວເກັບຂໍ້ມູນແບບມີໂຄງສ້າງໃນ Python.

**MT5Service ໃຊ້ dataclasses ເພື່ອຈັດໂຄງສ້າງຂໍ້ມູນ:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # ເລກ login ຂອງ account
    balance: float                                  # ຍອດ balance ຂອງ account
    equity: float                                   # Equity (balance + floating P&L)
    user_name: str                                  # ຊື່ລູກຄ້າ
    leverage: int                                   # Leverage ຂອງ account (ເຊັ່ນ 100)
    trade_mode: Any                                 # Trade mode (demo/real/contest)
    company_name: str                               # ຊື່ບໍລິສັດ broker
    currency: str                                   # ສະກຸນເງິນຝາກ
    server_time: Optional[datetime]                 # ເວລາ server
    utc_timezone_shift_minutes: int                 # ສ່ວນຕ່າງເວລາຈາກ UTC
    credit: float                                   # ວົງເງິນ credit
    margin: float                                   # Margin ທີ່ໃຊ້ໄປ
    free_margin: float                              # Margin ທີ່ຍັງເຫຼືອ
    margin_level: float                             # ລະດັບ Margin %
    profit: float                                   # Floating P&L

# ວິທີໃຊ້
summary = await service.get_account_summary()
print(f"ຍອດ balance: {summary.balance}")  # ເຂົ້າເຖິງ attribute ໄດ້ໂດຍກົງ
print(f"ເວລາ: {summary.server_time}")  # ເປັນ datetime object ຢູ່ແລ້ວ
```

**ຂໍ້ດີ:**

- Type hints ຊ່ວຍໃຫ້ IDE autocomplete
- ເຂົ້າຫາ attributes ໂດຍກົງ ໂດຍບໍ່ໃຊ້ dict keys
- ມີ __repr__ ແລະ __eq__ ອັດຕະໂນມັດ
- ປ່ຽນຄ່າບໍ່ໄດ້ເມື່ອໃຊ້ frozen=True

---

### Async Generators (ຕົວສ້າງຂໍ້ມູນແບບ async)
ວິທີຮັບຂໍ້ມູນແບບ stream ໃນ Python ໂດຍໃຊ້ asynchronous.

**Streaming methods ສົ່ງຄືນ async generators:**
```python
# Streaming ສົ່ງ async generator ກັບມາ
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"ເວລາ: {tick.time}")

    # ຢຸດດ້ວຍ break ໄດ້ທຸກເວລາ
    if some_condition:
        break

# ລ້າງ resources ອັດຕະໂນມັດເມື່ອອອກຈາກ loop
```

**ຂໍ້ສຳຄັນ:**

- ໃຊ້ `async for` ເພື່ອອ່ານຂໍ້ມູນ
- Generator ຢຸດອັດຕະໂນມັດເມື່ອໃຊ້ break
- ບໍ່ຕ້ອງ cleanup ເອງ
- ໃຊ້ `async with` ເພື່ອຈຳກັດຂອບເຂດ streaming ໄດ້

**ຕົວຢ່າງທີ່ມີ timeout:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("ໝົດເວລາປະມວນຜົນ")
```

---

### ➕ Properties
Attributes ທີ່ Python ຄຳນວນໃຫ້ ແຕ່ເອີ້ນໃຊ້ຄືກັບ fields ທົ່ວໄປ.

**MT5Sugar ໃຊ້ properties ເພື່ອເຂົ້າເຖິງຄ່າໄດ້ທັນທີ:**

```python
# Properties ບໍ່ຕ້ອງໃສ່ວົງເລັບ!
balance = await sugar.balance       # ບໍ່ໃຊ້ sugar.get_balance()
equity = await sugar.equity         # ບໍ່ໃຊ້ sugar.get_equity()
margin = await sugar.margin         # ບໍ່ໃຊ້ sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# ທັງໝົດເປັນ async properties
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**ຂໍ້ດີ:**

- Syntax ທີ່ອ່ານງ່າຍຂຶ້ນ
- ໃຊ້ຄືກັບການເຂົ້າຫາ attribute
- ພາຍໃນຍັງເປັນ async
- ເໝາະກັບ scripts ສັ້ນໆ

---

### Context Managers (ການຈັດການ context)
ຮູບແບບຂອງ Python ສຳລັບຄືນ resource ອັດຕະໂນມັດ.

**MT5Sugar ຮອງຮັບ async with:**
```python
# ສ້າງ stack ທັງໝົດ
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# ໃຊ້ sugar ກັບ context manager
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# ລ້າງ resources ເມື່ອໃຊ້ສຳເລັດ
await account.disconnect()
```

**ເປັນຫຍັງຈຶ່ງໃຊ້ context managers?**

- ໂຄງສ້າງ code ອ່ານງ່າຍ
- ຮູບແບບມາດຕະຖານຂອງ Python
- ຈຳກັດການໃຊ້ resource ຕາມຂອບເຂດ

**ສຳຄັນ ຕ້ອງ cleanup ເອງ**

ເມື່ອໃຊ້ງານສຳເລັດ ໃຫ້ເອີ້ນ `await account.disconnect()` ເພື່ອປິດ gRPC connection (`account.channel`) ແລະ ຄືນ resources:

- ປິດ gRPC connection ທີ່ເປີດຄ້າງ
- ຄືນ resources ຂອງ network
- ປ້ອງກັນ connection ຄ້າງ
- ຫຼີກລ້ຽງ DEADLINE_EXCEEDED errors ເມື່ອອອກ

ຖ້າບໍ່ເອີ້ນ `disconnect()` connection ຈະຄ້າງເປີດ ແລະ ອາດເຮັດໃຫ້ resources ຄ້າງ ຫຼື ເກີດ errors ຕອນປິດໂປຣແກຣມ.

**ຮູບແບບທີ່ແນະນຳເພື່ອ cleanup ໃຫ້ຖືກຕ້ອງ:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # ດຳເນີນວຽກຢູ່ບ່ອນນີ້
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # ລ້າງ resources ສະເໝີ
```

---

## 📦 ແນວຄິດດ້ານເຕັກນິກ

### Auto-Normalization
ປັບຄ່າການຊື້ຂາຍໃຫ້ກົງກັບຂໍ້ກຳນົດຂອງ broker ອັດຕະໂນມັດ.

**ຄ່າທີ່ຖືກປັບ:**

- **Volumes:** ປັດຕາມ volume step ຂອງ broker (ເຊັ່ນ 0.01 lot)
- **Prices:** ປັດຕາມ tick size/digits ຂອງ symbol (ເຊັ່ນ 5 ຕຳແໜ່ງທົດສະນິຍົມສຳລັບ EURUSD)
- **Stop Loss / Take Profit:** ປັບຕາມ precision ຂອງ symbol

**ບ່ອນປະມວນຜົນ:** MT5 terminal ຈັດການ normalization ໃຫ້ທັງ MT5Service ແລະ MT5Sugar

**ຕົວຢ່າງ:**
```python
# ຄ່າທີ່ສົ່ງ: volume=0.0234
# Terminal ປັບເປັນ: volume=0.02 (ຖ້າ step ຂອງ broker ແມ່ນ 0.01)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**ປັບຄ່າເອງເມື່ອຈຳເປັນ:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# ອ່ານ step ຂອງ volume
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# ປັດຄ່າຕາມ step
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# ຜົນລັບ: 0.02

# ອ່ານ digits ຂອງ symbol ເພື່ອປັບລາຄາ
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# ປັດລາຄາຕາມ digits
price = 1.09876543
normalized_price = round(price, digits)
# ຜົນລັບ: 1.09877 (ສຳລັບ broker ທີ່ໃຊ້ 5 digits)
```

---

### ຄຳນວນ Volume ຕາມຄວາມສ່ຽງ

ຄຳນວນຂະໜາດ position ຕາມຈຳນວນເງິນທີ່ຍອມສ່ຽງ ແທນການກຳນົດ lot ຄົງທີ່.

**ສູດ:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**ພາລາມິເຕີ:**

- `risk_amount` - ຈຳນວນເງິນໂດລາທີ່ຍອມສ່ຽງ (ເຊັ່ນ $50)
- `stop_loss_pips` - ໄລຍະຫ່າງຫາ SL ເປັນ pips (ເຊັ່ນ 20 pips)
- ຜົນລັບແມ່ນຂະໜາດ lot ທີ່ສ່ຽງ $50 ຖ້າລາຄາຮອດ SL

**Methods (MT5Sugar):**

```python
# ຄຳນວນ volume ຕາມ risk ທີ່ກຳນົດ
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# Risk 2% ກັບ SL 50 pips

# BUY ໂດຍຄຳນວນຕາມ risk
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**ການໃຊ້ງານ:** ຮັກສາການຈັດການຄວາມສ່ຽງໃຫ້ສະໝ່ຳສະເໝີໃນທຸກ trade.

---

### Points ແລະ Pips
**Point:** ການປ່ຽນລາຄານ້ອຍສຸດຂອງ symbol (1 tick).

**Pip:** ຫົວໜ່ວຍທີ່ໃຊ້ໃນ forex (0.0001 ສຳລັບຄູ່ສະກຸນເງິນສ່ວນໃຫຍ່).

**ຄວາມສຳພັນ:**

- **Brokers ທີ່ໃຊ້ 5 ຕຳແໜ່ງ:** 1 pip = 10 points (EURUSD: 1.10000 ຫາ 1.10010 = 1 pip)
- **Brokers ທີ່ໃຊ້ 3 ຕຳແໜ່ງ:** 1 pip = 1 point (USDJPY: 110.00 ຫາ 110.01 = 1 pip)

**ໃນ PyMT5:** APIs ທັງໝົດໃຊ້ **points** ໃຫ້ສອດຄ່ອງກັນ.

**ການແປງຫົວໜ່ວຍ:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# ອ່ານຂະໜາດ point
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 ສຳລັບ broker ທີ່ໃຊ້ 5 digits

# ແປງ pips ເປັນ points
pips = 20
points = pips * 10  # ສຳລັບຄູ່ເງິນ 5 digits
```

**ເປັນຫຍັງໃຊ້ points?** ໃຊ້ໄດ້ກັບທຸກ instrument (forex, ໂລຫະ, indices, crypto).

---

### Methods ທີ່ໃຊ້ Pips
Methods ສຳລັບຜູ້ຊື້ຂາຍ forex ທີ່ໃຊ້ pips ແທນ points.

**Methods (MT5Sugar):**

```python
# MARKET orders ທີ່ກຳນົດ SL/TP ເປັນ pips
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# ຫຼືໃຊ້ alias:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# ຫຼືໃຊ້ alias:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Pending orders ທີ່ກຳນົດ SL/TP ເປັນ pips (ຕ້ອງໃຊ້ລາຄາແບບ absolute)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**ຂໍ້ດີ:**

- ກຳນົດ SL/TP ເປັນ pips ທີ່ຄຸ້ນເຄີຍໃນ forex
- ແປງເປັນລາຄາອັດຕະໂນມັດ
- ຫຼຸດ errors ຈາກການຄຳນວນເອງ

---

### Trailing Stop (SL ທີ່ເລື່ອນຕາມລາຄາ)

Stop Loss ທີ່ປັບຕາມລາຄາໃນທິດທາງກຳໄລ.

**ວິທີເຮັດວຽກ:**

1. ເປີດ position ພ້ອມ SL ເລີ່ມຕົ້ນ
2. ເມື່ອ profit ຮອດ threshold (ເຊັ່ນ +40 pips)
3. SL ຍ້າຍໄປ breakeven ຫຼື ດີກວ່າ
4. SL ຕາມລາຄາຕໍ່ໄປໃນໄລຍະຄົງທີ່
5. ຮັກສາກຳໄລເມື່ອລາຄາເຄື່ອນໄປທາງທີ່ເປັນຜົນດີ

**ຕົວຢ່າງການໃຊ້:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # ອ່ານ position ເພື່ອກວດ profit
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # dollars
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # For 5-digit

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # ເລື່ອນ SL ຂຶ້ນເທົ່ານັ້ນ (ສຳລັບ BUY position)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**ການໃຊ້ງານ:** ຮັກສາກຳໄລໃນຕະຫຼາດທີ່ມີ trend.

---

### Hedging
ເປີດ position ທິດທາງກົງກັນຂ້າມເພື່ອຄົງລະດັບ profit/loss ປັດຈຸບັນ.

**ວິທີເຮັດວຽກ:**

1. ມີ position ຫຼັກ (ເຊັ່ນ BUY EURUSD 0.1 lot)
2. ລາຄາເຄື່ອນຜິດທາງ (-50 pips)
3. ເປີດ hedge: SELL EURUSD 0.1 lot
4. Net position = 0 (ຄົງການຂາດທຶນໄວ້ທີ່ -50 pips)

**ຈຸດປະສົງ:**

- ຄົງການຂາດທຶນໄວ້ແທນການປິດທີ່ stop-loss
- ປົກປ້ອງ position ໃນຊ່ວງຕະຫຼາດຜັນຜວນ ຫຼື ມີຂ່າວ
- ລໍຖ້າໂອກາດປິດທີ່ເໝາະກວ່າ

**ການນຳໃຊ້:**
```python
# Position ຫຼັກ
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... ລາຄາເຄື່ອນສວນທາງ ...

# ປ້ອງກັນຄວາມສ່ຽງ (hedge)
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Net position = 0, ລັອກການຂາດທຶນໄວ້
```

**WARNING:** brokers ແລະ ກົດລະບຽບບາງແຫ່ງບໍ່ອະນຸຍາດ hedging. US brokers ປົກກະຕິບໍ່ຮອງຮັບ.

---

### Pending Order (order ລໍຖ້າ)
Order ທີ່ດຳເນີນການອັດຕະໂນມັດເມື່ອລາຄາຮອດລະດັບທີ່ກຳນົດ.

**ປະເພດ:**

- **BUY LIMIT:** ຊື້ທີ່ລາຄາຕ່ຳກວ່າປັດຈຸບັນ (ຄາດວ່າລາຄາຈະລົງແລ້ວຂຶ້ນ)
- **SELL LIMIT:** ຂາຍທີ່ລາຄາສູງກວ່າປັດຈຸບັນ (ຄາດວ່າຈະຂຶ້ນແລ້ວລົງ)
- **BUY STOP:** ຊື້ທີ່ລາຄາສູງກວ່າປັດຈຸບັນ (breakout ຂຶ້ນ)
- **SELL STOP:** ຂາຍທີ່ລາຄາຕ່ຳກວ່າປັດຈຸບັນ (breakout ລົງ)

**Methods (MT5Sugar):**

```python
# BUY LIMIT ໂດຍບໍ່ມີ SL/TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# BUY LIMIT ພ້ອມ SL/TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# SELL STOP ໂດຍບໍ່ມີ SL/TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# SELL STOP ພ້ອມ SL/TP (ບໍ່ມີ method ໂດຍສະເພາະ ໃຫ້ໃຊ້ sell_stop + modify)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 ຄຳສັບ gRPC ແລະ Protocol

### gRPC

Framework RPC (Remote Procedure Call) ທີ່ມີປະສິດທິພາບສູງ ແລະ ໃຊ້ HTTP/2.

**ໃນ PyMT5:**

- ຊັ້ນ MT5Account ສົ່ງ requests ຜ່ານ gRPC ໄປຫາ MT5 terminal
- Terminal ໃຊ້ gRPC server ທີ່ຕັ້ງຄ່າຜ່ານ gateway
- ທຸກວຽກໃຊ້ຮູບແບບ request/response
- ໃຊ້ async/await ເພື່ອເອີ້ນໂດຍບໍ່ block

**ຕັ້ງຄ່າ connection:**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**ເອກະສານ:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers ແມ່ນຮູບແບບ serialization ຂອງ Google ທີ່ໃຊ້ໄດ້ກັບຫຼາຍພາສາ.

**ໃນ PyMT5:**

- ທຸກ method ຂອງ MT5Account ໃຊ້ protobuf Request/Response
- ສ້າງຈາກໄຟລ໌ .proto
- Binary serialization ທີ່ມີປະສິດທິພາບ
- ໂຄງສ້າງ messages ທີ່ກວດສອບ type ໄດ້

**ຕົວຢ່າງ:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# ໃນລະດັບ MT5Account ມີການແກະຂໍ້ມູນຈາກ protobuf response ໃຫ້ແລ້ວ
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# ສົ່ງຄ່າກັບເປັນ float (ເຊັ່ນ 10000.0)
# ໝາຍເຫດ: method ນີ້ດຶງ res.data.requested_value ອອກມາກ່ອນສົ່ງຄ່າກັບ

# ໃນລະດັບ MT5Service ໄດ້ຜົນຄືກັນ ແຕ່ຊື່ method ຕ່າງກັນ
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# ສົ່ງຄ່າກັບເປັນ float (ເຊັ່ນ 10000.0)
```

**MT5Account ແລະ MT5Service ສົ່ງຄືນ Python types (float, int, str) ບໍ່ແມ່ນ protobuf objects.**

---

### ℹ️ Return Codes (ລະຫັດຜົນລັບ)

Return codes ຂອງ protobuf ທີ່ບອກວ່າວຽກສຳເລັດ ຫຼື ລົ້ມເຫຼວ.

**Codes ທີ່ພົບບ່ອຍ:**

- **10009** = ສຳເລັດ (TRADE_RETCODE_DONE)
- **10008** = ວາງ pending order ແລ້ວ (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = request ຖືກປະຕິເສດ
- **10013** = request ບໍ່ຖືກຕ້ອງ
- **10014** = volume ບໍ່ຖືກຕ້ອງ
- **10015** = ລາຄາບໍ່ຖືກຕ້ອງ
- **10016** = stops ບໍ່ຖືກຕ້ອງ
- **10018** = ຕະຫຼາດປິດ
- **10019** = ເງິນບໍ່ພໍ
- **10031** = ບໍ່ມີ connection ກັບ trade server

**ກວດສອບ returned_code ໃນການຊື້ຂາຍທຸກຄັ້ງ.**

**ຕົວຢ່າງ:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"ສົ່ງຄຳສັ່ງຊື້ຂາຍສຳເລັດ! ໝາຍເລກ ticket: {result.order}")
elif result.returned_code == 10019:
    print("ເງິນບໍ່ພໍ")
else:
    print(f"ການຊື້ຂາຍບໍ່ສຳເລັດ: ລະຫັດ {result.returned_code}")
```

**ເອກະສານ:** [Return Codes Reference](RETURN_CODES_REFERENCE.md)

---

### 📡 ຮູບແບບ streaming
ຮັບ data streams ແບບ real time ຜ່ານ async generators.

**Streaming methods:** ວິທີໃຊ້ streaming
```python
# ຮັບ tick data ຜ່ານ stream
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # ລ້າງ resources ອັດຕະໂນມັດ

# ຮັບ trade events ຜ່ານ stream
async for trade_data in account.on_trade():
    print(f"ປະເພດ: {trade_data.type}")
    if trade_data.event_data:
        print(f"order ໃໝ່: {len(trade_data.event_data.new_orders)}")

# ຮັບ profit ຂອງ position ຜ່ານ stream (poll ທຸກ 500ms)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"ໝາຍເລກ ticket {pos.ticket}: ${pos.profit}")
```

**ຂໍ້ສຳຄັນ:**

- ໃຊ້ `async for` ເພື່ອອ່ານ stream
- ໃຊ້ break ເພື່ອຢຸດ stream ແລະ cleanup ອັດຕະໂນມັດ
- ບໍ່ຕ້ອງ cleanup ເອງ
- ໃຊ້ asyncio.timeout ເພື່ອກຳນົດເວລາໄດ້ (Python 3.11+)

**ພ້ອມ timeout:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # 60 seconds max
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 ແລະ ກ່ອນໜ້ານັ້ນ - ໃຫ້ໃຊ້ asyncio.wait_for
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**ເອກະສານ:** [gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ ຄຳສັບການຊື້ຂາຍ

### ຄຳສັບພື້ນຖານ

ແນວຄິດພື້ນຖານທີ່ຄວນເຂົ້າໃຈກ່ອນໃຊ້ MT5.

| ຄຳສັບ | ຄຳອະທິບາຍ | ຕົວຢ່າງ / ລາຍລະອຽດ |
|------|-------------|-------------------|
| **Bid** | ລາຄາທີ່ broker **ຊື້** ຈາກທ່ານ (ທ່ານ **ຂາຍ** ທີ່ Bid) | EURUSD Bid: 1.10000 |
| **Ask** | ລາຄາທີ່ broker **ຂາຍ** ໃຫ້ທ່ານ (ທ່ານ **ຊື້** ທີ່ Ask) | EURUSD Ask: 1.10002 |
| **Spread** | ຜົນຕ່າງລະຫວ່າງ Ask ແລະ Bid (ຄ່າທຳນຽມຂອງ broker) | Ask 1.10002 - Bid 1.10000 = 2 pips spread |
| **Long / Buy** | ເປີດ BUY position (ກຳໄລເມື່ອລາຄາຂຶ້ນ) | Buy EURUSD at 1.10000, close at 1.10050 = +50 pips profit |
| **Short / Sell** | ເປີດ SELL position (ກຳໄລເມື່ອລາຄາລົງ) | Sell EURUSD at 1.10000, close at 1.09950 = +50 pips profit |
| **Position** | Trade ທີ່ເປີດຢູ່ (BUY ຫຼື SELL) ທີ່ອາດໄດ້ກຳໄລ ຫຼື ຂາດທຶນ | BUY 0.1 lot EURUSD at 1.10000 (currently in profit +$50) |
| **Order** | ຄຳສັ່ງເປີດ position | Market Order (immediate), Pending Order (at specific price) |
| **Market Order** | Order ທີ່ດຳເນີນທັນທີຕາມລາຄາປັດຈຸບັນ | BUY EURUSD at current Ask price |
| **Pending Order** | Order ທີ່ເຮັດວຽກອັດຕະໂນມັດເມື່ອລາຄາຮອດລະດັບທີ່ກຳນົດ | BUY LIMIT at 1.09950 (when price drops to that level) |
| **Lot / Volume** | ຂະໜາດ position (1 lot = 100,000 ຫົວໜ່ວຍຂອງ base currency) | 0.01 lot = 1,000 units (micro lot) |
| **Stop Loss (SL)** | ລະດັບລາຄາສຳລັບປິດເພື່ອຈຳກັດການຂາດທຶນ | SL at 1.09950 limits loss to 50 pips |
| **Take Profit (TP)** | ລະດັບລາຄາສຳລັບປິດເພື່ອຮັບກຳໄລ | TP at 1.10050 locks in 50 pips profit |
| **Pip** | ຫົວໜ່ວຍມາດຕະຖານຂອງການປ່ຽນລາຄາ (0.0001 ສຳລັບ forex ສ່ວນໃຫຍ່) | EURUSD: 1.10000 to 1.10001 = 1 pip |
| **Point** | ການປ່ຽນລາຄານ້ອຍສຸດ (1 tick) | For 5-digit broker: 1 pip = 10 points |
| **Leverage** | ທຶນທີ່ອາໄສ broker (ເຊັ່ນ 1:100) | With 1:100, you control $100,000 with $1,000 margin |
| **Margin** | ເງິນທີ່ກັນໄວ້ເປັນຫຼັກປະກັນຂອງ positions ທີ່ເປີດຢູ່ | Open 1 lot EURUSD with 1:100 leverage = $1,000 margin |
| **Free Margin** | ເງິນທີ່ຍັງມີສຳລັບເປີດ positions ໃໝ່ | Balance $10,000 - Margin $1,000 = Free Margin $9,000 |
| **Balance** | ເງິນໃນບັນຊີໂດຍບໍ່ລວມ positions ທີ່ຍັງເປີດ | Initial deposit + closed trades profit/loss |
| **Equity** | ມູນຄ່າບັນຊີປັດຈຸບັນ (Balance +/- floating profit/loss) | Balance $10,000 + Floating profit $500 = Equity $10,500 |
| **Floating P/L** | ກຳໄລ/ຂາດທຶນຂອງ positions ທີ່ຍັງເປີດ | Position currently in +$50 profit (not yet closed) |
| **Margin Level** | ອັດຕາສ່ວນ Equity ຕໍ່ Margin (%) | Equity $10,500 / Margin $1,000 = 1050% |
| **Margin Call** | ຄຳເຕືອນເມື່ອ Margin Level ຕ່ຳກວ່າ threshold | Broker warns at 100% Margin Level |
| **Stop Out** | ການບັງຄັບປິດ positions ເມື່ອ Margin Level ຕ່ຳຫຼາຍ | Broker closes positions at 50% Margin Level |
| **Drawdown** | ການຫຼຸດລົງຈາກຈຸດສູງສຸດຂອງ balance/equity | Peak $11,000 to Current $10,000 = $1,000 drawdown (9.09%) |
| **Slippage** | ຜົນຕ່າງລະຫວ່າງລາຄາທີ່ຄາດໄວ້ ແລະ ລາຄາທີ່ດຳເນີນຈິງ | Requested 1.10000, executed at 1.10003 = 3 pips slippage |

**ສຳຄັນສຳລັບການໃຊ້ API:**

```python
# ອ່ານລາຄາ
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# ອ່ານ state ຂອງ account
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# ເປີດ positions
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# ປິດ positions
await sugar.close_position(buy_ticket)

# ປັບ SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### ຈຳນວນເງິນທີ່ສ່ຽງ (Risk Amount)
ຈຳນວນເງິນທີ່ຍອມສ່ຽງເມື່ອ Stop Loss ເຮັດວຽກ.

**ຕົວຢ່າງ:** ຄວາມສ່ຽງ $50 ຕໍ່ການເທຣດ ໝາຍຄວາມວ່າ ຖ້າລາຄາຮອດ SL ທ່ານຈະຂາດທຶນ $50 ພອດີ.

**ການນຳໃຊ້:**

```python
# ຄຳນວນ volume ສຳລັບ risk 2% ກັບ SL 50 pips
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# ເປີດໂດຍຄຳນວນຕາມ risk
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Risk ເທົ່າກັບ 2% ຂອງ balance
```

---

### Breakeven
ເລື່ອນ Stop Loss ໄປຫາລາຄາເຂົ້າເພື່ອຫຼຸດ risk.

**ຕົວຢ່າງ:**

- Entry: BUY at 1.10000
- ລາຄາຂຶ້ນເຖິງ 1.10050 (ກຳໄລ +50 pips)
- Move SL from 1.09950 to 1.10000 (breakeven)
- ຕອນນີ້ຖ້າລາຄາກັບມາທີ່ຈຸດເຂົ້າ ຈະເທົ່າທຶນ

**ການນຳໃຊ້:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### Grid Trading (ການຊື້ຂາຍແບບ grid)
Strategy ທີ່ວາງ pending orders ຫຼາຍອັນຫ່າງກັນເທົ່າໆກັນ ທັງເໜືອ ແລະ ລຸ່ມລາຄາປັດຈຸບັນ.

**ວິທີເຮັດວຽກ:**

1. ວາງ Buy Limit ຕ່ຳກວ່າລາຄາປັດຈຸບັນ (ເຊັ່ນ ທຸກ 20 pips)
2. ວາງ Sell Limit ສູງກວ່າລາຄາປັດຈຸບັນ (ເຊັ່ນ ທຸກ 20 pips)
3. ເມື່ອລາຄາແກວ່ງໄປມາ orders ຈະເປີດ ແລະ ປິດທີ່ TP
4. ເໝາະທີ່ສຸດກັບຕະຫຼາດທີ່ລາຄາແກວ່ງໃນຊ່ວງ

**ຕົວຢ່າງ:**
```
Price: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**ການນຳໃຊ້:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # ແປງ pips ເປັນ points

    # BUY LIMIT ຕ່ຳກວ່າ Ask
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # SELL LIMIT ສູງກວ່າ Bid
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**WARNING:** ຄວາມຜັນຜວນສູງອາດເຮັດໃຫ້ orders ຫຼາຍອັນເປີດ ແລະ ເພີ່ມ exposure.

---

### Scalping
Strategy ຊື້ຂາຍໄວທີ່ເນັ້ນກຳໄລນ້ອຍ (5-25 pips) ແລະ stops ໃກ້ (10-20 pips).

**ລັກສະນະ:**

- ຖື position ສັ້ນຫຼາຍ (ວິນາທີຫານາທີ)
- Win rate ສູງ ແລະ ກຳໄລຕໍ່ trade ນ້ອຍ
- Risk:Reward ປົກກະຕິ 1:1 ຫາ 1:2
- ຕ້ອງການ Spread ຕ່ຳ

**ການນຳໃຊ້:**
```python
# Scalp ດ້ວຍ SL 10 pips ແລະ TP 15 pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### News Trading (ການຊື້ຂາຍຕາມຂ່າວ)
ວາງ orders ທັງສອງດ້ານຂອງລາຄາກ່ອນຂ່າວສຳຄັນ.

**ວິທີເຮັດວຽກ:**

1. ກ່ອນຂ່າວ ວາງ Buy Stop ດ້ານເທິງ ແລະ Sell Stop ດ້ານລຸ່ມ
2. ເມື່ອຂ່າວອອກ ລາຄາຈະ breakout ໄປທິດໜຶ່ງ
3. ເມື່ອ order ໜຶ່ງເຮັດວຽກ ໃຫ້ຍົກເລີກອີກອັນ
4. ໃຊ້ປະໂຫຍດຈາກຄວາມຜັນຜວນທີ່ເພີ່ມຂຶ້ນ

**ຕົວຢ່າງ:**
```
Current price: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
News -> Price spikes to 1.10050 -> Buy Stop triggers -> Cancel Sell Stop
```

**ການນຳໃຊ້:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... ລໍຖ້າຂ່າວ ...

# ໝາຍເຫດ: MT5Sugar ບໍ່ມີ delete_order method
# ເພື່ອຍົກເລີກ pending orders ໃຫ້ໃຊ້ methods ຂອງ MT5Service ຫຼື MT5Account
```

**WARNING:** Slippage ໃນຊ່ວງຂ່າວອາດເຮັດໃຫ້ທັງສອງ orders ເຮັດວຽກ.

---

### ຂອບເຂດ Volume
ຂໍ້ຈຳກັດຂະໜາດ position ຂອງ broker.

**ອ່ານຜ່ານ:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**ການໃຊ້ງານ:** ກວດສອບ volume.

**ການກວດສອບ:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # ປັດຄ່າຕາມ step
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 ຄຳສັບການຕັ້ງຄ່າ

### settings.json

ຕົວຢ່າງອ່ານການຕັ້ງຄ່າຈາກ **`examples/0_common/settings.json`** ເຊິ່ງເປັນ JSON ທີ່ `load_settings()` ໃນ `examples/0_common/demo_helpers.py` ໂຫຼດ. ໂປຣເຈັກນີ້ບໍ່ມີ `.env` / environment-variable layer.

**Fields:**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **ຈຳເປັນ** (ກວດໂດຍ `load_settings()`): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **ບໍ່ບັງຄັບ:** `api_key` ຖ້າບໍ່ໃສ່ ຈະໃຊ້ environment variable `MRPC_API_KEY` ແລ້ວຈຶ່ງໃຊ້ `"TRIAL"`.
- `host`, `port` ແລະ `test_volume` ເກັບໄວ້ອ້າງອີງ ແຕ່ `load_settings()` / `create_and_connect_mt5()` **ບໍ່ໄດ້** ອ່ານຄ່າເຫຼົ່ານີ້.

`grpc_server` ແມ່ນທີ່ຢູ່ MetaRPC gateway. `mt_cluster` ແມ່ນຊື່ MT5 server ທີ່ສົ່ງໃຫ້ `connect_by_server_name()`.

**ການໃຊ້ງານ:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # reads settings.json
account = await create_and_connect_mt5(config)  # builds MT5Account, then connect_by_server_name(server_name=config["mt_cluster"])
```

**WARNING:** `settings.json` ມີ credentials ຈິງ ຢ່າໃຫ້ເຂົ້າ git ໂດຍເພີ່ມໃສ່ `.gitignore`.

---

## ຄຳສັບທີ່ໃຊ້ຮ່ວມຫຼາຍສ່ວນ

### Batch Operations (ການດຳເນີນການເປັນຊຸດ)
ດຳເນີນການກັບ positions/orders ຫຼາຍອັນພ້ອມກັນ.

**Methods (MT5Sugar):**
```python
# ປິດ positions ທັງໝົດ
count = await sugar.close_all_positions()          # Positions ທັງໝົດ
count = await sugar.close_all_positions("EURUSD")  # ສະເພາະ symbol ທີ່ລະບຸ
```

**ໝາຍເຫດ:** ເພື່ອລຶບ pending orders ໃຫ້ໃຊ້ methods ລະດັບ MT5Service ຫຼື MT5Account.

**ການໃຊ້ງານ:** ປິດສຸກເສີນ, cleanup ທ້າຍ session ແລະ reset strategy.

---

### 📝 ການອ່ານປະຫວັດ
ອ່ານ orders ແລະ positions ທີ່ຜ່ານມາເພື່ອວິເຄາະ.

**Methods (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# ອ່ານປະຫວັດ orders
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# ອ່ານປະຫວັດ positions
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**ການໃຊ້ງານ:** ວິເຄາະ performance, trade logs ແລະ ກວດສອບ strategy.

---

### ໂປຣເຈັກສຳລັບການຮຽນຮູ້

ຕົວຢ່າງ ແລະ helpers ຂອງ PyMT5 ແມ່ນສື່ການຮຽນຮູ້ ແລະ ສາທິດ API ບໍ່ແມ່ນລະບົບຊື້ຂາຍ production.

**ການນຳໃຊ້:**

- ສຶກສາ code ແລະ patterns (YES)
- ປັບຕາມຄວາມຕ້ອງການ (YES)
- ທົດສອບໃນບັນຊີ demo (YES)
- ໃຊ້ເປັນແບບສຳລັບສ້າງ strategies ຂອງທ່ານ (YES)
- ຢ່າໃຊ້ແບບເດີມກັບເງິນຈິງ (NO)
- ຢ່າຄາດຫວັງ risk management ລະດັບ production (NO)
- ຢ່າຄາດຫວັງ error-handling ຄົບທຸກກໍລະນີພິເສດ (NO)

**ຈື່ໄວ້:** ເຫຼົ່ານີ້ແມ່ນຕົວຢ່າງສຳລັບຮຽນຮູ້ ຍັງບໍ່ແມ່ນລະບົບ production ທີ່ຜ່ານການທົດສອບຈິງ.

---

## ຮູບແບບຂອງ Python

### ການຈັດການ Exceptions
ວິທີ error-handling ຂອງ Python ສຳລັບ API errors.

**Exceptions ທີ່ກຳນົດເອງ:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"ເຊື່ອມຕໍ່ບໍ່ສຳເລັດ: {e}")
except ApiExceptionMT5 as e:
    print(f"API ເກີດຂໍ້ຜິດພາດ: {e}")
```

**errors ຈາກການຊື້ຂາຍ:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"ເປີດ position ແລ້ວ: ໝາຍເລກ ticket {ticket}")
except RuntimeError as e:
    # MT5Sugar ຈະສົ່ງ RuntimeError ຖ້າ returned_code != 10009
    print(f"ການຊື້ຂາຍບໍ່ສຳເລັດ: {e}")
except Exception as e:
    print(f"ຂໍ້ຜິດພາດທີ່ບໍ່ຄາດຄິດ: {e}")
```

---

### Type Hints (ການລະບຸ type)
Static typing ແບບເລືອກໃຊ້ໃນ Python ເພື່ອໃຫ້ IDE ຮອງຮັບໄດ້ດີຂຶ້ນ.

**Code PyMT5 ໃຊ້ type hints:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """ອ່ານ balance ຂອງ account."""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """ເປີດ BUY position ທີ່ລາຄາ MARKET.

    ຄ່າທີ່ສົ່ງກັບ:
        int: ໝາຍເລກ ticket
    """
    pass
```

**ຂໍ້ດີ:**

- IDE ແນະນຳ code ອັດຕະໂນມັດ
- ກວດ type ແບບ static (mypy)
- ເອກະສານທີ່ຊັດເຈນຂຶ້ນ
- ພົບ errors ກ່ອນ runtime

---

### 🧱 Enums
Types ແບບ enumeration ຂອງ Python ສຳລັບ constants ທີ່ມີຊື່.

**PyMT5 ໃຊ້ enums ແທນຕົວເລກທີ່ບໍ່ມີຊື່:**
```python
# enums ຂອງ MT5Sugar
from pymt5.mt5_sugar import OrderType, Period

# enums ຂອງ Protobuf
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# ໃຊ້ແທນ magic numbers
order_type = OrderType.BUY  # Not 0
period = Period.TODAY       # Not 0

# Properties ຂອງ symbol
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # Not 1
)

# Properties ຂອງ account
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # Not 0
)
```

**ເອກະສານ:** [Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)

---

## ເບິ່ງເພີ່ມເຕີມ

- **[MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md)** - ເອກະສານ low-level API ຄົບຖ້ວນ
- **[MT5Service API Overview](../MT5Service/MT5Service.Overview.md)** - wrappers API ລະດັບກາງ
- **[MT5Sugar API Reference](../MT5Sugar/MT5Sugar.Master.Overview.md)** - Sugar API ລະດັບສູງ
- **[gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)** - ຄູ່ມື streaming subscriptions
- **[Return Codes Reference](RETURN_CODES_REFERENCE.md)** - ລາຍການ return codes ຄົບຖ້ວນ
- **[User Code Sandbox Guide](USERCODE_SANDBOX_GUIDE.md)** - ວິທີຂຽນ code ເອງ
- **[Your First Project](Your_First_Project.md)** - ຄູ່ມືຕັ້ງຄ່າ ແລະ ເລີ່ມຕົ້ນດ່ວນ
- **[Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)** - enums ທັງໝົດທີ່ມີ
- **[Protobuf Inspector Guide](PROTOBUF_INSPECTOR_GUIDE.md)** - ສຳຫຼວດ protobuf types

---

"ຂໍໃຫ້ຊື້ຂາຍຢ່າງປອດໄພ, ຂຽນ code ໃຫ້ອ່ານງ່າຍ ແລະ ໃຊ້ await ກັບ async functions ສະເໝີ."

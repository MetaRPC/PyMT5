# ອ່ານ property ປະເພດ double ຂອງ symbol

> **Request:** ອ່ານຄ່າ property ປະເພດ double ຂອງ symbol.

**ຂໍ້ມູນ API:**

* **Low-level API:** `MT5Account.symbol_info_double(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.MarketInfo`
* **ຄຳນິຍາມ proto:** `SymbolInfoDouble` (ກຳນົດໄວ້ໃນ `mt5-term-api-market-info.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.MarketInfo`
* **method:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **Low-level client (ສ້າງອັດຕະໂນມັດ):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 ສາລະສຳຄັນ

* **method ນີ້ເຮັດຫຍັງ.** ອ່ານຄ່າ property ປະເພດ double ຄ່າດຽວຂອງ symbol ເຊັ່ນ BID, ASK ຫຼື VOLUME.
* **ໃຊ້ເພື່ອຫຍັງ.** ອ່ານ properties ປະເພດຕົວເລກທີ່ຕ້ອງການ ໂດຍບໍ່ຕ້ອງດຶງຂໍ້ມູນ symbol ທັງໝົດ.
* **ໃຊ້ເມື່ອໃດ.** ຖ້າຕ້ອງການຫຼາຍ properties ໃຫ້ໃຊ້ `symbol_params_many()`. ຖ້າຕ້ອງການຄ່າດຽວ ໃຫ້ໃຊ້ method ນີ້.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ເພື່ອອ່ານ double properties ຂອງ symbol ຕາມທີ່ຕ້ອງການ

* ອ່ານລາຄາ BID/ASK ປັດຈຸບັນ
* ກວດ volumes ສຳລັບຊື້ຂາຍ
* ອ່ານ margin ທີ່ຕ້ອງໃຊ້
* ອ່ານອັດຕາ swap
* ອ່ານຄ່າ tick ແລະ contract sizes
* ຕິດຕາມລາຄາແລະຂີດຈຳກັດຂອງ session

---

## 📚 ຄູ່ມືລະອຽດ

ເບິ່ງຄຳອະທິບາຍແຕ່ລະແຖວພ້ອມຕົວຢ່າງທີ່:
**-> [symbol_info_double - ວິທີໃຊ້ງານ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## ວິທີເອີ້ນ method

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Request:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**Reply:**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຄຳອະທິບາຍ |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (ຕ້ອງລະບຸ)                | ຊື່ symbol                          |
| `property`  | `SymbolInfoDoubleProperty` (enum) | property ທີ່ຕ້ອງການອ່ານ (BID, ASK ແລະອື່ນໆ) |
| `deadline`    | `datetime` (ບໍ່ບັງຄັບ)   | ເວລາສິ້ນສຸດການລໍຖ້າ gRPC call (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (ບໍ່ບັງຄັບ) | Event ສຳລັບຢຸດການເຮັດວຽກ                    |

---

## ⬆️ ຜົນທີ່ສົ່ງກັບ - `SymbolInfoDoubleData`

| ຟິວ | ປະເພດ | ປະເພດ Python | ຄຳອະທິບາຍ |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | ຄ່າຂອງ property ທີ່ຮ້ອງຂໍ |

**ຄ່າທີ່ສົ່ງກັບ:** method ສົ່ງກັບ `SymbolInfoDoubleData` object. ເຂົ້າເຖິງຄ່າຕົວເລກຜ່ານ attribute `.value`.

## 🧱 enum ທີ່ກ່ຽວຂ້ອງ (ຈາກ proto)

> **ໝາຍເຫດ:** ໃນ Python code ໃຫ້ໃຊ້ path ເຕັມຂອງ enum ຈາກ module market_info.

### `SymbolInfoDoubleProperty`

ກຳນົດໄວ້ໃນ `mt5-term-api-market-info.proto`.

### property ລາຄາ

| ຄ່າຄົງທີ່ | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | ລາຄາ Bid ປັດຈຸບັນ |
| `SYMBOL_BIDHIGH` | 1 | ລາຄາ Bid ສູງສຸດຂອງມື້ |
| `SYMBOL_BIDLOW` | 2 | ລາຄາ Bid ຕ່ຳສຸດຂອງມື້ |
| `SYMBOL_ASK` | 3 | ລາຄາ Ask ປັດຈຸບັນ |
| `SYMBOL_ASKHIGH` | 4 | ລາຄາ Ask ສູງສຸດຂອງມື້ |
| `SYMBOL_ASKLOW` | 5 | ລາຄາ Ask ຕ່ຳສຸດຂອງມື້ |
| `SYMBOL_LAST` | 6 | ລາຄາ deal ລ່າສຸດ |
| `SYMBOL_LASTHIGH` | 7 | ລາຄາ Last ສູງສຸດຂອງມື້ |
| `SYMBOL_LASTLOW` | 8 | ລາຄາ Last ຕ່ຳສຸດຂອງມື້ |

### property ປະເພດ volume

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | volume ຈິງຂອງມື້ |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | volume ຈິງສູງສຸດຂອງມື້ |
| `SYMBOL_VOLUMELOW_REAL` | 11 | volume ຈິງຕ່ຳສຸດຂອງມື້ |
| `SYMBOL_VOLUME_MIN` | 22 | volume ຕ່ຳສຸດສຳລັບ deal |
| `SYMBOL_VOLUME_MAX` | 23 | volume ສູງສຸດສຳລັບ deal |
| `SYMBOL_VOLUME_STEP` | 24 | ຂະໜາດ step ຕ່ຳສຸດຂອງການປ່ຽນ volume |
| `SYMBOL_VOLUME_LIMIT` | 25 | volume ລວມສູງສຸດທີ່ອະນຸຍາດ |

### property ການຊື້ຂາຍ

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | ຄ່າ point ຂອງ symbol |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | ຄ່າ tick ຄຳນວນສຳລັບ position |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | ຄ່າ tick ຄຳນວນສຳລັບກຳໄລ |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | ຄ່າ tick ຄຳນວນສຳລັບຂາດທຶນ |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | ການປ່ຽນລາຄາຂັ້ນຕ່ຳ |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | ຂະໜາດ contract ສຳລັບຊື້ຂາຍ |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | ດອກເບ້ຍຄ້າງຮັບ |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | ມູນຄ່າຕາມໜ້າສັນຍາ |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | ອັດຕາ liquidity |

### ອັດຕາ swap

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | ຄ່າ swap ຝັ່ງ long |
| `SYMBOL_SWAP_SHORT` | 27 | ຄ່າ swap ຝັ່ງ short |
| `SYMBOL_SWAP_SUNDAY` | 28 | ຄ່າ swap ສຳລັບວັນອາທິດ |
| `SYMBOL_SWAP_MONDAY` | 29 | ຄ່າ swap ສຳລັບວັນຈັນ |
| `SYMBOL_SWAP_TUESDAY` | 30 | ຄ່າ swap ສຳລັບວັນອັງຄານ |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | ຄ່າ swap ສຳລັບວັນພຸດ |
| `SYMBOL_SWAP_THURSDAY` | 32 | ຄ່າ swap ສຳລັບວັນພະຫັດ |
| `SYMBOL_SWAP_FRIDAY` | 33 | ຄ່າ swap ສຳລັບວັນສຸກ |
| `SYMBOL_SWAP_SATURDAY` | 34 | ຄ່າ swap ສຳລັບວັນເສົາ |

### Margin ທີ່ຕ້ອງໃຊ້

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | margin ເບື້ອງຕົ້ນ |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | margin ຮັກສາ position |
| `SYMBOL_MARGIN_HEDGED` | 48 | Margin ຂອງ position ທີ່ hedge |

### property ຂອງ session

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | volume ລວມຂອງ session ປັດຈຸບັນ |
| `SYMBOL_SESSION_TURNOVER` | 38 | turnover ລວມຂອງ session ປັດຈຸບັນ |
| `SYMBOL_SESSION_INTEREST` | 39 | open interest ລວມ |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | volume ປັດຈຸບັນຂອງ BUY orders |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | volume ປັດຈຸບັນຂອງ SELL orders |
| `SYMBOL_SESSION_OPEN` | 42 | ລາຄາເປີດຂອງ session ປັດຈຸບັນ |
| `SYMBOL_SESSION_CLOSE` | 43 | ລາຄາປິດຂອງ session ປັດຈຸບັນ |
| `SYMBOL_SESSION_AW` | 44 | ລາຄາສະເລ່ຍແບບຖ່ວງນ້ຳໜັກ |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | ລາຄາຊຳລະຂອງ session ປັດຈຸບັນ |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | ລາຄາຕ່ຳສຸດຂອງ session ປັດຈຸບັນ |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | ລາຄາສູງສຸດຂອງ session ປັດຈຸບັນ |

### ການວິເຄາະລາຄາ ແລະ options

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | ລາຄາ strike ຂອງ option |
| `SYMBOL_PRICE_CHANGE` | 49 | ການປ່ຽນແປງລາຄາເປັນ % |
| `SYMBOL_PRICE_VOLATILITY` | 50 | ຄວາມຜັນຜວນລາຄາເປັນ % |
| `SYMBOL_PRICE_THEORETICAL` | 51 | ລາຄາ option ຕາມທິດສະດີ |
| `SYMBOL_PRICE_DELTA` | 52 | delta ຂອງ option/warrant |
| `SYMBOL_PRICE_THETA` | 53 | theta ຂອງ option/warrant |
| `SYMBOL_PRICE_GAMMA` | 54 | gamma ຂອງ option/warrant |
| `SYMBOL_PRICE_VEGA` | 55 | vega ຂອງ option/warrant |
| `SYMBOL_PRICE_RHO` | 56 | rho ຂອງ option/warrant |
| `SYMBOL_PRICE_OMEGA` | 57 | omega ຂອງ option/warrant |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | ຄວາມອ່ອນໄຫວຂອງລາຄາ option/warrant |
| `SYMBOL_COUNT` | 59 | ຈຳນວນ properties ທັງໝົດ |

**ຕົວຢ່າງການໃຊ້ໃນ Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ອ່ານ constant ລາຄາ
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# ໃຊ້ໃນການເອີ້ນ method
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 ໝາຍເຫດແລະຄຳແນະນຳ

* **ການເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** ມີການປ້ອງກັນ gRPC errors ຊົ່ວຄາວໃນຕົວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect`.
* **Timeout ເລີ່ມຕົ້ນ:** ຖ້າ `deadline` ເປັນ `None` method ຈະລໍຖ້າໄປເລື້ອຍໆ ຫຼືຈົນກວ່າ server ຈະ timeout.
* **ຄວາມພ້ອມໃຊ້ຂອງ property:** ບໍ່ແມ່ນທຸກ symbol ຈະມີ property ຄົບທຸກລາຍການ. ກວດເບິ່ງເອກະສານຂອງ broker ສຳລັບ property ສະເພາະຂອງແຕ່ລະ symbol.
* **ຄ່າ Tick:** ໃຊ້ property `SYMBOL_TRADE_TICK_VALUE` ເພື່ອຄຳນວນກຳໄລ/ຂາດທຶນໃຫ້ແມ່ນຍຳ.
* **ຂີດຈຳກັດ volume:** ກວດ `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX` ແລະ `SYMBOL_VOLUME_STEP` ສະເໝີ ກ່ອນສົ່ງ order.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ອ່ານລາຄາ BID ແລະ ASK

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ອ່ານລາຄາ BID (ຮູບແບບສັ້ນທີ່ແນະນຳ)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# ອ່ານລາຄາ ASK
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# ຄຳນວນ Spread
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) ອ່ານຂີດຈຳກັດ volume ສຳລັບຊື້ຂາຍ

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """ອ່ານຂອບເຂດ volume ຂອງ symbol"""

    # ອ່ານ volume ຕ່ຳສຸດ
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # ອ່ານ volume ສູງສຸດ
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # ອ່ານຂັ້ນ volume
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"ຂອບເຂດ volume ຂອງ {symbol}:")
    print(f"  ຕ່ຳສຸດ: {min_vol_data.value:.2f} lot")
    print(f"  ສູງສຸດ: {max_vol_data.value:.2f} lot")
    print(f"  ຂັ້ນ: {step_data.value:.2f} lot")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# ວິທີໃຊ້:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) ອ່ານອັດຕາ swap

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """ອ່ານອັດຕາ swap ຂອງ Long ແລະ Short"""

    # ອ່ານ swap ຂອງ Long
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # ອ່ານ swap ຂອງ Short
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap ຂອງ {symbol}:")
print(f"  ຝັ່ງ Long: {long_swap_data.value:.2f}")
print(f"  ຝັ່ງ Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# ວິທີໃຊ້:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) ອ່ານ tick size ແລະ contract size

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """ອ່ານຂະໜາດ Tick ແລະຂະໜາດສັນຍາເພື່ອຄຳນວນໃຫ້ແມ່ນຍຳ"""

    # ອ່ານຂະໜາດ Tick (ການປ່ຽນລາຄາຂັ້ນຕ່ຳ)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # ອ່ານຂະໜາດສັນຍາ
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # ອ່ານຄ່າ point
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"ຂໍ້ກຳນົດການຊື້ຂາຍຂອງ {symbol}:")
    print(f"  ຂະໜາດ Tick: {tick_size_data.value}")
    print(f"  ຂະໜາດສັນຍາ: {contract_size_data.value}")
    print(f"  ຄ່າ point: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# ວິທີໃຊ້:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) ກວດວ່າລາຄາຢູ່ໃນຂອບເຂດ session ຫຼືບໍ່

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """ກວດວ່າລາຄາຢູ່ໃນຂອບເຂດຂອງ session ປັດຈຸບັນຫຼືບໍ່"""

    # ອ່ານຂອບເຂດລາຄາຂອງ session
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] Price {price} ຢູ່ໃນຂອບເຂດທີ່ກຳນົດ [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] Price {price} ຢູ່ນອກຂອບເຂດທີ່ກຳນົດ [{min_price}, {max_price}]")
        return False

# ວິທີໃຊ້:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## ຮູບແບບການໃຊ້ທົ່ວໄປ

### ກວດ volume ກ່ອນສົ່ງ order

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """ກວດວ່າ volume ກົງກັບຂໍ້ກຳນົດຂອງ symbol ຫຼືບໍ່"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # ກວດຊ່ວງຄ່າ
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] Volume {volume} ຢູ່ນອກຊ່ວງທີ່ກຳນົດ [{min_vol}, {max_vol}]")
        return False

    # ກວດຂັ້ນ volume
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] Volume {volume} ບໍ່ກົງກັບຂັ້ນ volume {step}")
        return False

    return True
```

### ອ່ານລາຄາຕະຫຼາດປັດຈຸບັນ

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """ອ່ານລາຄາຕະຫຼາດປັດຈຸບັນສຳລັບ BUY ຫຼື SELL"""

    if side.upper() == "BUY":
        # ສຳລັບ order BUY ໃຫ້ໃຊ້ລາຄາ ASK
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # ສຳລັບ order SELL ໃຫ້ໃຊ້ລາຄາ BID
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 ອ່ານຕໍ່

* [symbol_info_integer](./symbol_info_integer.md) - ອ່ານ property ປະເພດ integer
* [symbol_info_string](./symbol_info_string.md) - ອ່ານ property string
* [symbol_params_many](./symbol_params_many.md) - ອ່ານ parameters ຂອງ symbol ທັງໝົດໃນຄັ້ງດຽວ

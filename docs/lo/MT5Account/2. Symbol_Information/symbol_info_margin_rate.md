# ອ່ານອັດຕາ margin ຂອງ symbol

> **Request:** ອ່ານອັດຕາ margin ຂອງ symbol ແລະ order type.

**ຂໍ້ມູນ API:**

* **Low-level API:** `MT5Account.symbol_info_margin_rate(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.MarketInfo`
* **ຄຳນິຍາມ proto:** `SymbolInfoMarginRate` (ກຳນົດໄວ້ໃນ `mt5-term-api-market-info.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.MarketInfo`
* **method:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **Low-level client (ສ້າງອັດຕະໂນມັດ):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 ສາລະສຳຄັນ

* **method ນີ້ເຮັດຫຍັງ.** ອ່ານອັດຕາ margin ເບື້ອງຕົ້ນ ແລະອັດຕາສຳລັບຮັກສາ position ຂອງ symbol ແລະ order type ທີ່ລະບຸ.
* **ໃຊ້ເພື່ອຫຍັງ.** ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້ກ່ອນສົ່ງ order ແລະເຂົ້າໃຈເງື່ອນໄຂ leverage.
* **ໃຊ້ເມື່ອໃດ.** ໃຊ້ກ່ອນຊື້ຂາຍເພື່ອປະເມີນ margin ທີ່ຕ້ອງໃຊ້ ໂດຍສະເພາະເມື່ອໃຊ້ order type ຕ່າງກັນ (BUY/SELL).

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອກວດ margin ທີ່ຕ້ອງໃຊ້:

* ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້ກ່ອນເປີດ position
* ທຳຄວາມເຂົ້າໃຈວ່າ margin ຂອງ order BUY ແລະ SELL ແຕກຕ່າງກັນແນວໃດ
* ປະເມີນຜົນຂອງ leverage ຕໍ່ margin
* ກວດວ່າມີ margin ພຽງພໍກ່ອນຊື້ຂາຍ
* ປຽບທຽບ margin ທີ່ຕ້ອງໃຊ້ໃນແຕ່ລະ symbol
* ວາງແຜນຂະໜາດ position ຕາມ margin ທີ່ມີ

---

## 📚 ຄູ່ມືລະອຽດ

ເບິ່ງຄຳອະທິບາຍແຕ່ລະແຖວພ້ອມຕົວຢ່າງທີ່:
**-> [symbol_info_margin_rate - ວິທີໃຊ້ງານ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## ວິທີເອີ້ນ method

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**Request:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**Reply:**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຄຳອະທິບາຍ |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (ຕ້ອງລະບຸ)         | ຊື່ symbol                           |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | ປະເພດ order (BUY, SELL ແລະອື່ນໆ)          |
| `deadline`    | `datetime` (ບໍ່ບັງຄັບ)   | ເວລາສິ້ນສຸດການລໍຖ້າ gRPC call (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ບໍ່ບັງຄັບ) | Event ສຳລັບຢຸດການເຮັດວຽກ |

---

## ⬆️ ຜົນທີ່ສົ່ງກັບ

| ຟິວ | ປະເພດ | ປະເພດ Python | ຄຳອະທິບາຍ |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | ອັດຕາ margin ເບື້ອງຕົ້ນ             |
| `maintenance_margin_rate` | `double` | `float`     | ອັດຕາ margin ສຳລັບຮັກສາ position         |

**ຄ່າທີ່ສົ່ງກັບ:** method ສົ່ງກັບ `SymbolInfoMarginRateData` object with margin rate fields.

---

## 🧱 enum ທີ່ກ່ຽວຂ້ອງ (ຈາກ proto)

> **ໝາຍເຫດ:** ໃນ Python code ໃຫ້ໃຊ້ path ເຕັມຂອງ enum ຈາກ module market_info.

### `ENUM_ORDER_TYPE`

ກຳນົດໄວ້ໃນ `mt5-term-api-market-info.proto`.

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | market order ຝັ່ງ BUY |
| `ORDER_TYPE_SELL` | 1 | market order ຝັ່ງ SELL |
| `ORDER_TYPE_BUY_LIMIT` | 2 | pending order ແບບ BUY LIMIT |
| `ORDER_TYPE_SELL_LIMIT` | 3 | pending order ແບບ SELL LIMIT |
| `ORDER_TYPE_BUY_STOP` | 4 | pending order ແບບ BUY STOP |
| `ORDER_TYPE_SELL_STOP` | 5 | pending order ແບບ SELL STOP |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | pending order ແບບ BUY STOP LIMIT |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | pending order ແບບ SELL STOP LIMIT |
| `ORDER_TYPE_CLOSE_BY` | 8 | ປິດ position ດ້ວຍ order ຝັ່ງກົງກັນຂ້າມ |

**ຕົວຢ່າງການໃຊ້ໃນ Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ອ່ານອັດຕາ margin ສຳລັບ order BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"ອັດຕາ margin ເບື້ອງຕົ້ນ: {rates.initial_margin_rate}")
print(f"ອັດຕາ margin ສຳລັບຮັກສາ position: {rates.maintenance_margin_rate}")
```

---

## 🧩 ໝາຍເຫດແລະຄຳແນະນຳ

* **ການເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** ມີການປ້ອງກັນ gRPC errors ຊົ່ວຄາວໃນຕົວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect`.
* **Timeout ເລີ່ມຕົ້ນ:** ຖ້າ `deadline` ເປັນ `None` method ຈະລໍຖ້າໄປເລື້ອຍໆ ຫຼືຈົນກວ່າ server ຈະ timeout.
* **ຄວາມໝາຍຂອງອັດຕາ margin:**
  - **ອັດຕາ margin ເບື້ອງຕົ້ນ:** ອັດຕາທີ່ໃຊ້ເມື່ອເປີດ position (ນຳໄປຄູນກັບມູນຄ່າສັນຍາ)
  - **ອັດຕາ margin ສຳລັບຮັກສາ position:** ອັດຕາທີ່ໃຊ້ເພື່ອຮັກສາ position ທີ່ເປີດຢູ່
* **ຄວາມຕ່າງຂອງອັດຕາ:** order BUY ແລະ SELL ຂອງ symbol ດຽວກັນອາດມີອັດຕາ margin ຕ່າງກັນ.
* **ບັນຊີ hedge:** ໃນບັນຊີ hedge ອັດຕາ margin ຂອງ BUY ແລະ SELL ສ່ວນໃຫຍ່ຈະເທົ່າກັນ.
* **ບັນຊີ netting:** ໃນບັນຊີ netting ການຄຳນວນ margin ອາດແຕກຕ່າງກັນຕາມທິດທາງຂອງ position.
* **ການຄຳນວນ:** margin ທີ່ຕ້ອງໃຊ້ = (ຂະໜາດສັນຍາ × Volume × ລາຄາ) × ອັດຕາ Margin
* **ການຈັດການ UUID:** ຖ້າບໍ່ໄດ້ລະບຸ UUID ຂອງ terminal instance, server ຈະສ້າງໃຫ້ອັດຕະໂນມັດ. 
  ຖ້າຕ້ອງການກຳນົດເອງ (ເຊັ່ນ ໃນກໍລະນີ streaming) ໃຫ້ສົ່ງ `id_=uuid4()` ເຂົ້າ constructor.
  
---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ອ່ານອັດຕາ margin ສຳລັບ BUY order

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ອ່ານອັດຕາ margin ສຳລັບ order BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"BUY ອັດຕາ margin ຂອງ order:")
print(f"  ເບື້ອງຕົ້ນ: {rates.initial_margin_rate}")
print(f"  ສຳລັບຮັກສາ position: {rates.maintenance_margin_rate}")
```

### 2) ປຽບທຽບອັດຕາ margin ຂອງ BUY ແລະ SELL

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ອ່ານອັດຕາ margin ຂອງ BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# ອ່ານອັດຕາ margin ຂອງ SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"ອັດຕາ margin ຂອງ XAUUSD:")
print(f"  BUY  - ເບື້ອງຕົ້ນ: {buy_rates.initial_margin_rate}, ສຳລັບຮັກສາ position: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - ເບື້ອງຕົ້ນ: {sell_rates.initial_margin_rate}, ສຳລັບຮັກສາ position: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  ອັດຕາ margin ທັງສອງທິດທາງເທົ່າກັນ (ບັນຊີ hedge)")
else:
    print("  ອັດຕາ margin ຕ່າງກັນ (ກວດປະເພດບັນຊີ)")
```

### 3) ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້ກ່ອນຊື້ຂາຍ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້ເພື່ອເປີດ position"""

    # ອ່ານອັດຕາ margin
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # ອ່ານຂະໜາດສັນຍາ
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # ອ່ານລາຄາປັດຈຸບັນ (ASK ສຳລັບ BUY, BID ສຳລັບ SELL)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # ຄຳນວນ margin
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# ວິທີໃຊ້
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"margin ທີ່ຕ້ອງໃຊ້ສຳລັບ EURUSD BUY ຂະໜາດ 1.0 lot: ${margin:.2f}")
```

### 4) ກວດວ່າມີ margin ພຽງພໍຫຼືບໍ່

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """ກວດວ່າບັນຊີມີ margin ພໍເປີດ position ຫຼືບໍ່"""

    # ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້ (ຈາກຕົວຢ່າງກ່ອນໜ້າ)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # ອ່ານ free margin
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # ກວດວ່າພຽງພໍຫຼືບໍ່
    if free_margin >= required_margin:
        print(f"[OK] margin ພຽງພໍ:")
        print(f"  ຕ້ອງໃຊ້: ${required_margin:.2f}")
        print(f"  ມີຢູ່: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] margin ບໍ່ພຽງພໍ:")
        print(f"  ຕ້ອງໃຊ້: ${required_margin:.2f}")
        print(f"  ມີຢູ່: ${free_margin:.2f}")
        print(f"  ຂາດ: ${required_margin - free_margin:.2f}")
        return False

# ວິທີໃຊ້
if await can_open_position(account, "EURUSD", 2.0):
    print("ຕາມການປະເມີນນີ້ ບັນຊີມີ free margin ພໍເປີດ position ຂະໜາດ 2.0 lot")
```

### 5) ອ່ານອັດຕາ margin ພ້ອມ timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# ກຳນົດ deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"ອ່ານອັດຕາ margin ແລ້ວ: {rates.initial_margin_rate}")
except Exception as e:
    print(f"ໝົດເວລາລໍຖ້າ ຫຼື error: {e}")
```

### 6) ປຽບທຽບ margin ທີ່ຕ້ອງໃຊ້ຂອງແຕ່ລະ symbol

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """ປຽບທຽບ margin ທີ່ຕ້ອງໃຊ້ຂອງຫຼາຍ symbol"""

    print(f"{'Symbol':<10} {'ອັດຕາເບື້ອງຕົ້ນ':<15} {'ອັດຕາຮັກສາ position':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} error: {e}")

# ວິທີໃຊ້
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 ອ່ານຕໍ່

* [symbol_info_double](./symbol_info_double.md) - ອ່ານ property double ຂອງ symbol (ຂະໜາດສັນຍາ, ລາຄາ)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - ຄຳນວນ margin ຕາມພາຣາມິເຕີຂອງ order
* [account_info_double](../1. Account_Information/account_info_double.md) - ອ່ານຂໍ້ມູນ margin ຂອງບັນຊີ

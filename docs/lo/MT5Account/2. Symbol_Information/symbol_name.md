# ອ່ານຊື່ symbol ຕາມ index

> **Request:** ອ່ານຊື່ symbol ຕາມຕຳແໜ່ງ index.

**ຂໍ້ມູນ API:**

* **Low-level API:** `MT5Account.symbol_name(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.MarketInfo`
* **ຄຳນິຍາມ proto:** `SymbolName` (ກຳນົດໄວ້ໃນ `mt5-term-api-market-info.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.MarketInfo`
* **method:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **Low-level client (ສ້າງອັດຕະໂນມັດ):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 ສາລະສຳຄັນ

* **method ນີ້ເຮັດຫຍັງ.** ອ່ານຊື່ symbol ຈາກລຳດັບ index ໃນລາຍຊື່ symbol.
* **ໃຊ້ເພື່ອຫຍັງ.** ໄລ່ອ່ານລາຍຊື່ symbol ຕາມລຳດັບ ແລະວົນຜ່ານ symbol ທີ່ມີຢູ່ດ້ວຍ code.
* **ໃຊ້ເມື່ອໃດ.** ໃຊ້ຄູ່ກັບ `symbols_total()` ເພື່ອວົນຜ່ານ symbol ທັງໝົດ ຫຼື symbol ໃນ Market Watch.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອໄລ່ລາຍຊື່ symbol:

* ໄລ່ຄົບທຸກ symbol ທີ່ມີ
* ອ່ານ symbol ໃນ Market Watch ຕາມລຳດັບຕຳແໜ່ງ
* ສ້າງລາຍຊື່ symbol ຜ່ານ code
* ສ້າງ UI ສຳລັບເລືອກ symbol
* ຄົ້ນຫາເຄື່ອງມືຊື້ຂາຍທີ່ມີ
* ຈັບຄູ່ລຳດັບ index ກັບຊື່ symbol

---

## 📚 ຄູ່ມືລະອຽດ

ເບິ່ງຄຳອະທິບາຍແຕ່ລະແຖວພ້ອມຕົວຢ່າງທີ່:
**-> [symbol_name - ວິທີໃຊ້ງານ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## ວິທີເອີ້ນ method

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**Request:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**Reply:**

```protobuf
message SymbolNameReply {
  oneof response {
    SymbolNameData data = 1;
    Error error = 2;
  }
}

message SymbolNameData {
  string name = 1;
}
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຄຳອະທິບາຍ |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (ຕ້ອງລະບຸ)        | index ຂອງ symbol (ເລີ່ມນັບຈາກ 0)                |
| `selected`    | `bool` (ຕ້ອງລະບຸ)       | True = ສະເພາະ symbol ໃນ Market Watch, False = symbol ທັງໝົດທີ່ມີ |
| `deadline`    | `datetime` (ບໍ່ບັງຄັບ)   | ເວລາສິ້ນສຸດການລໍຖ້າ gRPC call (UTC datetime)               |
| `cancellation_event` | `asyncio.Event` (ບໍ່ບັງຄັບ) | Event ສຳລັບຢຸດການເຮັດວຽກ                    |

---

## ⬆️ ຜົນທີ່ສົ່ງກັບ

| ຟິວ | Type | Python Type | ຄຳອະທິບາຍ |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | ຊື່ symbol at the specified index |

**ຄ່າທີ່ສົ່ງກັບ:** method ສົ່ງ object `SymbolNameData` ທີ່ມີ field `name` ເປັນຊື່ symbol.

---

## 🧩 ໝາຍເຫດແລະຄຳແນະນຳ

* **ການເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** ມີການປ້ອງກັນ gRPC errors ຊົ່ວຄາວໃນຕົວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect`.
* **ເວລາລໍຖ້າເລີ່ມຕົ້ນ:** ຖ້າ `deadline` ເປັນ `None` method ຈະລໍຖ້າໄປເລື້ອຍໆ ຫຼືຈົນກວ່າ server ຈະ timeout.
* **ອ່ານຄ່າ:** object ທີ່ສົ່ງກັບມີ field `.name` ທີ່ເກັບຊື່ symbol ເປັນ string.
* **ຊ່ວງ index:** index ທີ່ໃຊ້ໄດ້ມີຄ່າຕັ້ງແຕ່ 0 ຫາ `symbols_total() - 1`. ຖ້າ index ຢູ່ນອກຊ່ວງ method ຈະເກີດ error.
* **symbol ທີ່ເລືອກ ແລະ symbol ທັງໝົດ:** ໃຊ້ `selected=True` ສຳລັບ symbol ໃນ Market Watch ແລະ `selected=False` ສຳລັບ symbol ທັງໝົດຂອງ broker.
* **ລຳດັບ symbol:** ລຳດັບ symbol ອາດປ່ຽນລະຫວ່າງການເອີ້ນແຕ່ລະຄັ້ງ ຖ້າມີການແກ້ໄຂ Market Watch.
* **index ເລີ່ມນັບຈາກສູນ:** symbol ລາຍການທຳອິດຢູ່ index 0 ບໍ່ແມ່ນ 1.
* **ໃຊ້ຄູ່ກັບ symbols_total:** ໃຫ້ເອີ້ນ `symbols_total()` ກ່ອນສະເໝີ ເພື່ອຮູ້ຊ່ວງ index ທີ່ໃຊ້ໄດ້.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ອ່ານ symbol ທັງໝົດໃນ Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """ອ່ານລາຍຊື່ symbol ທັງໝົດໃນ Market Watch"""

    # ອ່ານຈຳນວນ symbol ໃນ Market Watch
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"ພົບ symbol {total} ລາຍການໃນ Market Watch")

    # ໄລ່ອ່ານແລະເກັບຊື່ symbol ທັງໝົດ
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# ວິທີໃຊ້
mw_symbols = await get_all_market_watch_symbols(account)
print(f"symbol ໃນ Market Watch: {mw_symbols}")
```

### 2) ອ່ານ symbol ທັງໝົດທີ່ broker ມີ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """ອ່ານລາຍຊື່ symbol ທັງໝົດທີ່ broker ມີ"""

    # ອ່ານຈຳນວນ symbol ທັງໝົດ
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"broker ມີ symbol ທັງໝົດ {total} ລາຍການ")

    # ໄລ່ອ່ານແລະເກັບຊື່ symbol ທັງໝົດ
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# ວິທີໃຊ້
all_symbols = await get_all_broker_symbols(account)
print(f"ມີ symbol ທັງໝົດ {len(all_symbols)} ລາຍການ")
```

### 3) ສະແດງ symbol 10 ລາຍການທຳອິດໃນ Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """ສະແດງ symbol N ລາຍການທຳອິດໃນ Market Watch"""

    print(f"symbol {count} ລາຍການທຳອິດໃນ Market Watch:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
    print(f"[ERROR] index {i}: {e}")
            break

# ວິທີໃຊ້
await print_first_symbols(account, count=10)
```

### 4) ຊອກຫາ symbol ທີ່ກົງກັບຮູບແບບທີ່ກຳນົດ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """ຊອກຫາ symbol ທີ່ກົງກັບຮູບແບບຂໍ້ຄວາມ"""

    # ອ່ານຈຳນວນທັງໝົດ
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # ຄົ້ນຫາ symbol ທີ່ກົງກັນ
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# ວິທີໃຊ້
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"ພົບ symbol {len(usd_symbols)} ລາຍການທີ່ມີ 'USD': {usd_symbols}")
```

### 5) ປຽບທຽບ symbol ໃນ Market Watch ກັບ symbol ທັງໝົດ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """ປຽບທຽບ symbol ໃນ Market Watch ກັບ symbol ທັງໝົດທີ່ມີ"""

    # ອ່ານ symbol ໃນ Market Watch
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # ອ່ານ symbol ທັງໝົດຈາກ broker
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"ສະຖິຕິ symbol:")
    print(f"  Market Watch: {mw_total} symbol")
    print(f"  ມີຈາກ broker: {all_total} symbol")
    print(f"  ບໍ່ຢູ່ໃນ Market Watch: {all_total - mw_total} symbol")

# ວິທີໃຊ້
await compare_symbol_lists(account)
```

### 6) ອ່ານ symbol ໂດຍຈັດການ error-handling

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """ອ່ານ symbol ໂດຍຈັດການ error ໃຫ້ຮອບຄອບ"""

    symbols = []

    try:
        # ອ່ານຈຳນວນທັງໝົດ
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # ໄລ່ລາຍການພ້ອມຈັດການ error
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"ເກີດ error ໃນການອ່ານ symbol ທີ່ index {i}: {e}")
                # ດຳເນີນຕໍ່ກັບ symbol ລາຍການຕໍ່ໄປ
                continue

        print(f"ອ່ານ symbol ສຳເລັດ {len(symbols)} ຈາກທັງໝົດ {total} ລາຍການ")

    except Exception as e:
        print(f"ເກີດ error ໃນການອ່ານຈຳນວນ symbol: {e}")

    return symbols

# ວິທີໃຊ້
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) ອ່ານຊື່ symbol ໂດຍກຳນົດ timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# ກຳນົດ deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"symbol ລາຍການທຳອິດ: {symbol_data.name}")
except Exception as e:
    print(f"ໝົດເວລາລໍຖ້າ ຫຼື error: {e}")
```

### 8) ສ້າງ dictionary ຂອງ symbol ພ້ອມ metadata

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """ສ້າງ dictionary ຈັບຄູ່ index ກັບຂໍ້ມູນ symbol"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # ອ່ານຂໍ້ມູນເພີ່ມ
        digits_data = await account.symbol_info_integer(
            symbol=symbol_name,
            property=market_info_pb2.SYMBOL_DIGITS
        )

        symbol_dict[i] = {
            'name': symbol_name,
            'index': i,
            'digits': digits_data.value
        }

    return symbol_dict

# ວິທີໃຊ້
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (digits={info['digits']})")
```

---

## 📚 ອ່ານຕໍ່

* [symbols_total](./symbols_total.md) - ອ່ານຈຳນວນ symbol ທັງໝົດ (ໃຫ້ເອີ້ນກ່ອນໃຊ້ `symbol_name`)
* [symbol_exist](./symbol_exist.md) - ກວດວ່າມີ symbol ທີ່ລະບຸຫຼືບໍ່
* [symbol_select](./symbol_select.md) - ເພີ່ມຫຼືເອົາ symbol ອອກຈາກ Market Watch

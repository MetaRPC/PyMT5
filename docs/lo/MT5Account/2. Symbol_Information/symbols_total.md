# ອ່ານຈຳນວນ symbol ທັງໝົດ

> **Request:** ອ່ານຈຳນວນ symbol ທັງໝົດທີ່ມີໃນແພລດຟອມຊື້ຂາຍ.

**ຂໍ້ມູນ API:**

* **Low-level API:** `MT5Account.symbols_total(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.MarketInfo`
* **ຄຳນິຍາມ proto:** `SymbolsTotal` (ກຳນົດໄວ້ໃນ `mt5-term-api-market-info.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.MarketInfo`
* **method:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **Low-level client (ສ້າງອັດຕະໂນມັດ):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 ສາລະສຳຄັນ

* **method ນີ້ເຮັດຫຍັງ.** ອ່ານຈຳນວນ symbol ທັງໝົດທີ່ມີໃນແພລດຟອມ.
* **ໃຊ້ເພື່ອຫຍັງ.** ກວດຈຳນວນ symbol ທີ່ມີ ທັງຈຳນວນທັງໝົດ ຫຼືສະເພາະ symbol ໃນ Market Watch.
* **ໃຊ້ເມື່ອໃດ.** ໃຊ້ເພື່ອນັບຈຳນວນ symbol ແບບໄວ. ຖ້າຈະໄລ່ອ່ານ symbol ທັງລາຍຊື່ ຄວນໃຊ້ `symbol_params_many()` ເຊິ່ງເອີ້ນພຽງຄັ້ງດຽວ ແທນການເອີ້ນ `symbol_name()` ຫຼາຍຄັ້ງ.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອນັບຈຳນວນ symbol:

* ກວດຈຳນວນ symbol ທັງໝົດໃນແພລດຟອມ
* ນັບຈຳນວນ symbol ໃນ Market Watch
* ກວດວ່າ symbol ພ້ອມໃຊ້ງານຫຼືບໍ່
* ກວດແບບໄວກ່ອນໄລ່ອ່ານລາຍຊື່ symbol
* ຕິດຕາມການປ່ຽນແປງໃນລາຍຊື່ symbol

---

## 📚 ຄູ່ມືລະອຽດ

ເບິ່ງຄຳອະທິບາຍແຕ່ລະແຖວພ້ອມຕົວຢ່າງທີ່:
**-> [symbols_total - ວິທີໃຊ້ງານ](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## ວິທີເອີ້ນ method

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**Request:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**Reply:**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**ການຈັບຄູ່ parameter:**
- Python parameter `selected_only` ຈະເຊື່ອມກັບ field `mode` ໃນ protobuf

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຄຳອະທິບາຍ |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (ຕ້ອງລະບຸ)     | True = ນັບສະເພາະ symbol ໃນ Market Watch, False = ນັບທັງໝົດ |
| `deadline`    | `datetime` (ບໍ່ບັງຄັບ)   | ເວລາສິ້ນສຸດການລໍຖ້າ gRPC call (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (ບໍ່ບັງຄັບ) | Event ສຳລັບຢຸດການເຮັດວຽກ                    |

**ວິທີໃຊ້:**

```python
from datetime import datetime, timedelta

# ອ່ານຈຳນວນ symbol ທັງໝົດ
data = await account.symbols_total(selected_only=False)

  # ນັບສະເພາະ symbol ໃນ Market Watch
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ ຜົນທີ່ສົ່ງກັບ - `SymbolsTotalData`

| ຟິວ | ປະເພດ | ປະເພດ Python | ຄຳອະທິບາຍ |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | ຈຳນວນ symbol ທັງໝົດ                          |

**ຄ່າທີ່ສົ່ງກັບ:** method ສົ່ງ object `SymbolsTotalData` ທີ່ມີ field `total`.

---

## 🧱 enum ທີ່ກ່ຽວຂ້ອງ (ຈາກ proto)

method ນີ້ບໍ່ໄດ້ໃຊ້ enums.

---

## 🧩 ໝາຍເຫດແລະຄຳແນະນຳ

* **ການເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** ມີການປ້ອງກັນ gRPC errors ຊົ່ວຄາວໃນຕົວ.
* **Market Watch ທຽບກັບທັງໝົດ:** `selected_only=True` ຈະນັບສະເພາະ symbol ທີ່ສະແດງໃນ Market Watch, ສ່ວນ `False` ຈະນັບ symbol ທັງໝົດທີ່ມີ.
* **ຕ້ອງເຊື່ອມຕໍ່ກ່ອນ:** ເອີ້ນ `connect_by_host_port()` ຫຼື `connect_by_server_name()` ກ່ອນ.
* **ໃຊ້ງານພ້ອມກັນໄດ້:** ເອີ້ນໃຊ້ພ້ອມກັນຈາກຫຼາຍ asyncio tasks ໄດ້.
* **ປະສິດທິພາບ:** method ນີ້ໃຊ້ຊັບພະຍາກອນໜ້ອຍ ຈຶ່ງເອີ້ນເພື່ອກວດກ່ອນເຮັດວຽກໄດ້ຕາມຕ້ອງການ.
* **ປະເພດຄ່າທີ່ສົ່ງກັບ:** method ສົ່ງກັບ `SymbolsTotalData` protobuf object (Python type matches field types).

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ອ່ານຈຳນວນ symbol ທັງໝົດ

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # ອ່ານຈຳນວນ symbol ທັງໝົດ
        data_all = await account.symbols_total(selected_only=False)
        print(f"ຈຳນວນ symbol ທັງໝົດທີ່ມີ: {data_all.total}")

        # ນັບ symbol ໃນ Market Watch
        data_mw = await account.symbols_total(selected_only=True)
        print(f"ຈຳນວນ symbol ໃນ Market Watch: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ປຽບທຽບ symbol ໃນ Market Watch ກັບ symbol ທັງໝົດ

```python
async def compare_symbol_counts(account: MT5Account):
    """ປຽບທຽບ symbol ໃນ Market Watch ກັບ symbol ທັງໝົດທີ່ມີ"""
    # ອ່ານຈຳນວນ
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nສະຖິຕິ symbol:")
    print(f"  ທີ່ມີທັງໝົດ: {all_symbols.total}")
    print(f"  ໃນ Market Watch: {mw_symbols.total}")
    print(f"  ບໍ່ຢູ່ໃນ Market Watch: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# ວິທີໃຊ້:
stats = await compare_symbol_counts(account)
```

### 3) ກວດວ່າມີ symbol ພ້ອມໃຊ້ຫຼືບໍ່

```python
async def has_symbols(account: MT5Account) -> bool:
    """ກວດວ່າມີ symbol ພ້ອມໃຊ້ຫຼືບໍ່"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] ມີ symbol ພ້ອມໃຊ້ {data.total} ລາຍການ")
        return True
    else:
        print("[WARNING] ບໍ່ມີ symbol ທີ່ພ້ອມໃຊ້")
        return False

# ວິທີໃຊ້:
if await has_symbols(account):
    print("ພ້ອມຊື້ຂາຍ")
```

### 4) ຕິດຕາມການປ່ຽນແປງຈຳນວນ symbol

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """ຕິດຕາມການປ່ຽນແປງຈຳນວນ symbol"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] ເພີ່ມ symbol ເຂົ້າ Market Watch ແລ້ວ, ລວມ {count} ລາຍການ")
                else:
                    print(f"[-] ເອົາ symbol ອອກຈາກ Market Watch ແລ້ວ, ເຫຼືອ {count} ລາຍການ")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} symbol")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# ວິທີໃຊ້:
# await monitor_symbol_count(account, interval=60.0) ຕົວຢ່າງການເອີ້ນໃຊ້
```

### 5) ກວດກ່ອນໄລ່ອ່ານລາຍຊື່

```python
async def iterate_symbols_safe(account: MT5Account):
    """ໄລ່ອ່ານລາຍຊື່ symbol ໂດຍກວດຄວາມພ້ອມກ່ອນ"""
    # ກວດຈຳນວນກ່ອນ
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] ບໍ່ມີ symbol ໃນ Market Watch")
        return []

    print(f"[OK] ພົບ symbol {data.total} ລາຍການ")

    # ຕອນນີ້ສາມາດໄລ່ອ່ານລາຍຊື່ໄດ້
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# ວິທີໃຊ້:
symbols = await iterate_symbols_safe(account)
print(f"ລາຍຊື່ symbol: {symbols}")
```

### 6) ຄຳນວນການໃຊ້ Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """ຄຳນວນສະຖິຕິການໃຊ້ Market Watch"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nການໃຊ້ Market Watch:")
    print(f"  ໃຊ້ {used} ຈາກ {total} symbol ({usage_pct:.1f}%)")

    return result

# ວິທີໃຊ້:
usage = await calculate_mw_usage(account)
```

### 7) ລໍຖ້າໃຫ້ symbol ໂຫຼດສຳເລັດ

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """ລໍຖ້າຈົນກວ່າຈະມີ symbol ຄົບຕາມຈຳນວນຂັ້ນຕ່ຳ"""
    import time
    start_time = time.time()

    print(f"ກຳລັງລໍໃຫ້ມີ symbol ຢ່າງໜ້ອຍ {min_symbols} ລາຍການ...")

    while True:
        # ກວດ timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"ໝົດເວລາລໍຖ້າ: ໂຫຼດ symbol ບໍ່ສຳເລັດພາຍໃນ {timeout_seconds}s")

        # ກວດຈຳນວນ symbol
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] ໂຫຼດ symbol ແລ້ວ {count} ລາຍການ")
            return count

        print(f"[INFO] ກຳລັງລໍ... ({count} symbol)")
        await asyncio.sleep(check_interval)

# ວິທີໃຊ້:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) ບັນທຶກສະຖິຕິຂອງ symbol

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """ບັນທຶກສະຖິຕິ symbol ແບບຄົບຖ້ວນ"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("ສະຖິຕິ SYMBOL")
    logging.info("=" * 60)
    logging.info(f"ຈຳນວນ symbol ທີ່ມີທັງໝົດ: {all_data.total}")
    logging.info(f"symbol ໃນ Market Watch: {mw_data.total}")
    logging.info(f"symbol ທີ່ເຊື່ອງຢູ່: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# ວິທີໃຊ້:
await log_symbol_statistics(account)
```

---

## ຮູບແບບການໃຊ້ທົ່ວໄປ

### ກວດຈຳນວນແບບໄວ

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """ອ່ານຈຳນວນ symbol ໃນ Market Watch"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### ກວດວ່າໂຫຼດ symbol ແລ້ວ

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """ກວດວ່າໂຫຼດ symbol ແລ້ວຫຼືຍັງ"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 ອ່ານຕໍ່

* [symbol_params_many](./symbol_params_many.md) - ອ່ານ parameters ຄົບຖ້ວນຂອງ symbol ທັງໝົດ (ແນະນຳເມື່ອໄລ່ອ່ານລາຍຊື່)
* [symbol_name](./symbol_name.md) - ອ່ານຊື່ symbol ຕາມ index
* [symbol_exist](./symbol_exist.md) - ກວດວ່າມີ symbol ທີ່ລະບຸຫຼືບໍ່
* [symbol_select](./symbol_select.md) - ເພີ່ມຫຼືເອົາ symbol ອອກຈາກ Market Watch

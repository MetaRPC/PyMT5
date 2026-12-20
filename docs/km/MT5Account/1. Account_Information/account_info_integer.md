# យកលក្ខណៈ integer របស់គណនី

> **ស្នើ៖** លក្ខណៈគណនីប្រភេទ integer ជាក់លាក់ ពី terminal **MT5** ដោយប្រើលេខសម្គាល់លក្ខណៈ។

**ព័ត៌មាន API៖**

* **API កម្រិតទាប៖** `MT5Account.account_info_integer(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.AccountInformation`
* **និយមន័យ proto៖** `AccountInfoInteger` (កំណត់ក្នុង `mt5-term-api-account-information.proto`)

### RPC

* **សេវា៖** `mt5_term_api.AccountInformation`
* **វិធី៖** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **client កម្រិតទាប (បង្កើតរួច)៖** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី។** យកលក្ខណៈគណនីប្រភេទ integer ជាក់លាក់ តាម ID (login, leverage, trade mode ។ល។)។
* **ហេតុអ្វីត្រូវការ។** យកការកំណត់គណនីម្តងមួយ ដោយមិនទាញទិន្នន័យទាំងអស់។ មានប្រយោជន៍សម្រាប់ពិនិត្យការកំណត់។
* **ពេលណាគួរប្រើ។** ប្រើ `account_summary()` ពេលត្រូវការលក្ខណៈច្រើន។ ប្រើវិធីនេះពេលសួរលក្ខណៈតែមួយ។

---

## 🎯 គោលបំណង

ប្រើវា ដើម្បីសួរលក្ខណៈ integer ជាក់លាក់របស់គណនី៖

* យកលេខ login គណនី
* ពិនិត្យ leverage គណនី
* ផ្ទៀងសិទ្ធិ trading (trading អនុញ្ញាត, Expert Advisor អនុញ្ញាត)
* ពិនិត្យ trade mode គណនី (demo/ពិត/ប្រកួត)
* យកដែនកំណត់ pending order អតិបរមា
* ផ្ទៀងរបៀបគណនា margin
* ពិនិត្យការកំណត់ FIFO close និង hedge

---

## 📚 មេរៀន

សម្រាប់ការពន្យល់លម្អិតម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ មើល៖
**-> [account_info_integer - របៀបដំណើរការ](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## ហត្ថលេខាវិធី

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**សារស្នើ៖**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**សារឆ្លើយ៖**

```protobuf
message AccountInfoIntegerReply {
  oneof response {
    AccountInfoIntegerData data = 1;
    Error error = 2;
  }
}

message AccountInfoIntegerData {
  int64 requested_value = 1;
}
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | លេខសម្គាល់លក្ខណៈ បញ្ជាក់ថាត្រូវយកលក្ខណៈមួយណា |
| `deadline`    | `datetime` (ស្រេចចិត្ត)             | deadline សម្រាប់ការហៅ gRPC (datetime UTC)              |
| `cancellation_event` | `asyncio.Event` (ស្រេចចិត្ត) | event សម្រាប់បោះបង់ប្រតិបត្តិការ                           |

**ជម្រើស deadline៖**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. With deadline (recommended)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. With cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. No deadline (uses default timeout if configured)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ លទ្ធផល

| វាល             | ប្រភេទ    | ប្រភេទ Python | ការពិពណ៌នា                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | តម្លៃនៃលក្ខណៈគណនីដែលបានស្នើ      |

**តម្លៃត្រឡប់៖** វិធីនេះត្រឡប់ `int` ផ្ទាល់ (យកពី `AccountInfoIntegerData.requested_value`)។

---

## 🧱 enum ពាក់ព័ន្ធ (ពី proto)

> **កំណត់សម្គាល់៖** តារាងបង្ហាញឈ្មោះថេរបែបសង្ខេប ដើម្បីងាយអាន។
> ក្នុងកូដ Python អ្នកប្រើបានទាំងទម្រង់ពេញ និងទម្រង់ខ្លី៖
>
> **ទម្រង់ពេញ៖** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **ទម្រង់ខ្លី៖** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> ទម្រង់ទាំងពីរប្រើបានក្នុង protobuf Python។ យើងណែនាំ **ទម្រង់ខ្លី** ព្រោះសាមញ្ញ។

### `AccountInfoIntegerPropertyType`

កំណត់ក្នុង `mt5-term-api-account-information.proto`។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | លេខគណនី |
| `ACCOUNT_TRADE_MODE` | 1 | trade mode គណនី (demo/ពិត/ប្រកួត) |
| `ACCOUNT_LEVERAGE` | 2 | leverage គណនី |
| `ACCOUNT_LIMIT_ORDERS` | 3 | ចំនួន pending order សកម្មអតិបរមាដែលអនុញ្ញាត |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | របៀបកំណត់ margin អប្បបរមាដែលអនុញ្ញាត |
| `ACCOUNT_TRADE_ALLOWED` | 5 | trading អនុញ្ញាតសម្រាប់គណនីបច្ចុប្បន្ន |
| `ACCOUNT_TRADE_EXPERT` | 6 | trading អនុញ្ញាតសម្រាប់ Expert Advisor |
| `ACCOUNT_MARGIN_MODE` | 7 | របៀបគណនា margin |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | ចំនួនខ្ទង់ក្រោយចុចទសភាគរបស់រូបិយប័ណ្ណគណនី |
| `ACCOUNT_FIFO_CLOSE` | 9 | ទង់ថាទីតាំងបិទបានតែតាមច្បាប់ FIFO |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | hedge ត្រូវបានអនុញ្ញាត |

**របៀបប្រើក្នុង Python៖**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Access constants directly
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# or use full enum name
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** វិធី `MT5Account` ទាំងអស់មានការការពារកំហុស gRPC បណ្តោះអាសន្ន និងភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_with_reconnect`។
* **timeout លំនាំដើម៖** បើ `deadline` ជា `None` វិធីនេះរង់ចាំមិនកំណត់ (ឬរហូតដល់ timeout របស់ server)។
* **គួរប្រើ account_summary៖** បើត្រូវការលក្ខណៈច្រើន ប្រើ `account_summary()` ជំនួស ដើម្បីកុំឱ្យមានការទៅមកច្រើនដង។
* **ត្រូវភ្ជាប់សិន៖** អ្នកត្រូវហៅ `connect_by_host_port()` ឬ `connect_by_server_name()` មុនប្រើវិធីនេះ។
* **តម្លៃ bool៖** លក្ខណៈដូច `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` ត្រឡប់ 1 (ពិត) ឬ 0 (មិនពិត)។
* **សុវត្ថិភាព thread៖** វិធី async ទាំងអស់ហៅព្រមគ្នាពី task asyncio ច្រើនបាន។
* **ការដោះស្រាយ UUID៖** UUID របស់ terminal instance ត្រូវបាន server បង្កើតស្វ័យប្រវត្តិ បើអ្នកមិនបានដាក់។
  បើចង់គ្រប់គ្រងផ្ទាល់ (ឧ. ក្នុង streaming) ដាក់ `id_=uuid4()` ទៅ constructor។

---

## 🔗 ឧទាហរណ៍

### 1) យក leverage គណនី

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Create account instance
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Connect first
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Set deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Get leverage
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"Account Leverage: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) យកលេខ login គណនី

```python
async def get_account_login(account: MT5Account) -> int:
    """Get account login number"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# Usage:
login = await get_account_login(account)
print(f"Account Login: {login}")
```

### 3) ពិនិត្យថា trading ត្រូវបានអនុញ្ញាតឬអត់

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    Check if trading is allowed for this account.

    Returns:
        True if trading is allowed, False otherwise
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # Returns 1 (true) or 0 (false)
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] Trading is allowed")
    else:
        print("[ERROR] Trading is disabled")

    return is_allowed

# Usage:
if await is_trading_allowed(account):
    # Place orders
    pass
else:
    print("Cannot trade on this account")
```

### 4) ពិនិត្យសិទ្ធិ Expert Advisor

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Check if Expert Advisors are allowed to trade"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# Usage:
if await is_ea_allowed(account):
    print("[OK] Expert Advisors can trade")
else:
    print("[ERROR] Expert Advisors are disabled")
```

### 5) យកដែនកំណត់ pending order អតិបរមា

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """Get maximum allowed number of pending orders"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# Usage:
max_orders = await get_max_pending_orders(account)
print(f"Maximum pending orders: {max_orders}")

if max_orders == 0:
    print("[WARNING] No limit on pending orders (or unlimited)")
```

### 6) ពិនិត្យប្រភេទគណនី (demo/ពិត/ប្រកួត)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    Get account trade mode.

    Returns:
        "DEMO", "CONTEST", or "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # Map to readable names
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"Account Type: {mode_name}")

    return mode_name

# Usage:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] Running on demo account")
elif account_type == "REAL":
    print("[CRITICAL] Running on real account - be careful!")
```

### 7) ពិនិត្យការកំណត់ hedge

```python
async def check_hedging_settings(account: MT5Account):
    """Check if hedging and FIFO close are enabled"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Check if hedging is allowed
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # Check FIFO close rule
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"Hedging Settings:")
    print(f"  Hedging allowed: {'Yes' if hedge_allowed else 'No'}")
    print(f"  FIFO close: {'Enabled' if fifo_close else 'Disabled'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# Usage:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] Can open opposite positions on same symbol")
else:
    print("[INFO] Cannot hedge - only netting mode")
```

---

## លំនាំធម្មតា

### ផ្ទៀងមុន trading

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    Validate account is ready for trading.

    Returns:
        True if account is ready to trade
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Check trading is allowed
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Trading is disabled on this account")
        return False

    # Check leverage is reasonable
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Invalid leverage setting")
        return False

    print(f"[OK] Account ready to trade (Leverage: 1:{leverage})")
    return True
```

### ពិនិត្យប្រភេទគណនី

```python
async def require_demo_account(account: MT5Account):
    """Ensure we're running on demo account (safety check)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] This script requires DEMO account! Current mode: {trade_mode}"
        )

    print("[OK] Confirmed: Running on DEMO account")
```

---

## 📚 មើលផងដែរ

* [account_summary](./account_summary.md) - យកលក្ខណៈគណនីទាំងអស់ក្នុងការហៅតែមួយ (ណែនាំ)
* [account_info_double](./account_info_double.md) - យកលក្ខណៈ double ជាក់លាក់របស់គណនី
* [account_info_string](./account_info_string.md) - យកលក្ខណៈ string ជាក់លាក់របស់គណនី

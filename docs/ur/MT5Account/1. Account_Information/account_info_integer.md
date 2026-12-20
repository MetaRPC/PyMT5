# اکاؤنٹ integer پراپرٹیز (`account_info_integer`)

> **درخواست:** پراپرٹی ID سے **MT5** ٹرمینل سے مخصوص integer قسم کی اکاؤنٹ پراپرٹی۔

**API کی معلومات:**

* **کم سطح کا API:** `MT5Account.account_info_integer(...)` (`package/MetaRpcMT5/mt5_account.py` میں)
* **gRPC سروس:** `mt5_term_api.AccountInformation`
* **Proto تعریف:** `AccountInfoInteger` (`mt5-term-api-account-information.proto` میں)

### RPC

* **سروس:** `mt5_term_api.AccountInformation`
* **میتھڈ:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **کم سطح کا کلائنٹ (جنریٹڈ):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 اہم نکات

* **یہ کیا ہے۔** ID سے مخصوص integer اکاؤنٹ پراپرٹی (login، leverage، trade mode، وغیرہ)۔
* **آپ کو کیوں چاہیے۔** سارا snapshot لیے بغیر ایک سیٹنگ — کنفیگریشن چیک کے لیے۔
* **کب استعمال کریں۔** متعدد پراپرٹیز کے لیے `account_summary()`؛ ایک پراپرٹی کے لیے یہ میتھڈ۔

---

## 🎯 مقصد

مخصوص integer اکاؤنٹ پراپرٹیز:

* اکاؤنٹ login نمبر
* leverage چیک
* trade mode اور trade allowed
* limit آرڈرز کی حد
* ماہرانہ مشیر (EA) ٹریڈنگ کی اجازت

---

## 📚 ٹیوٹوریل

قطار بہ قطار تفصیل اور مثالوں کے لیے دیکھیں:
**-> [account_info_integer — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## میتھڈ کا دستخط

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**درخواست کا پیغام:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**جواب کا پیغام:**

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

## 🔽 ان پُٹ

| پیرامیٹر | قسم                              | وضاحت                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | کون سی پراپرٹی لوٹانی ہے (enum) |
| `deadline`    | `datetime` (optional)             | gRPC کال کی آخری تاریخ (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | آپریشن منسوخ کرنے کا event                           |

**Deadline کے اختیارات:**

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

## ⬆️ آؤٹ پُٹ

| فیلڈ             | Type    | Python Type | وضاحت                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | درخواست کردہ اکاؤنٹ پراپرٹی کی ویلیو      |

**واپسی کی قدر:** براہِ راست `int` (`AccountInfoIntegerData.requested_value` سے)۔

---

## 🧱 متعلقہ enums (proto سے)

> **نوٹ:** The tables show simplified constant names for readability.
> Python میں مکمل یا مختصر enum دونوں چلتے ہیں:
>
> **Full format:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **Short format:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> دونوں protobuf میں درست ہیں؛ سادگی کے لیے **مختصر** فارم تجویز ہے۔

### `AccountInfoIntegerPropertyType`

بیان کردہ: `mt5-term-api-account-information.proto`.

| Constant | Value | وضاحت |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | اکاؤنٹ نمبر |
| `ACCOUNT_TRADE_MODE` | 1 | Account trade mode (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | Account leverage |
| `ACCOUNT_LIMIT_ORDERS` | 3 | Maximum allowed number of active pending orders |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | Mode for setting the minimal allowed margin |
| `ACCOUNT_TRADE_ALLOWED` | 5 | Allowed trade for the current account |
| `ACCOUNT_TRADE_EXPERT` | 6 | Allowed trade for an Expert Advisor |
| `ACCOUNT_MARGIN_MODE` | 7 | margin حساب کا mode |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | Number of digits after decimal point for account currency |
| `ACCOUNT_FIFO_CLOSE` | 9 | Flag that a position can be closed only by FIFO rule |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | Hedging is allowed |

**Python میں استعمال:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Access constants directly
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# or use full enum name
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 نوٹس اور تجاویز

* **خودکار دوبارہ کنکشن:** تمام `MT5Account` میتھڈز میں `execute_with_reconnect` کے ذریعے عارضی gRPC غلطیوں پر تحفظ۔
* **ڈیفالٹ timeout:** `deadline` اگر `None` ہو تو انتظار (یا سرور timeout تک)۔
* **account_summary ترجیح دیں:** متعدد پراپرٹیز کے لیے ایک ہی round-trip — `account_summary()`۔
* **کنکشن ضروری:** پہلے `connect_by_host_port()` یا `connect_by_server_name()` کال کریں۔
* **Boolean ویلیوز:** `TRADE_ALLOWED`، `TRADE_EXPERT`، `FIFO_CLOSE`، `HEDGE_ALLOWED` وغیرہ 1 (true) یا 0 (false) لوٹاتے ہیں۔
* **thread safety:** متعدد asyncio tasks سے بیک وقت کال محفوظ۔
* **UUID handling:** ٹرمینل instance UUID سرور خود بنا سکتا ہے؛ explicit کنٹرول کے لیے constructor میں `id_=uuid4()` پاس کریں۔

---

## 🔗 استعمال کی مثالیں

### 1) Get account leverage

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

### 2) Get account login number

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

### 3) Check if trading is allowed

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

### 4) Check Expert Advisor permissions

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

### 5) Get maximum pending orders limit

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

### 6) Check account type (demo/real/contest)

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

### 7) Check hedging settings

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

## عام پیٹرن

### Pre-trade validation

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

### Account type checker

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

## 📚 مزید دیکھیں

* [account_summary](./account_summary.md) — ایک کال میں تمام پراپرٹیز (**تجویز کردہ**)
* [account_info_double](./account_info_double.md) — مخصوص double پراپرٹیز
* [account_info_string](./account_info_string.md) — مخصوص string پراپرٹیز

# MT5Account - ព័ត៌មានគណនី - ទិដ្ឋភាពទូទៅ

> Balance, equity, margin, leverage, រូបិយប័ណ្ណ និងលក្ខណៈគណនីផ្សេងទៀត។ ប្រើទំព័រនេះដើម្បីជ្រើស API ត្រឹមត្រូវសម្រាប់អានស្ថានភាពគណនី។

## 📁 អ្វីនៅទីនេះ

* **[account_summary](./account_summary.md)** - **ព័ត៌មានគណនីទាំងអស់** ក្នុងការហៅតែមួយ (balance, equity, leverage, credit, ម៉ោង server ។ល។)។ **ណែនាំ**
* **[account_info_double](./account_info_double.md)** - **តម្លៃ double តែមួយ** ពីគណនី (balance, equity, margin, ចំណេញ, credit, កម្រិត margin ។ល។)។
* **[account_info_integer](./account_info_integer.md)** - **តម្លៃ integer តែមួយ** ពីគណនី (login, leverage, trade mode, limit order, trading អនុញ្ញាត ។ល។)។
* **[account_info_string](./account_info_string.md)** - **តម្លៃ string តែមួយ** ពីគណនី (ឈ្មោះ, server, រូបិយប័ណ្ណ, ក្រុមហ៊ុន)។

---

## 📚 មេរៀនជាជំហានៗ

ចង់បានការពន្យល់លម្អិត បំបែកកូដម្តងមួយបន្ទាត់? មើលមគ្គុទេសក៍ទាំងនេះ៖

* **[account_summary - របៀបដំណើរការ](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - របៀបដំណើរការ](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - របៀបដំណើរការ](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - របៀបដំណើរការ](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 ភាសាសាមញ្ញ

* **account_summary** - **កន្លែងតែមួយ** សម្រាប់ស្ថានភាពគណនីពេញពេលនេះ (balance, equity, leverage, រូបិយប័ណ្ណ ។ល។)។
* **account_info_double** - យក **លក្ខណៈលេខតែមួយ** ពេលអ្នកត្រូវការ balance ឬ margin ប៉ុណ្ណោះ។
* **account_info_integer** - យក **លក្ខណៈ integer តែមួយ** ដូចជាលេខ login ឬ leverage។
* **account_info_string** - យក **លក្ខណៈអក្សរតែមួយ** ដូចជាឈ្មោះគណនី ឬរូបិយប័ណ្ណ។

> គោលការណ៍ងាយៗ៖ ត្រូវការ **ស្ថានភាពពេញពេលនេះ** ប្រើ `account_summary()`។ ត្រូវការ **តម្លៃជាក់លាក់តែមួយ** ប្រើ `account_info_*` (double/integer/string)។

---

## ជ្រើសរហ័ស

| បើអ្នកត្រូវការ | ប្រើ | ត្រឡប់ | បញ្ចូលសំខាន់ |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| ស្ថានភាពគណនីពេញពេលនេះ (គ្រប់តម្លៃ) | `account_summary` | AccountSummaryData | *(គ្មាន)* |
| តម្លៃលេខតែមួយ (balance, equity, margin ។ល។) | `account_info_double` | `float` តែមួយ | enum លក្ខណៈ (BALANCE, EQUITY ។ល។) |
| តម្លៃ integer តែមួយ (login, leverage ។ល។) | `account_info_integer` | `int` តែមួយ | enum លក្ខណៈ (LOGIN, LEVERAGE ។ល។) |
| តម្លៃអក្សរតែមួយ (ឈ្មោះ, រូបិយប័ណ្ណ, server ។ល។) | `account_info_string` | `str` តែមួយ | enum លក្ខណៈ (NAME, CURRENCY ។ល។) |

---

## ℹ️ ឯកសារយោង និងចំណុចប្រុងប្រយ័ត្ន

* **កម្រិត margin** - ប្រើ `account_info_double(ACCOUNT_MARGIN_LEVEL)` ដើម្បីយកជាភាគរយ។
* **margin ទំនេរ** - ប្រើ `account_info_double(ACCOUNT_MARGIN_FREE)` សម្រាប់ margin ដែលនៅប្រើបាន។
* **account_summary** មានព័ត៌មានមូលដ្ឋាន (balance, equity, leverage)។ សម្រាប់ margin ប្រើ `account_info_double`។
* វិធី **account_info_*** ស្រាលជាង បើអ្នកត្រូវការលក្ខណៈតែមួយ។
* **រូបិយប័ណ្ណ** ប៉ះពាល់របៀបគណនាចំណេញ។ ពិនិត្យរូបិយប័ណ្ណគណនីជានិច្ច។
* **Leverage** កំណត់ margin ដែលត្រូវការ។ leverage ខ្ពស់ ត្រូវការ margin តិច។
* **Deadline/timeout** - កុំភ្លេចដាក់ deadline ឱ្យសមសម្រាប់ការហៅ async។

---

## 🟢 កូដខ្លីៗ

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# Get complete account snapshot
summary = await account.account_summary()

print(f"Balance: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"Leverage: 1:{summary.account_leverage}")
```

```python
# Get single property - account balance
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"Balance: ${balance:.2f}")
```

```python
# Get account leverage
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"Leverage: 1:{leverage}")
```

```python
# Get account currency
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"Currency: {currency}")
```

```python
# Check account health
summary = await account.account_summary()

# Get margin level (account_summary doesn't include margin, need separate call)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] Margin level critical!")
elif margin_level < 200:
    print("[WARNING] Low margin level")
else:
    print("[OK] Healthy margin level")
```

```python
# Validate account before trading
summary = await account.account_summary()

# Check if trading is allowed
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("Trading is disabled on this account")

# Check minimum balance
if summary.account_balance < 100:
    raise ValueError(f"Balance too low: ${summary.account_balance:.2f}")

print(f"[OK] Account ready to trade")
print(f"   Balance: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   Leverage: 1:{summary.account_leverage}")
```

```python
# Monitor account equity in real-time
async def monitor_equity(interval: float = 5.0):
    """Monitor equity every N seconds"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Equity: ${summary.account_equity:,.2f} | "
              f"Floating P/L: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# Get all account details for logging
async def log_account_details():
    """Log comprehensive account information"""
    summary = await account.account_summary()

    # Get additional margin info
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"ACCOUNT DETAILS")
    print(f"{'='*60}")
    print(f"Login:          #{summary.account_login}")
    print(f"Name:           {summary.account_user_name}")
    print(f"Broker:         {summary.account_company_name}")
    print(f"Mode:           {mode}")
    print(f"Currency:       {summary.account_currency}")
    print(f"Leverage:       1:{summary.account_leverage}")
    print(f"")
    print(f"Balance:        ${summary.account_balance:,.2f}")
    print(f"Equity:         ${summary.account_equity:,.2f}")
    print(f"Credit:         ${summary.account_credit:,.2f}")
    print(f"Free Margin:    ${free_margin:,.2f}")
    print(f"Margin Level:   {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 មើលផងដែរ

* **ព័ត៌មាន symbol៖** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - យក symbol និងទិន្នន័យទីផ្សារ
* **ទីតាំង និង order៖** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - គ្រប់គ្រងទីតាំង និង order
* **Trading៖** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - ដាក់ និងគ្រប់គ្រង trading

# MT5Account — اکاؤنٹ کی معلومات — جائزہ

> بیلنس، equity، margin، leverage، currency اور دیگر اکاؤنٹ پراپرٹیز۔ اکاؤنٹ اسٹیٹ کے لیے درست API یہاں سے چنیں۔

## 📁 یہاں کیا ہے

* **[account_summary](./account_summary.md)** — **تمام اکاؤنٹ معلومات** ایک ساتھ (balance، equity، leverage، credit، server time، وغیرہ)۔ **تجویز کردہ**
* **[account_info_double](./account_info_double.md)** — اکاؤنٹ سے **ایک double ویلیو** (balance، equity، margin، profit، credit، margin level، وغیرہ)
* **[account_info_integer](./account_info_integer.md)** — **ایک integer ویلیو** (login، leverage، trade mode، limit orders، trade allowed، وغیرہ)
* **[account_info_string](./account_info_string.md)** — **ایک string ویلیو** (name، server، currency، company)

---

## 📚 قدم بہ قدم ٹیوٹوریل

قطار بہ قطار کوڈ وضاحت چاہیے؟ یہ گائیڈز دیکھیں:

* **[account_summary — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 سادہ الفاظ میں

* **account_summary** — مکمل اکاؤنٹ snapshot کے لیے **ایک ہی جگہ** (balance، equity، leverage، currency، وغیرہ)۔
* **account_info_double** — صرف balance یا margin وغیرہ چاہیے تو **ایک عددی پراپرٹی**۔
* **account_info_integer** — login نمبر یا leverage جیسی **ایک integer پراپرٹی**۔
* **account_info_string** — اکاؤنٹ نام یا currency جیسی **ایک متنی پراپرٹی**۔

> عام اصول: **مکمل snapshot** — `account_summary()`؛ **ایک مخصوص ویلیو** — `account_info_*` (double/integer/string)۔

---

## فوری انتخاب

| اگر چاہیے | استعمال | واپسی | اہم ان پُٹ |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| مکمل اکاؤنٹ snapshot (تمام اقدار) | `account_summary` | AccountSummaryData | *(کوئی نہیں)* |
| ایک عددی ویلیو (balance، equity، margin، وغیرہ) | `account_info_double` | Single `float` | Property enum (BALANCE، EQUITY، وغیرہ) |
| ایک integer ویلیو (login، leverage، وغیرہ) | `account_info_integer` | Single `int` | Property enum (LOGIN، LEVERAGE، وغیرہ) |
| ایک متنی ویلیو (name، currency، server، وغیرہ) | `account_info_string` | Single `str` | Property enum (NAME، CURRENCY، وغیرہ) |

---

## ℹ️ کراس حوالے اور احتیاط

* **Margin Level** — فیصد کے لیے `account_info_double(ACCOUNT_MARGIN_LEVEL)`۔
* **Free Margin** — دستیاب margin کے لیے `account_info_double(ACCOUNT_MARGIN_FREE)`۔
* **account_summary** میں balance، equity، leverage اور margin فیلڈز شامل ہیں؛ صرف ایک عدد چاہیے تو `account_info_double` ہلکا رہتا ہے۔
* **account_info_*** صرف ایک پراپرٹی چاہیے تو ہلکے ہیں۔
* **Currency** منافع کے حساب پر اثر کرتی ہے — ہمیشہ اکاؤنٹ currency چیک کریں۔
* **Leverage** margin کی ضرورت طے کرتا ہے — زیادہ leverage = کم margin۔
* **Deadline/timeout** — async calls کے لیے مناسب deadline رکھیں۔

---

## 🟢 مختصر/snippets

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

# Margin level (account_summary میں بھی شامل ہے؛ یہ الگ کال صرف مثال کے لیے)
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

## 📚 مزید دیکھیں

* **Symbol Information:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) — سمبل/مارکیٹ ڈیٹا
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) — پوزیشنز اور آرڈرز
* **Trading:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) — ٹریڈز رکھیں اور منظم کریں
# MT5Account — অ্যাকাউন্ট তথ্যের সারসংক্ষেপ

> এই পৃষ্ঠায় অ্যাকাউন্টের balance, equity, margin, leverage, currency এবং অন্যান্য property সম্পর্কে তথ্য রয়েছে। অ্যাকাউন্টের state পেতে উপযুক্ত API বেছে নিতে এটি ব্যবহার করুন।

## 📁 এই সেকশনে কী আছে

* **[account_summary](./account_summary.md)** — এক কলেই **অ্যাকাউন্টের সব তথ্য** (balance, equity, leverage, credit, server time ইত্যাদি)। **প্রস্তাবিত**
* **[account_info_double](./account_info_double.md)** — অ্যাকাউন্ট থেকে **একটি double value** (balance, equity, margin, profit, credit, margin level ইত্যাদি)।
* **[account_info_integer](./account_info_integer.md)** — অ্যাকাউন্ট থেকে **একটি integer value** (login, leverage, trade mode, order limit, trade permission ইত্যাদি)।
* **[account_info_string](./account_info_string.md)** — অ্যাকাউন্ট থেকে **একটি string value** (name, server, currency, company)।

---

## 📚 ধাপে ধাপে টিউটোরিয়াল

কোডের প্রতিটি লাইন ধরে বিস্তারিত ব্যাখ্যা চাইলে এই গাইডগুলো দেখুন:

* **[account_summary - এটি কীভাবে কাজ করে](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - এটি কীভাবে কাজ করে](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - এটি কীভাবে কাজ করে](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - এটি কীভাবে কাজ করে](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 সহজ করে বললে

* **account_summary** — এক কলেই অ্যাকাউন্টের **বর্তমান সার্বিক চিত্র** (balance, equity, leverage, currency ইত্যাদি) পেতে ব্যবহার করুন।
* **account_info_double** — শুধু balance বা margin দরকার হলে একটি numeric property-এর মান নিন।
* **account_info_integer** — login number বা leverage-এর মতো একটি integer property-এর মান নিন।
* **account_info_string** — অ্যাকাউন্টের name বা currency-এর মতো একটি string property-এর মান নিন।

> সহজ নিয়ম: **অ্যাকাউন্টের পূর্ণ সারসংক্ষেপ** চাইলে `account_summary()` ব্যবহার করুন; **একটি নির্দিষ্ট মান** চাইলে `account_info_*` (double/integer/string) ব্যবহার করুন।

---

## দ্রুত বেছে নিন

| আপনার যা দরকার | যে API ব্যবহার করবেন | যা ফেরত দেয় | মূল input |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| অ্যাকাউন্টের পূর্ণ সারসংক্ষেপ (সব মান) | `account_summary` | AccountSummaryData | *(কোনো input নেই)* |
| একটি numeric value (balance, equity, margin ইত্যাদি) | `account_info_double` | একটি `float` | property enum (BALANCE, EQUITY ইত্যাদি) |
| একটি integer value (login, leverage ইত্যাদি) | `account_info_integer` | একটি `int` | property enum (LOGIN, LEVERAGE ইত্যাদি) |
| একটি text value (name, currency, server ইত্যাদি) | `account_info_string` | একটি `str` | property enum (NAME, CURRENCY ইত্যাদি) |

---

## ℹ️ সম্পর্কিত তথ্য ও গুরুত্বপূর্ণ বিষয়

* **Margin level** — percentage-এ মান পেতে `account_info_double(ACCOUNT_MARGIN_LEVEL)` ব্যবহার করুন।
* **Free margin** — উপলভ্য margin পেতে `account_info_double(ACCOUNT_MARGIN_FREE)` ব্যবহার করুন।
* `account_summary`-তে মৌলিক তথ্য (balance, equity, leverage) থাকে; margin-এর জন্য `account_info_double` ব্যবহার করুন।
* শুধু একটি property দরকার হলে `account_info_*` methods তুলনামূলকভাবে হালকা।
* **Currency** লাভের হিসাবকে প্রভাবিত করে—অ্যাকাউন্টের currency সবসময় পরীক্ষা করুন।
* **Leverage** margin-এর প্রয়োজন নির্ধারণ করে—leverage বেশি হলে প্রয়োজনীয় margin কমে।
* **Deadline/timeout** — async call-এর জন্য উপযুক্ত deadline দিতে ভুলবেন না।

---

## 🟢 ছোট কোড উদাহরণ

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# অ্যাকাউন্টের পূর্ণ সারসংক্ষেপ পান
summary = await account.account_summary()

print(f"ব্যালেন্স: ${summary.account_balance:.2f}, "
      f"ইকুইটি: ${summary.account_equity:.2f}, "
      f"লিভারেজ: 1:{summary.account_leverage}")
```

```python
# একটি নির্দিষ্ট property পান — অ্যাকাউন্টের balance
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"ব্যালেন্স: ${balance:.2f}")
```

```python
# অ্যাকাউন্টের leverage পান
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"লিভারেজ: 1:{leverage}")
```

```python
# অ্যাকাউন্টের currency পান
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"কারেন্সি: {currency}")
```

```python
# অ্যাকাউন্টের সামগ্রিক অবস্থা পরীক্ষা করুন
summary = await account.account_summary()

# margin level পান (`account_summary`-তে margin নেই, তাই আলাদা call প্রয়োজন)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] মার্জিন লেভেল সংকটজনক!")
elif margin_level < 200:
    print("[WARNING] মার্জিন লেভেল কম")
else:
    print("[OK] মার্জিন লেভেল স্বাভাবিক")
```

```python
# ট্রেড করার আগে অ্যাকাউন্ট যাচাই করুন
summary = await account.account_summary()

# trade permission আছে কি না পরীক্ষা করুন
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("এই অ্যাকাউন্টে ট্রেডিং নিষ্ক্রিয়")

# ন্যূনতম balance পরীক্ষা করুন
if summary.account_balance < 100:
    raise ValueError(f"ব্যালেন্স অত্যন্ত কম: ${summary.account_balance:.2f}")

print(f"[OK] অ্যাকাউন্ট ট্রেডিংয়ের জন্য প্রস্তুত")
print(f"   ব্যালেন্স: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   লিভারেজ: 1:{summary.account_leverage}")
```

```python
# রিয়েল টাইমে অ্যাকাউন্টের equity পর্যবেক্ষণ করুন
async def monitor_equity(interval: float = 5.0):
    """প্রতি N সেকেন্ডে equity পর্যবেক্ষণ করুন"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"ইকুইটি: ${summary.account_equity:,.2f} | "
              f"ফ্লোটিং P/L: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# লগ করার জন্য অ্যাকাউন্টের বিস্তারিত তথ্য নিন
async def log_account_details():
    """অ্যাকাউন্টের বিস্তারিত তথ্য লগ করুন"""
    summary = await account.account_summary()

    # margin-সংক্রান্ত অতিরিক্ত তথ্য নিন
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"অ্যাকাউন্টের বিস্তারিত তথ্য")
    print(f"{'='*60}")
    print(f"লগইন:          #{summary.account_login}")
    print(f"নাম:           {summary.account_user_name}")
    print(f"ব্রোকার:         {summary.account_company_name}")
    print(f"মোড:           {mode}")
    print(f"কারেন্সি:        {summary.account_currency}")
    print(f"লিভারেজ:        1:{summary.account_leverage}")
    print(f"")
    print(f"ব্যালেন্স:        ${summary.account_balance:,.2f}")
    print(f"ইকুইটি:         ${summary.account_equity:,.2f}")
    print(f"ক্রেডিট:         ${summary.account_credit:,.2f}")
    print(f"ফ্রি মার্জিন:      ${free_margin:,.2f}")
    print(f"মার্জিন লেভেল:    {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 আরও দেখুন

* **সিম্বল সম্পর্কিত তথ্য:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - সিম্বল/মার্কেট ডেটা পান
* **পজিশন ও অর্ডার:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - পজিশন এবং অর্ডার পরিচালনা করুন
* **ট্রেডিং:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - ট্রেড স্থাপন এবং পরিচালনা করুন

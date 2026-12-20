# MT5Account - အကောင့် အချက်အလက် - အကျဉ်းချုပ်

> အကောင့် balance၊ equity၊ margin၊ leverage၊ ငွေကြေး နဲ့ တခြား အကောင့် အချက်တွေ။ အကောင့် အခြေအနေ ဖတ်ဖို့ မှန်ကန်တဲ့ API ရွေးဖို့ ဒီ စာမျက်နှာ ကို သုံးပါ။

## 📁 ဒီမှာ ဘာရှိလဲ

* **[account_summary](./account_summary.md)** - **အကောင့် အချက် အားလုံး** တစ်ခါတည်း (balance၊ equity၊ leverage၊ credit၊ server အချိန် စသဖြင့်)။ **အကြံပြု**
* **[account_info_double](./account_info_double.md)** - အကောင့် က **double တန်ဖိုး တစ်ခု** (balance၊ equity၊ margin၊ အမြတ်၊ credit၊ margin အဆင့် စသဖြင့်)။
* **[account_info_integer](./account_info_integer.md)** - အကောင့် က **ကိန်းပြည့် တန်ဖိုး တစ်ခု** (login၊ leverage၊ အရောင်းအဝယ် ပုံစံ၊ limit order၊ အရောင်းအဝယ် လုပ်လို့ရမရ စသဖြင့်)။
* **[account_info_string](./account_info_string.md)** - အကောင့် က **စာသား တန်ဖိုး တစ်ခု** (အမည်၊ server၊ ငွေကြေး၊ ကုမ္ပဏီ)။

---

## 📚 အဆင့်လိုက် သင်ခန်းစာ

ကုဒ် ကို တစ်ကြောင်းချင်း ရှင်းထားတဲ့ အသေးစိတ် လိုရင် ဒီ လမ်းညွှန် တွေ ကို ကြည့်ပါ:

* **[account_summary - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/1.%20Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 ရိုးရိုး ရှင်းပြချက်

* **account_summary** - အကောင့် အခြေအနေ အပြည့် အတွက် **တစ်နေရာတည်း** (balance၊ equity၊ leverage၊ ငွေကြေး စသဖြင့်)။
* **account_info_double** - balance သို့မဟုတ် margin ပဲ လိုတဲ့အခါ **ကိန်းဂဏန်း အချက် တစ်ခု** ယူပါ။
* **account_info_integer** - login နံပါတ် သို့မဟုတ် leverage လို **ကိန်းပြည့် အချက် တစ်ခု** ယူပါ။
* **account_info_string** - အကောင့် အမည် သို့မဟုတ် ငွေကြေး လို **စာသား အချက် တစ်ခု** ယူပါ။

> မှတ်ထားရန်: **အခြေအနေ အပြည့်** လိုရင် `account_summary()`၊ **တန်ဖိုး တစ်ခု တိတိ** လိုရင် `account_info_*` (double/integer/string)။

---

## အမြန် ရွေး

| လိုချင်တာ | သုံးရန် | ပြန်လာတာ | အဓိက ထည့်သွင်းချက် |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| အကောင့် အခြေအနေ အပြည့် (တန်ဖိုး အားလုံး) | `account_summary` | AccountSummaryData | *(မရှိ)* |
| ကိန်းဂဏန်း တန်ဖိုး တစ်ခု (balance၊ equity၊ margin စသဖြင့်) | `account_info_double` | `float` တစ်ခု | property enum (BALANCE၊ EQUITY စသဖြင့်) |
| ကိန်းပြည့် တန်ဖိုး တစ်ခု (login၊ leverage စသဖြင့်) | `account_info_integer` | `int` တစ်ခု | property enum (LOGIN၊ LEVERAGE စသဖြင့်) |
| စာသား တန်ဖိုး တစ်ခု (အမည်၊ ငွေကြေး၊ server စသဖြင့်) | `account_info_string` | `str` တစ်ခု | property enum (NAME၊ CURRENCY စသဖြင့်) |

---

## ℹ️ ဆက်စပ် အချက် နဲ့ သတိထားရန်

* **margin အဆင့်** - ရာခိုင်နှုန်း အနေနဲ့ ယူဖို့ `account_info_double(ACCOUNT_MARGIN_LEVEL)` သုံးပါ။
* **လွတ်နေတဲ့ margin** - သုံးလို့ရတဲ့ margin အတွက် `account_info_double(ACCOUNT_MARGIN_FREE)` သုံးပါ။
* **account_summary** မှာ အခြေခံ အချက် (balance၊ equity၊ leverage) ပါတယ်။ margin အတွက် `account_info_double` သုံးပါ။
* အချက် တစ်ခု ပဲ လိုရင် **account_info_*** မက်သဒ် က ပိုပေါ့တယ်။
* **ငွေကြေး** က အမြတ် တွက်ပုံ ကို သက်ရောက်တယ် — အကောင့် ငွေကြေး ကို အမြဲ စစ်ပါ။
* **leverage** က margin လိုအပ်ချက် ကို ဆုံးဖြတ်တယ် — leverage မြင့်ရင် margin နည်းနည်း ပဲ လိုတယ်။
* **deadline/timeout** - async ခေါ်မှု အတွက် သင့်တော်တဲ့ deadline ထားဖို့ မမေ့ပါနဲ့။

---

## 🟢 အတိုဆုံး ကုဒ်

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# အကောင့် လက်ရှိ အခြေအနေ အပြည့် ယူ
summary = await account.account_summary()

print(f"balance: ${summary.account_balance:.2f}, "
      f"equity: ${summary.account_equity:.2f}, "
      f"leverage: 1:{summary.account_leverage}")
```

```python
# property တစ်ခု - အကောင့် balance ယူ
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"balance: ${balance:.2f}")
```

```python
# အကောင့် leverage ယူ
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"leverage: 1:{leverage}")
```

```python
# အကောင့် ငွေကြေး ယူ
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"ငွေကြေး: {currency}")
```

```python
# အကောင့် ကျန်းမာရေး စစ်
summary = await account.account_summary()

# margin အဆင့် ယူ (account_summary မှာ margin မပါ၊ သီးသန့် ခေါ်ရမယ်)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] margin အဆင့် အရေးကြီးတယ်!")
elif margin_level < 200:
    print("[WARNING] margin အဆင့် နည်းတယ်")
else:
    print("[OK] margin အဆင့် ကောင်းတယ်")
```

```python
# အရောင်းအဝယ် မလုပ်ခင် အကောင့် စစ်
summary = await account.account_summary()

# အရောင်းအဝယ် လုပ်လို့ရမရ စစ်
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("ဒီ အကောင့် မှာ အရောင်းအဝယ် ပိတ်ထားတယ်")

# အနည်းဆုံး balance စစ်
if summary.account_balance < 100:
    raise ValueError(f"balance နည်းလွန်းတယ်: ${summary.account_balance:.2f}")

print(f"[OK] အကောင့် အရောင်းအဝယ် အဆင်သင့်")
print(f"   balance: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   leverage: 1:{summary.account_leverage}")
```

```python
# အကောင့် equity ကို တိုက်ရိုက် စောင့်ကြည့်
async def monitor_equity(interval: float = 5.0):
    """equity ကို N စက္ကန့် တိုင်း စောင့်ကြည့်တယ်။"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"equity: ${summary.account_equity:,.2f} | "
              f"ရေပေါ် အမြတ်/အရှုံး: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# မှတ်ဖို့ အကောင့် အသေးစိတ် အားလုံး ယူ
async def log_account_details():
    """အကောင့် အချက်အလက် အပြည့် မှတ်တယ်။"""
    summary = await account.account_summary()

    # margin အချက် ထပ် ယူ
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"အကောင့် အသေးစိတ်")
    print(f"{'='*60}")
    print(f"login:          #{summary.account_login}")
    print(f"အမည်:           {summary.account_user_name}")
    print(f"broker:         {summary.account_company_name}")
    print(f"mode:           {mode}")
    print(f"ငွေကြေး:       {summary.account_currency}")
    print(f"leverage:       1:{summary.account_leverage}")
    print(f"")
    print(f"balance:        ${summary.account_balance:,.2f}")
    print(f"equity:         ${summary.account_equity:,.2f}")
    print(f"credit:         ${summary.account_credit:,.2f}")
    print(f"လွတ် margin:    ${free_margin:,.2f}")
    print(f"margin အဆင့်:   {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* **symbol အချက်အလက်:** [Symbol_Information.Overview](../2.%20Symbol_Information/Symbol_Information.Overview.md) - symbol/ဈေးကွက် ဒေတာ ယူခြင်း
* **position နဲ့ order:** [Positions_Orders.Overview](../3.%20Positions_Orders/Positions_Orders.Overview.md) - position နဲ့ order စီမံခြင်း
* **အရောင်းအဝယ်:** [Trading_Operations.Overview](../5.%20Trading_Operations/Trading_Operations.Overview.md) - အရောင်းအဝယ် လုပ်ပြီး စီမံခြင်း

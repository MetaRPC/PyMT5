# MT5Account - Account Information - مرور کلی

> موجودی، Equity، مارجین، اهرم، ارز و دیگر ویژگی‌های حساب. از این صفحه برای انتخاب API درست جهت دسترسی به وضعیت حساب استفاده کنید.

## 📁 چه چیزی اینجاست

* **[account_summary](./account_summary.md)** - **همه اطلاعات حساب** به‌صورت یکجا (موجودی، Equity، اهرم، اعتبار، زمان سرور و غیره). **توصیه‌شده**
* **[account_info_double](./account_info_double.md)** - **یک مقدار double تکی** از حساب (موجودی، Equity، مارجین، سود، اعتبار، سطح مارجین و غیره).
* **[account_info_integer](./account_info_integer.md)** - **یک مقدار integer تکی** از حساب (login، اهرم، حالت معامله، محدودیت سفارش‌ها، مجاز بودن معامله و غیره).
* **[account_info_string](./account_info_string.md)** - **یک مقدار string تکی** از حساب (نام، سرور، ارز، شرکت).

---

## 📚 آموزش‌های گام‌به‌گام

توضیحات مفصل با تفکیک خط‌به‌خط کد می‌خواهید؟ این راهنماها را ببینید:

* **[account_summary - چطور کار می‌کند](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - چطور کار می‌کند](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - چطور کار می‌کند](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - چطور کار می‌کند](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 به زبان ساده

* **account_summary** - **فروشگاه یک‌جا** برای عکس کامل حساب (موجودی، Equity، اهرم، ارز و غیره).
* **account_info_double** - وقتی فقط به موجودی یا مارجین نیاز دارید **یک ویژگی عددی** را بگیرید.
* **account_info_integer** - **یک ویژگی integer** مانند شماره login یا اهرم را بگیرید.
* **account_info_string** - **یک ویژگی متنی** مانند نام حساب یا ارز را بگیرید.

> قاعده سرانگشتی: نیاز به **عکس کامل** - `account_summary()`؛ نیاز به **یک مقدار مشخص** - `account_info_*` (double/integer/string).

---

## انتخاب سریع

| اگر به این نیاز دارید                                 | استفاده کنید              | بازمی‌گرداند               | ورودی‌های کلیدی                     |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| عکس کامل حساب (همه مقادیر)                           | `account_summary`         | AccountSummaryData         | *(هیچ)*                            |
| یک مقدار عددی (موجودی، Equity، مارجین و غیره)        | `account_info_double`     | یک `float` تکی             | enum ویژگی (BALANCE، EQUITY و غیره) |
| یک مقدار integer (login، اهرم و غیره)               | `account_info_integer`    | یک `int` تکی               | enum ویژگی (LOGIN، LEVERAGE و غیره) |
| یک مقدار متنی (نام، ارز، سرور و غیره)                | `account_info_string`     | یک `str` تکی               | enum ویژگی (NAME، CURRENCY و غیره) |

---

## ℹ️ ارجاعات متقابل و نکات ظریف

* **سطح مارجین** - برای دریافت به‌صورت درصد از `account_info_double(ACCOUNT_MARGIN_LEVEL)` استفاده کنید.
* **مارجین آزاد** - برای مارجین در دسترس از `account_info_double(ACCOUNT_MARGIN_FREE)` استفاده کنید.
* **account_summary** اطلاعات پایه را شامل می‌شود (موجودی، Equity، اهرم)؛ برای مارجین از `account_info_double` استفاده کنید.
* متدهای **account_info_*** اگر فقط به یک ویژگی نیاز دارید سبک‌تر هستند.
* **ارز** بر نحوه محاسبه سودها اثر می‌گذارد - همیشه ارز حساب را بررسی کنید.
* **اهرم** الزامات مارجین را تعیین می‌کند - اهرم بالاتر = مارجین کمتری نیاز است.
* **Deadline/تایم‌اوت** - فراموش نکنید deadline مناسبی برای فراخوانی‌های async تنظیم کنید.

---

## 🟢 قطعه‌کدهای حداقلی

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# دریافت عکس کامل حساب
summary = await account.account_summary()

print(f"موجودی: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"اهرم: 1:{summary.account_leverage}")
```

```python
# دریافت یک ویژگی تکی - موجودی حساب
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"موجودی: ${balance:.2f}")
```

```python
# دریافت اهرم حساب
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"اهرم: 1:{leverage}")
```

```python
# دریافت ارز حساب
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"ارز: {currency}")
```

```python
# بررسی سلامت حساب
summary = await account.account_summary()

# دریافت سطح مارجین (account_summary شامل مارجین نیست، فراخوانی جداگانه لازم است)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] سطح مارجین بحرانی!")
elif margin_level < 200:
    print("[WARNING] سطح مارجین پایین")
else:
    print("[OK] سطح مارجین سالم")
```

```python
# اعتبارسنجی حساب پیش از معامله
summary = await account.account_summary()

# بررسی مجاز بودن معامله
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("معامله روی این حساب غیرفعال است")

# بررسی حداقل موجودی
if summary.account_balance < 100:
    raise ValueError(f"موجودی بیش از حد پایین است: ${summary.account_balance:.2f}")

print(f"[OK] حساب آماده معامله است")
print(f"   موجودی: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   اهرم: 1:{summary.account_leverage}")
```

```python
# پایش Equity حساب به‌صورت بلادرنگ
async def monitor_equity(interval: float = 5.0):
    """پایش Equity هر N ثانیه"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Equity: ${summary.account_equity:,.2f} | "
              f"P/L شناور: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# دریافت همه جزئیات حساب برای ثبت گزارش
async def log_account_details():
    """ثبت اطلاعات جامع حساب"""
    summary = await account.account_summary()

    # دریافت اطلاعات اضافی مارجین
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"جزئیات حساب")
    print(f"{'='*60}")
    print(f"Login:          #{summary.account_login}")
    print(f"نام:            {summary.account_user_name}")
    print(f"کارگزار:        {summary.account_company_name}")
    print(f"حالت:           {mode}")
    print(f"ارز:            {summary.account_currency}")
    print(f"اهرم:           1:{summary.account_leverage}")
    print(f"")
    print(f"موجودی:         ${summary.account_balance:,.2f}")
    print(f"Equity:         ${summary.account_equity:,.2f}")
    print(f"اعتبار:         ${summary.account_credit:,.2f}")
    print(f"مارجین آزاد:    ${free_margin:,.2f}")
    print(f"سطح مارجین:     {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 همچنین ببینید

* **Symbol Information:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - دریافت داده نماد/بازار
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - مدیریت موقعیت‌ها و سفارش‌ها
* **Trading:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - ثبت و مدیریت معاملات

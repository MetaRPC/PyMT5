# MT5Account — معلومات الحساب — نظرة عامة

> الرصيد وحقوق الملكية والهامش والرافعة المالية والعملة وخصائص الحساب الأخرى. استخدم هذه الصفحة لاختيار واجهة API المناسبة للوصول إلى حالة الحساب.

## محتويات هذا القسم

- **[account_summary](./account_summary.md)** — جميع معلومات الحساب في استدعاء واحد، مثل الرصيد وحقوق الملكية والرافعة المالية والائتمان ووقت الخادم. **موصى به**.
- **[account_info_double](./account_info_double.md)** — استرجاع قيمة رقمية واحدة، مثل الرصيد أو حقوق الملكية أو الهامش أو الربح أو مستوى الهامش.
- **[account_info_integer](./account_info_integer.md)** — استرجاع قيمة صحيحة واحدة، مثل رقم الحساب أو الرافعة المالية أو نمط التداول أو عدد الأوامر المعلقة أو أذونات التداول.
- **[account_info_string](./account_info_string.md)** — استرجاع قيمة نصية واحدة، مثل الاسم أو الخادم أو العملة أو الشركة.

---

## شروحات خطوة بخطوة

للحصول على شرح تفصيلي مع توضيح سطرًا بسطر، راجع الأدلة التالية:

- [account_summary — آلية العمل](../HOW_IT_WORK/1.%20Account_information_HOW/account_summary_HOW.md)
- [account_info_double — آلية العمل](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_double_HOW.md)
- [account_info_integer — آلية العمل](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_integer_HOW.md)
- [account_info_string — آلية العمل](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_string_HOW.md)

---

## شرح مبسط

- **`account_summary`** — الخيار الشامل للحصول على لقطة كاملة للحساب، بما فيها الرصيد وحقوق الملكية والرافعة المالية والعملة وغيرها.
- **`account_info_double`** — جلب خاصية رقمية واحدة عند الحاجة إلى الرصيد أو الهامش فقط.
- **`account_info_integer`** — جلب خاصية صحيحة واحدة، مثل رقم تسجيل الدخول أو الرافعة المالية.
- **`account_info_string`** — جلب خاصية نصية واحدة، مثل اسم الحساب أو العملة.

> **قاعدة عامة:** للحصول على لقطة كاملة، استخدم `account_summary()`؛ وللحصول على قيمة واحدة محددة، استخدم الطريقة المناسبة من `account_info_*` (`double` أو `integer` أو `string`).

---

## اختيار سريع

| الحاجة | الطريقة | القيمة المعادة | المدخلات الأساسية |
|---|---|---|---|
| لقطة كاملة للحساب | `account_summary` | `AccountSummaryData` | لا شيء |
| قيمة رقمية واحدة (الرصيد أو حقوق الملكية أو الهامش وغيرها) | `account_info_double` | قيمة `float` واحدة | تعداد الخاصية، مثل `BALANCE` أو `EQUITY` |
| قيمة صحيحة واحدة (رقم الدخول أو الرافعة المالية وغيرها) | `account_info_integer` | قيمة `int` واحدة | تعداد الخاصية، مثل `LOGIN` أو `LEVERAGE` |
| قيمة نصية واحدة (الاسم أو العملة أو الخادم وغيرها) | `account_info_string` | قيمة `str` واحدة | تعداد الخاصية، مثل `NAME` أو `CURRENCY` |

---

## إحالات وملاحظات مهمة

- **مستوى الهامش:** استخدم `account_info_double(ACCOUNT_MARGIN_LEVEL)` للحصول على القيمة بالنسبة المئوية.
- **الهامش الحر:** استخدم `account_info_double(ACCOUNT_MARGIN_FREE)` لمعرفة الهامش المتاح.
- يتضمن `account_summary` معلومات أساسية مثل الرصيد وحقوق الملكية والرافعة المالية؛ وللحصول على معلومات الهامش استخدم `account_info_double`.
- طرق `account_info_*` أخف عند الحاجة إلى خاصية واحدة فقط.
- تؤثر **العملة** في كيفية حساب الأرباح؛ تحقق دائمًا من عملة الحساب.
- تحدد **الرافعة المالية** متطلبات الهامش؛ وكلما ارتفعت، قل الهامش المطلوب عادةً.
- **الموعد النهائي/المهلة:** اضبط موعدًا نهائيًا مناسبًا للاستدعاءات غير المتزامنة.

---

## أمثلة مختصرة

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# جلب لقطة كاملة للحساب
summary = await account.account_summary()

print(f"الرصيد: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"Leverage: 1:{summary.account_leverage}")
```

```python
# جلب خاصية واحدة — رصيد الحساب
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"الرصيد: ${balance:.2f}")
```

```python
# جلب الرافعة المالية للحساب
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"الرافعة: 1:{leverage}")
```

```python
# جلب عملة الحساب
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"العملة: {currency}")
```

```python
# التحقق من سلامة الحساب
summary = await account.account_summary()

# جلب مستوى الهامش (لا يتضمن account_summary هذا الحقل؛ يلزم استدعاء منفصل)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] مستوى الهامش حرج!")
elif margin_level < 200:
    print("[WARNING] مستوى هامش منخفض")
else:
    print("[OK] مستوى هامش سليم")
```

```python
# التحقق من الحساب قبل التداول
summary = await account.account_summary()

# التحقق مما إذا كان التداول مسموحًا
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("Trading is disabled on this account")

# التحقق من الحد الأدنى للرصيد
if summary.account_balance < 100:
    raise ValueError(f"Balance too low: ${summary.account_balance:.2f}")

print(f"[OK] الحساب جاهز للتداول")
print(f"   الرصيد: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   الرافعة: 1:{summary.account_leverage}")
```

```python
# مراقبة حقوق ملكية الحساب لحظيًا
async def monitor_equity(interval: float = 5.0):
    """مراقبة حقوق الملكية كل N ثانية"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Equity: ${summary.account_equity:,.2f} | "
              f"Floating P/L: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# لتشغيل المراقبة كل 5 ثوانٍ: await monitor_equity(interval=5.0)
```

```python
# جلب جميع تفاصيل الحساب لتسجيلها
async def log_account_details():
    """تسجيل معلومات الحساب الشاملة"""
    summary = await account.account_summary()

    # جلب معلومات إضافية عن الهامش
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
    print(f"تسجيل الدخول:          #{summary.account_login}")
    print(f"الاسم:           {summary.account_user_name}")
    print(f"الوسيط:         {summary.account_company_name}")
    print(f"الوضع:           {mode}")
    print(f"العملة:       {summary.account_currency}")
    print(f"الرافعة:       1:{summary.account_leverage}")
    print(f"")
    print(f"الرصيد:        ${summary.account_balance:,.2f}")
    print(f"حقوق الملكية:         ${summary.account_equity:,.2f}")
    print(f"الائتمان:         ${summary.account_credit:,.2f}")
    print(f"الهامش الحر:    ${free_margin:,.2f}")
    print(f"مستوى الهامش:   {margin_level:.2f}%")
    print(f"{'='*60}")

# لتشغيل تسجيل التفاصيل: await log_account_details()
```

---

## انظر أيضًا

- **معلومات الرموز:** [نظرة عامة على معلومات الرموز](../2.%20Symbol_Information/Symbol_Information.Overview.md) — استرجاع معلومات الرموز والسوق.
- **المراكز والأوامر:** [نظرة عامة على المراكز والأوامر](../3.%20Positions_Orders/Positions_Orders.Overview.md) — إدارة المراكز والأوامر.
- **التداول:** [نظرة عامة على عمليات التداول](../5.%20Trading_Operations/Trading_Operations.Overview.md) — إرسال الصفقات وإدارتها.





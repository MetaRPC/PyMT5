# MT5Account — معلومات الرموز — نظرة عامة

> أسعار الرموز وخصائصها ومعلماتها وشروط التداول. استعلم عن خاصية منفردة أو استرجع بيانات الرمز كاملة.

## محتويات هذا القسم

- [symbols_total](./symbols_total.md) — **عدد** الرموز المتاحة.
- [symbol_exist](./symbol_exist.md) — التحقق من **وجود الرمز** على المنصة.
- [symbol_name](./symbol_name.md) — الحصول على **اسم الرمز** حسب الفهرس.
- [symbol_select](./symbol_select.md) — **إضافة الرمز إلى Market Watch أو إزالته** منها.
- [symbol_is_synchronized](./symbol_is_synchronized.md) — التحقق من **مزامنة بيانات الرمز**.
- [symbol_info_double](./symbol_info_double.md) — خاصية رقمية واحدة، مثل BID أو ASK أو POINT.
- [symbol_info_integer](./symbol_info_integer.md) — خاصية صحيحة واحدة، مثل DIGITS أو SPREAD.
- [symbol_info_string](./symbol_info_string.md) — خاصية نصية واحدة، مثل DESCRIPTION أو CURRENCY_BASE.
- [symbol_info_tick](./symbol_info_tick.md) — بيانات tick الحالية: BID وASK والحجم والوقت.
- [symbol_info_margin_rate](./symbol_info_margin_rate.md) — معدلات الهامش للرمز ونوع الأمر.
- [symbol_info_session_quote](./symbol_info_session_quote.md) — أوقات جلسات الأسعار حسب يوم الأسبوع.
- [symbol_info_session_trade](./symbol_info_session_trade.md) — أوقات جلسات التداول حسب يوم الأسبوع.
- [symbol_params_many](./symbol_params_many.md) — جميع معلمات الرمز في استدعاء واحد (**موصى به عند طلب خصائص متعددة**).

---

## شروحات خطوة بخطوة

للحصول على شرح تفصيلي مع توضيح سطرًا بسطر، راجع الأدلة التالية:

- [symbols_total — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbols_total_HOW.md)
- [symbol_exist — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_exist_HOW.md)
- [symbol_name — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_name_HOW.md)
- [symbol_select — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_select_HOW.md)
- [symbol_is_synchronized — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_is_synchronized_HOW.md)
- [symbol_info_double — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_double_HOW.md)
- [symbol_info_integer — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_integer_HOW.md)
- [symbol_info_string — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_string_HOW.md)
- [symbol_info_tick — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_tick_HOW.md)
- [symbol_info_margin_rate — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_margin_rate_HOW.md)
- [symbol_info_session_quote — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_session_quote_HOW.md)
- [symbol_info_session_trade — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_session_trade_HOW.md)
- [symbol_params_many — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_params_many_HOW.md)

---

## شرح مبسط

- **`symbols_total`** — عدد الرموز المتاحة، كلها أو رموز Market Watch فقط.
- **`symbol_exist`** — التحقق من صحة اسم الرمز ووجوده.
- **`symbol_name`** — الحصول على اسم الرمز حسب رقم موضعه.
- **`symbol_select`** — إظهار الرمز في Market Watch أو إخفاؤه.
- **`symbol_is_synchronized`** — التحقق من أن بيانات الرمز محدّثة.
- **`symbol_info_double`** — جلب قيمة رقمية واحدة، مثل السعر أو السبريد.
- **`symbol_info_integer`** — جلب قيمة صحيحة واحدة، مثل عدد المنازل أو السبريد بالنقاط.
- **`symbol_info_string`** — جلب قيمة نصية واحدة، مثل الوصف أو العملة.
- **`symbol_info_tick`** — الحصول على لقطة الأسعار الحالية.
- **`symbol_info_margin_rate`** — الحصول على متطلبات الهامش.
- **`symbol_info_session_quote/trade`** — الحصول على ساعات جلسات الأسعار أو التداول.
- **`symbol_params_many`** — جلب جميع الخصائص في استدعاء واحد، وهو الخيار الأكثر كفاءة.

> **قاعدة عامة:** لجميع الخصائص استخدم `symbol_params_many()` (موصى به)؛ لخاصية واحدة استخدم `symbol_info_*`؛ وللسعر الحالي استخدم `symbol_info_tick()`.

---

## اختيار سريع

| الحاجة | الطريقة | القيمة المعادة | المدخلات الأساسية |
|---|---|---|---|
| عدد الرموز | `symbols_total` | `SymbolsTotalData` (العدد) | `selected_only` (منطقي) |
| التحقق من وجود رمز | `symbol_exist` | `SymbolExistData` | اسم الرمز |
| اسم الرمز حسب الموضع | `symbol_name` | `SymbolNameData` (نص) | الفهرس، و`selected` |
| الإضافة إلى Market Watch أو الإزالة منها | `symbol_select` | `SymbolSelectData` (منطقي) | الرمز، و`select` |
| التحقق من مزامنة البيانات | `symbol_is_synchronized` | `SymbolIsSynchronizedData` | اسم الرمز |
| قيمة رقمية واحدة | `symbol_info_double` | `SymbolInfoDoubleData` | الرمز، وتعداد الخاصية |
| قيمة صحيحة واحدة | `symbol_info_integer` | `SymbolInfoIntegerData` | الرمز، وتعداد الخاصية |
| قيمة نصية واحدة | `symbol_info_string` | `SymbolInfoStringData` | الرمز، وتعداد الخاصية |
| tick الحالي (BID/ASK/الحجم) | `symbol_info_tick` | `MrpcMqlTick` | اسم الرمز |
| معدلات الهامش | `symbol_info_margin_rate` | `SymbolInfoMarginRateData` | الرمز، ونوع الأمر |
| أوقات جلسة الأسعار | `symbol_info_session_quote` | `SymbolInfoSessionQuoteData` | الرمز، واليوم، وفهرس الجلسة |
| أوقات جلسة التداول | `symbol_info_session_trade` | `SymbolInfoSessionTradeData` | الرمز، واليوم، وفهرس الجلسة |
| جميع معلمات الرمز (**موصى به**) | `symbol_params_many` | `SymbolParamsManyData` | `symbol_name` (اختياري)، وترقيم الصفحات |

---

## إحالات وملاحظات مهمة

- **`symbol_params_many`:** موصى به لجلب عدة خصائص في استدعاء واحد بدلًا من استدعاءات كثيرة.
- **BID وASK:** BID هو سعر البيع وASK هو سعر الشراء. السبريد = ASK ناقص BID.
- **DIGITS:** عدد المنازل العشرية لسعر الرمز؛ مثلًا 5 لزوج EURUSD بسعر `1.12345`.
- **SPREAD:** السبريد الحالي بالنقاط وليس بالـpip؛ في الأسعار ذات 5 منازل، يساوي 1 pip عشرة نقاط.
- **Market Watch:** يجب أن يكون الرمز ضمن Market Watch للحصول على الأسعار.
- **المزامنة:** تحقق من `symbol_is_synchronized()` قبل التداول.
- **أوقات الجلسات:** تعاد بالثواني منذ منتصف الليل؛ حوّلها إلى ساعات ودقائق.
- **بيانات tick:** استخدم `symbol_info_tick()` للحصول على لقطة أسعار فورية.

---

## أمثلة مختصرة

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# جلب جميع معلمات الرمز (موصى به)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"الفارق: {info.spread}، المنازل العشرية: {info.digits}")
    print(f"حجم العقد: {info.trade_contract_size}")
```

```python
# جلب بيانات tick الحالية
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# جلب خصائص محددة
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

bid_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_BID
)

digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

print(f"BID: {bid_data.value:.{digits_data.value}f}")
```

```python
# التحقق من وجود الرمز
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD موجود ({'custom' if data.is_custom else 'standard'})")
```

```python
# جلب جميع رموز Market Watch
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"رموز Market Watch: {symbols}")
```

```python
# إضافة رمز إلى Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] تمت إضافة الرمز إلى Market Watch")
```

```python
# حساب السبريد بوحدة pip
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

tick = await account.symbol_info_tick(symbol="EURUSD")
digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

digits = digits_data.value
spread_points = (tick.ask - tick.bid) * (10 ** digits)
spread_pips = spread_points / 10 if digits == 5 else spread_points

print(f"Spread: {spread_pips:.1f} pips")
```

```python
# جلب جميع الرموز مع معلماتها
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"إجمالي الرموز: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# جلب معدلات الهامش
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"الهامش الأولي: {rates.initial_margin_rate}")
print(f"هامش الصيانة: {rates.maintenance_margin_rate}")
```

```python
# التحقق من ساعات التداول
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

from_hours = getattr(session, 'from').seconds // 3600
from_mins = (getattr(session, 'from').seconds % 3600) // 60
to_hours = session.to.seconds // 3600
to_mins = (session.to.seconds % 3600) // 60

print(f"تداول الاثنين: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## انظر أيضًا

- **معلومات الحساب:** [نظرة عامة على معلومات الحساب](../1.%20Account_Information/Account_Information.Overview.md) — الرصيد وحقوق الملكية والرافعة المالية.
- **المراكز والأوامر:** [نظرة عامة على المراكز والأوامر](../3.%20Positions_Orders/Positions_Orders.Overview.md) — إدارة المراكز والأوامر المفتوحة.
- **عمليات التداول:** [نظرة عامة على عمليات التداول](../5.%20Trading_Operations/Trading_Operations.Overview.md) — إرسال الصفقات وإدارتها.


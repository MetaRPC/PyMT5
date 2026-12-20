# MT5Sugar - نظرة عامة رئيسية

> طرق عالية المستوى لتسهيل أتمتة التداول على MetaTrader 5 باستخدام Python

تغلّف **MT5Sugar** مثيلًا من `MT5Service` (تركيب لا وراثة) وتضيف طرقًا تسهّل ما يلي:

- تحديد حجم المركز وفق المخاطرة (نسبة مئوية، وSL/TP بالبيب)
- ضبط الحجم والسعر تلقائيًا وفق القيم المسموح بها
- تنفيذ العمليات المجمعة (إغلاق جميع المراكز وإدارة عدة صفقات)
- تحليل السجل التاريخي والإحصاءات
- التحقق قبل التداول وفحص الهامش
- مراقبة الربح والخسارة وتتبع المراكز في الوقت الفعلي
- تبسيط إدارة الاتصال

---

## التصفح حسب الفئة

### 🔌 [01] الاتصال

**الاتصال بمنصة MT5 والتحقق من حالة الاتصال**

| الطريقة | الوصف | الوثائق |
|--------|-------------|---------------|
| `quick_connect()` | الاتصال باستخدام اسم المجموعة (موصى به) | [Docs](1.%20Connection/quick_connect.md) |
| `is_connected()` | التحقق من الاتصال بـ MT5 | [Docs](1.%20Connection/is_connected.md) |
| `ping()` | التحقق من أن الاتصال لا يزال نشطًا | [Docs](1.%20Connection/ping.md) |

---

### 💰 [02] خصائص الحساب

**وصول سريع إلى رصيد الحساب ومقاييس الهامش**

| الطريقة | الوصف | الوثائق |
|--------|-------------|---------------|
| `get_balance()` | رصيد الحساب (الربح المحقق فقط) | [Docs](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | حقوق الملكية الحالية (الرصيد + الربح والخسارة العائمان) | [Docs](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | الهامش المستخدم حاليًا | [Docs](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | الهامش المتاح للمراكز الجديدة | [Docs](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | مستوى الهامش كنسبة مئوية (حقوق الملكية / الهامش × 100) | [Docs](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | إجمالي الربح أو الخسارة العائمين لجميع المراكز المفتوحة | [Docs](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | لقطة كاملة للحساب في استدعاء واحد | [Docs](2.%20Account_Properties/get_account_info.md) |

**صيغة الخاصية:**

- `balance` -- خاصية غير متزامنة، مكافئة لـ `get_balance()` | [Docs](2.%20Account_Properties/balance_property.md)

**هياكل البيانات:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] الأسعار وعروض الأسعار

**التعامل مع أسعار السوق الحالية**

| الطريقة | الوصف | الوثائق |
|--------|-------------|---------------|
| `get_bid()` | سعر BID الحالي للرمز | [Docs](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | سعر ASK الحالي للرمز | [Docs](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | السبريد الحالي (ASK - BID) بوحدات السعر | [Docs](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | لقطة كاملة للسعر (bid وask والسبريد والوقت) | [Docs](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | انتظار سعر صالح مع مهلة زمنية | [Docs](3.%20Prices_Quotes/wait_for_price.md) |

**هياكل البيانات:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] التداول البسيط

**إرسال أوامر السوق والأوامر المعلقة من دون SL/TP**

#### أوامر السوق

| الطريقة | الوصف | الوثائق |
|--------|-------------|---------------|
| `buy_market()` | الشراء BUY بسعر ASK الحالي | [Docs](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | البيع SELL بسعر BID الحالي | [Docs](4.%20Simple_Trading/sell_market.md) |

#### الأوامر المعلقة

| الطريقة | الوصف | الوثائق |
|--------|-------------|---------------|
| `buy_limit()` | أمر Buy Limit -- الشراء بسعر أقل من السعر الحالي | [Docs](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | أمر Sell Limit -- البيع بسعر أعلى من السعر الحالي | [Docs](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | أمر Buy Stop -- الشراء بسعر أعلى من السعر الحالي (اختراق صاعد) | [Docs](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | أمر Sell Stop -- البيع بسعر أقل من السعر الحالي (كسر هابط) | [Docs](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] التداول مع SL/TP

**إرسال أوامر تتضمن وقف الخسارة وجني الأرباح في استدعاء واحد**

تدعم الطريقة تحديد الأسعار المطلقة أو المسافات بالبيب عبر المعاملين `sl_pips` و`tp_pips`.

#### أوامر السوق مع SL/TP

| الطريقة | الوصف | الوثائق |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | BUY مع SL/TP (أسعار أو بيب) | [Docs](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL مع SL/TP (أسعار أو بيب) | [Docs](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### الأوامر المعلقة مع SL/TP

| الطريقة | الوصف | الوثائق |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | أمر Buy Limit مع SL/TP | [Docs](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | أمر Sell Limit مع SL/TP | [Docs](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**مثال:**
```python
# BUY على EURUSD: وقف خسارة 50 بيب، وجني أرباح 100 بيب (مخاطرة إلى عائد 1:2)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] إدارة المراكز

**تعديل المراكز القائمة وإغلاقها**

| الطريقة | الوصف | الوثائق |
|--------|-------------|---------------|
| `close_position()` | إغلاق المركز بالكامل باستخدام رقم التذكرة | [Docs](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | إغلاق جزء من المركز بالحجم المحدد | [Docs](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | إغلاق جميع المراكز المفتوحة (مع إمكانية التصفية حسب الرمز) | [Docs](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | تعديل SL و/أو TP (مرّر None للإبقاء على القيمة الحالية) | [Docs](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | تعديل وقف الخسارة فقط | [Docs](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | تعديل جني الأرباح فقط | [Docs](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] معلومات المراكز

**الاستعلام عن المراكز المفتوحة وتحليلها**

| الطريقة | الوصف | الوثائق |
|--------|-------------|---------------|
| `get_open_positions()` | جلب جميع المراكز المفتوحة | [Docs](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | جلب مركز محدد برقم التذكرة (تعيد None إذا لم يُعثر عليه) | [Docs](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | جلب جميع مراكز رمز محدد | [Docs](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | التحقق من وجود مراكز (مع إمكانية التصفية حسب الرمز) | [Docs](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | إجمالي عدد المراكز المفتوحة | [Docs](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | إجمالي الربح والخسارة العائمين لجميع المراكز | [Docs](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | الربح والخسارة العائمين لرمز محدد | [Docs](7.%20Position_Information/get_profit_by_symbol.md) |

**هياكل البيانات:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] السجل والإحصاءات

**استرجاع سجل التداول وتحليلات الأداء**

| الطريقة | الوصف | الوثائق |
|--------|-------------|---------------|
| `get_deals()` | المراكز المغلقة خلال فترة محددة | [Docs](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | إجمالي الربح والخسارة المحققين خلال فترة محددة | [Docs](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | إحصاءات يومية شاملة | [Docs](8.%20History_Statistics/get_daily_stats.md) |

**طرق مختصرة تستدعي `get_deals()`:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (من الاثنين حتى الآن)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**طرق مختصرة تستدعي `get_profit()`:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**هياكل البيانات:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] معلومات الرمز

**خصائص الرمز وظروف التداول**

| الطريقة | الوصف | الوثائق |
|--------|-------------|---------------|
| `get_symbol_info()` | جميع معلمات الرمز في استدعاء واحد | [Docs](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | قائمة بجميع الرموز المتاحة لدى الوسيط | [Docs](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | التحقق من وجود الرمز وإتاحته | [Docs](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | الحد الأدنى لمسافة SL/TP بالنقاط | [Docs](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | دقة المنازل العشرية لسعر الرمز | [Docs](9.%20Symbol_Information/get_symbol_digits.md) |

**هياكل البيانات:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] إدارة المخاطر

**تحديد أحجام المراكز وحساب الهامش والتحقق قبل التداول**

| الطريقة | الوصف | الوثائق |
|--------|-------------|---------------|
| `calculate_position_size()` | حساب حجم اللوت تلقائيًا وفق نسبة المخاطرة | [Docs](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | الهامش اللازم لمركز محدد | [Docs](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | تحقق كامل قبل التداول عبر order_check في MT5 | [Docs](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | أقصى حجم تداول مسموح به للرمز | [Docs](10.%20Risk_Management/get_max_lot_size.md) |

**مثال:**
```python
# احسب حجم الlots تلقائيًا لمخاطرة 2% مع وقف خسارة 50 بيب
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## حالات استخدام شائعة

### 1. أمر سوق بسيط
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"تم فتح المركز: #{ticket}")
```

### 2. أمر سوق مع SL/TP محدد بالبيب
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"تم فتح BUY رقم #{ticket} (مخاطرة إلى عائد 1:2)")
```

### 3. تحديد حجم المركز وفق المخاطرة
```python
symbol = "EURUSD"
risk_percent = 2.0      # المخاطرة بنسبة 2% من الرصيد
sl_pips = 50            # وقف خسارة 50 بيب

# احسب حجم الlots تلقائيًا
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# تحقّق قبل التداول
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"تعذر التداول: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"تم فتح المركز رقم #{ticket} (risking {risk_percent}%)")
```

### 4. سير عمل تداول كامل
```python
# الخطوة 1: الاتصال
await sugar.quick_connect("FxPro-MT5 Demo")

# الخطوة 2: تحقق من الرمز
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("الرمز غير متاح")

# الخطوة 3: احسب حجم المركز (مخاطرة 2%)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# الخطوة 4: التحقق
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"تعذر التداول: {reason}")

# الخطوة 5: التداول
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"تم فتح المركز رقم #{ticket}")
```

### 5. مراقبة المراكز وإغلاقها عند التراجع
```python
total_profit = await sugar.get_total_profit()
print(f"الربح والخسارة العائمان: ${total_profit:.2f}")

if total_profit < -500:
    print("تراجع بقيمة 500 دولار -- جارٍ إغلاق جميع المراكز")
    closed_count = await sugar.close_all_positions()
    print(f"أُغلق {closed_count} مركزًا")
```

### 6. تقرير الأداء اليومي
```python
info = await sugar.get_account_info()
print(f"الحساب: #{info.login}, الرصيد: ${info.balance:.2f}, حقوق الملكية: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"اليوم -- الصفقات: {stats.deals_count}, الربح: ${stats.profit:.2f}")
```

### 7. تحليل رمز محدد
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"هل لدى {symbol} مركز مفتوح: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"الربح والخسارة العائمان لـ {symbol}: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"أُغلق {closed} مركزًا على {symbol}")
```

### 8. أمر معلق مع التحقق
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# اجلب السعر الحالي
price_info = await sugar.get_price_info(symbol)
print(f"سعر BID الحالي: {price_info.bid}, سعر ASK: {price_info.ask}")

# تحقّق من الهامش
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("الهامش غير كافٍ")

# أرسل أمر Buy Limit أسفل السعر الحالي
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"تم إرسال أمر Buy Limit: #{ticket}")
```

### 9. تتبع الأداء الأسبوعي
```python
deals = await sugar.get_deals_this_week()
print(f"الصفقات هذا الأسبوع: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"نسبة الصفقات الرابحة: {win_rate:.1f}%")
    print(f"إجمالي الربح: ${total_profit:.2f}")
```

### 10. محفظة متعددة الرموز
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("حالة المحفظة")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: عدد المراكز {count}، الربح والخسارة: ${profit:.2f}")

print(f"\nإجمالي الربح والخسارة العائمين: ${total_floating:.2f}")
```

---

## وثائق ذات صلة

- **MT5Account** -- طرق gRPC/Proto منخفضة المستوى | [نظرة عامة على MT5Account](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- طبقة الخدمة متوسطة المستوى | [نظرة عامة على MT5Service](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (هذه الوثيقة) -- طرق مساعدة عالية المستوى

---

## البنية المعمارية

```
MT5Sugar (عالي المستوى)  <-- أنت هنا
    |  تداول مبسط وإدارة مخاطر وتحليلات
    v
MT5Service (متوسط المستوى)
    |  تحويل الأنواع وإدارة المهلات الزمنية
    v
MT5Account (منخفض المستوى)
    |  استدعاءات gRPC/Protobuf مباشرةً
    v
منصة MetaTrader 5
```

**مقارنة الطبقات:**

| الميزة | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| التعقيد | Proto منخفض المستوى | متوسط المستوى ومحدد الأنواع | تسهيل عالي المستوى |
| منحنى التعلم | حاد | متوسط | سهل |
| الإسهاب | مرتفع | متوسط | منخفض |
| إدارة المخاطر | يدوية | يدوية | مدمجة |
| تحديد حجم المركز | يدوي | يدوي | تلقائي |
| SL/TP | أسعار فقط | أسعار فقط | بيب أو أسعار |
| حالة الاستخدام | أغلفة مخصصة | تطبيقات قياسية | روبوتات تداول |

---

## الاصطلاحات

- جميع الطرق غير متزامنة -- استخدم `await` دائمًا
- الأسعار مطلقة دائمًا (مثل 1.08500)، وليست نسبية
- الأحجام بوحدة اللوت دائمًا (مثل 0.1)، وليست بوحدات العملة
- **النقاط (Points)** -- أقل زيادة في السعر (للأسعار ذات 5 منازل: 0.00001)
- **البيب (Pips)** -- وحدة التداول القياسية (للأسعار ذات 5 منازل: 1 بيب = 10 نقاط = 0.0001)
- يقبل المعاملان `sl_pips` و`tp_pips` القيم بالبيب
- تعيد `get_min_stop_level()` المسافة بالنقاط لا بالبيب
- المهلات الزمنية مضمنة (عادةً 5 ثوانٍ)، ولا حاجة إلى تحديدها
- جميع الأوقات بتوقيت خادم MT5، لا بالتوقيت المحلي
- أسماء الرموز حساسة لحالة الأحرف -- استخدم الأحرف الكبيرة (مثل "EURUSD")
- تعيد `get_profit()` الربح الإجمالي ولا تطرح العمولة أو السواب. استخدم `get_daily_stats()` للحصول على الصافي
- تعيد `get_deals()` ما يصل إلى 10,000 مركز في الطلب الواحد -- قسّم النطاقات الزمنية الطويلة

---

## أفضل الممارسات

### إدارة المخاطر

```python
# استخدم calculate_position_size دائمًا للتداول القائم على المخاطر
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # جيد

# لا تستخدم أحجام lots ثابتة -- فهي لا تتناسب مع حجم الحساب
# volume = 0.1  # غير مناسب
```

### التحقق قبل التداول

```python
# تحقّق دائمًا قبل التداول
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"تعذر التداول: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### معالجة الأخطاء

```python
# تحقق دائمًا من الأخطاء
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"نجاح: #{ticket}")
except RuntimeError as e:
    print(f"فشل التداول: {e}")
```

### استخدام الطرق التي تعتمد على البيب

```python
# فضّل التحديد بالبيب (أوضح في الاستخدام)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # جيد

# بدلًا من حساب الأسعار يدويًا (معرّض للأخطاء)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # غير مناسب -- حساب يدوي
```

### إدارة الاتصال

```python
# تحقق من الاتصال قبل التداول
if not sugar.is_connected():  # is_connected() متزامنة (لا تستخدم معها await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# تحقق باستخدام ping
if not await sugar.ping():
    raise RuntimeError("انقطع الاتصال")
```

---

## البدء السريع

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. أنشئ الكائنات
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. اتصل
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. احسب حجم المركز (مخاطرة 2%)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. تحقّق
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"تعذر التداول: {reason}")

    # 5. تداول باستخدام البيب
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"تم فتح المركز رقم #{ticket}")
    print(f"المخاطرة: 2% | SL: 50 بيب | TP: 100 بيب | المخاطرة إلى العائد 1:2")
```

---

ابدأ باستخدام `buy_market_with_sltp()` و`calculate_position_size()` و`can_open_position()`؛ فهذه الطرق الثلاث تغطي 80% من احتياجات التداول.

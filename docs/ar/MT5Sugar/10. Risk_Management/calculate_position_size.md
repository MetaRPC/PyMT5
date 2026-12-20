# حساب حجم المركز (`calculate_position_size`)

> **طريقة Sugar:** تحسب حجم المركز الأمثل بناءً على نسبة المخاطرة من الحساب ووقف الخسارة.

**معلومات API:**

* **الطريقة:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **القيمة المعادة:** حجم المركز باللوت (float)
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 معاملات الإدخال

| المعامل | النوع | مطلوب | القيمة الافتراضية | الوصف |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | نعم | - | رمز التداول (مثل "EURUSD") |
| `risk_percent` | `float` | نعم | - | نسبة المخاطرة من الرصيد (مثل 2.0 تعني 2%) |
| `sl_pips` | `float` | نعم | - | مسافة وقف الخسارة بالبيب |

---

## القيمة المعادة

| النوع | الوصف |
|------|-------------|
| `float` | حجم المركز الأمثل باللوت بعد ضبطه وفق قيود الرمز |

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تحسب حجم المركز بناءً على نسبة مخاطرة ثابتة
- تستخدم معادلة إدارة المخاطر القياسية للفوركس
- تضبط الحجم تلقائيًا وفق قيود حجم الرمز
- تعيد حجمًا جاهزًا للاستخدام في الأوامر

**السلوكيات الأساسية:**

- المعادلة: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- تُحسب قيمة البيب كالآتي: `point × 10 × contract_size`
- تقرّب الحجم إلى أقرب خطوة يحددها `volume_step` للرمز
- تحصر الحجم بين الحدين `volume_min` و`volume_max`
- تعتمد على رصيد الحساب الحالي

**معادلة إدارة المخاطر:**

1. احسب مبلغ المخاطرة بعملة الحساب
2. احسب قيمة البيب للوت واحد
3. احسب الحجم = risk_amount / (sl_pips × pip_value)
4. قرّب الحجم واحصره ضمن قيود الرمز

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.calculate_position_size()
    ↓ calls
MT5Sugar.get_balance()
    ↓ calls
MT5Sugar.get_symbol_info(symbol)
    ↓ calculates:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ rounds to volume_step
    ↓ clamps to volume_min/volume_max
    ↓ returns adjusted volume
```

**تسلسل الاستدعاءات:**

1. تستدعي Sugar get_balance() للحصول على الرصيد الحالي
2. تستدعي Sugar get_symbol_info() للحصول على معلمات الرمز
3. تحسب Sugar قيمة risk_amount من الرصيد وrisk_percent
4. تحسب Sugar قيمة pip_value باستخدام point وcontract_size
5. تحسب Sugar الحجم الأولي باستخدام المعادلة
6. تقرّب Sugar الحجم إلى volume_step
7. تحصر Sugar الحجم بين volume_min وvolume_max
8. تعيد الحجم النهائي

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- تستخدم: get_balance (السطر 386) وget_symbol_info (السطر 1615)

---

## متى تستخدمها

**استخدم `calculate_position_size()` في الحالات التالية:**

- تطبق إدارة مخاطر بنسبة ثابتة
- تنشئ أنظمة تداول آلية
- تريد حساب أحجام مراكز آمنة
- تريد تحديد حجم المركز بناءً على المخاطر
- تريد الالتزام بقواعد إدارة رأس المال

**لا تستخدمها في الحالات التالية:**

- تستخدم أحجام لوت ثابتة
- تحدد حجم المركز يدويًا
- لا تستخدم وقف الخسارة
- تحتاج إلى حسابات مخاطر أكثر تعقيدًا
- حجم المركز محدد مسبقًا

---

## 🔗 أمثلة

### المثال 1: مخاطرة أساسية بنسبة 2% لكل صفقة

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # خاطر بنسبة 2% لكل صفقة
    sl_pips = 50  # وقف خسارة بمسافة 50 بيب

    # احسب حجم المركز
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # اجلب معلومات الحساب
    balance = await sugar.get_balance()

    print(f"رصيد الحساب: ${balance:.2f}")
    print(f"المخاطرة لكل صفقة: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"وقف الخسارة: {sl_pips} بيب")
    print(f"حجم المركز: {volume} lots")

    # أرسل أمرًا بالحجم المحسوب
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"تم إرسال الأمر: {ticket}")

# الناتج:
# رصيد الحساب: $10000.00
# المخاطرة لكل صفقة: 2.0% = $200.00
# وقف الخسارة: 50 بيب
# حجم المركز: 0.4 lots
# تم إرسال الأمر: 123456789
```

### المثال 2: مستويات مختلفة للمخاطرة

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # جرّب مستويات مختلفة للمخاطرة
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"أحجام المراكز لـ {symbol} مع وقف خسارة {sl_pips} بيب:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  {risk_pct}% مخاطرة: {volume} lots")

# الناتج:
# أحجام المراكز لـ EURUSD مع وقف خسارة 30 بيب:
# مخاطرة 0.5%: 0.17 lots
# مخاطرة 1.0%: 0.33 lots
# مخاطرة 2.0%: 0.67 lots
# مخاطرة 5.0%: 1.67 lots
```

### المثال 3: وقف خسارة ضيق مقارنة بوقف واسع

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # مسافات مختلفة لوقف الخسارة
    stop_losses = [20, 50, 100, 200]

    print(f"أحجام المراكز عند مخاطرة {risk_percent}%:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  {sl_pips} بيب لوقف الخسارة: {volume} lots")

# الناتج:
# أحجام المراكز عند مخاطرة 2.0%:
# وقف خسارة 20 بيب: 1.0 lots
# وقف خسارة 50 بيب: 0.4 lots
# وقف خسارة 100 بيب: 0.2 lots
# وقف خسارة 200 بيب: 0.1 lots
```

---

## الأخطاء الشائعة

**الخطأ 1: استخدام النقاط بدلًا من البيب**
```python
# خطأ: يتطلب sl_pips قيمة بالبيب لا بالنقاط
sl_points = 200  # 200 نقطة = 20 بيب لـ EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# يجري الحساب على أساس 200 بيب بدل 20، فيكون الحجم أصغر بعشرة أضعاف
```

**الحل:** حوّل النقاط إلى بيب
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 بيب

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**الخطأ 2: عدم التحقق من الحد الأدنى للحجم**
```python
# قد ينتج عن وقف ضيق جدًا أو مخاطرة منخفضة حجم أقل من الحد الأدنى
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# تعيد volume_min (0.01) حتى إذا أعطى الحساب 0.001
```

**الحل:** تحقق من الحجم الناتج
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"تحذير: يجري استخدام الحد الأدنى للحجم {volume}")
    print("فكّر في زيادة نسبة المخاطرة أو توسيع وقف الخسارة")
```

**الخطأ 3: تغير الرصيد أثناء التداول**
```python
# حُسب الحجم بناءً على الرصيد الأولي
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# تغير الرصيد بعد عدة صفقات
# لكن الحساب القديم للحجم ما زال مستخدمًا
await sugar.buy_market("EURUSD", volume=volume)  # قد تكون المخاطرة أعلى أو أقل من 2%
```

**الحل:** أعد الحساب قبل كل صفقة
```python
# أعد الحساب قبل كل صفقة
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# استخدم النتيجة فورًا
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## نصائح احترافية

**النصيحة 1: احسب حجم المركز بأمان مع التحقق**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """احسب حجم المركز مع التحقق من النتيجة."""
    # احسب
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # اجلب القيود
    info = await sugar.get_symbol_info(symbol)

    # تحقق مما إذا كان الحجم عند الحد الأدنى
    if volume == info.volume_min:
        print(f"تحذير: الحجم عند الحد الأدنى {volume}")
        print(f"قد تكون المخاطرة الفعلية أعلى من {risk_pct}%")

    # تحقق مما إذا كان الحجم عند الحد الأقصى
    if volume == info.volume_max:
        print(f"تحذير: الحجم عند الحد الأقصى {volume}")
        print(f"تتجاوز المخاطرة {risk_pct}%؛ خفّض المخاطرة أو وسّع SL")

    return volume

# طريقة الاستخدام
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**النصيحة 2: احسب قيمة المخاطرة الفعلية بالدولار**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """احسب قيمة المخاطرة بالدولار واعرضها."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # اجلب معلومات الرمز
    info = await sugar.get_symbol_info(symbol)

    # احسب pip value
    pip_value = info.point * 10 * info.contract_size

    # احسب المخاطرة بالدولار
    dollar_risk = sl_pips * pip_value * volume

    print(f"الرصيد: ${balance:.2f}")
    print(f"المخاطرة: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"الحجم: {volume} lots")
    print(f"SL: {sl_pips} بيب")
    print(f"المخاطرة الفعلية: ${dollar_risk:.2f}")

# طريقة الاستخدام
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**النصيحة 3: وزّع المخاطر على عدة مراكز**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """وزّع إجمالي المخاطرة على عدة مراكز."""
    # وزّع المخاطرة بالتساوي
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# طريقة الاستخدام
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# تبلغ المخاطرة لكل مركز 2% (6% / 3 مراكز)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 انظر أيضًا

- [calculate_required_margin](calculate_required_margin.md) - حساب هامش المركز
- [can_open_position](can_open_position.md) - التحقق من إمكانية فتح المركز
- [get_balance](../2.%20Account_Properties/get_balance.md) - جلب رصيد الحساب
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - جلب معلمات الرمز

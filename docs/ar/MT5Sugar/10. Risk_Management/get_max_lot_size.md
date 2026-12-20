# جلب الحد الأقصى لحجم اللوت (`get_max_lot_size`)

> **طريقة Sugar:** تعيد الحد الأقصى المسموح به لحجم المركز في رمز التداول.

**معلومات API:**

* **الطريقة:** `sugar.get_max_lot_size(symbol)`
* **القيمة المعادة:** الحد الأقصى للحجم باللوت (float)
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 معاملات الإدخال

| المعامل | النوع | مطلوب | القيمة الافتراضية | الوصف |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | نعم | - | رمز التداول (مثل "EURUSD") |

---

## القيمة المعادة

| النوع | الوصف |
|------|-------------|
| `float` | الحد الأقصى للحجم باللوت (مثل 100.0 لمعظم أزواج الفوركس) |

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تجلب الحد الأقصى لحجم اللوت الذي يسمح به الوسيط
- قيد خاص بالرمز
- ضرورية للتحقق من الحجم
- جزء من معلمات تداول الرمز

**السلوكيات الأساسية:**

- تعيد الحد الأقصى الذي يحدده الوسيط
- يبلغ عادةً 100.0 لوت لأزواج الفوركس الرئيسية
- قد يختلف حسب نوع الرمز
- يؤدي تجاوز هذا الحد إلى رفض الأمر
- تساوي SymbolInfo.volume_max

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.get_max_lot_size()
    ↓ calls
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ calls
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ MT5 Terminal
    ↓ returns maximum volume
```

**تسلسل الاستدعاءات:**

1. تستدعي Sugar Service.get_symbol_double() مع الخاصية SYMBOL_VOLUME_MAX
2. تمرر Service الطلب إلى Account.symbol_info_double()
3. يرسل Account طلب gRPC مع تعداد الخاصية
4. تجلب المنصة الحد الأقصى للحجم للرمز
5. تعيد قيمة float (أقصى عدد من اللوتات)

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## متى تستخدمها

**استخدم `get_max_lot_size()` في الحالات التالية:**

- تريد التحقق من أحجام المراكز الكبيرة
- تريد إنشاء أدوات للتحقق من حجم المركز
- تريد التحقق من حدود التداول
- تريد حصر الأحجام المحسوبة ضمن النطاق المسموح
- تريد إنشاء أنظمة لإدارة المخاطر

**لا تستخدمها في الحالات التالية:**

- لديك SymbolInfo بالفعل (استخدم info.volume_max)
- تتداول بأحجام صغيرة (ومن غير المرجح بلوغ الحد)
- الحد الأقصى ثابت في الكود ومعروف
- لا تتحقق من الأحجام

---

## 🔗 أمثلة

### المثال 1: التحقق من الحد الأقصى لحجم اللوت

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("الحد الأقصى لأحجام الlots:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# الناتج:
# الحد الأقصى لأحجام الlots:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### المثال 2: التحقق من الحجم قبل التداول

```python
async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 150.0  # أكبر من الحد

    # اجلب الحد الأقصى
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"خطأ: يتجاوز الحجم {desired_volume} lots الحد الأقصى البالغ {max_volume}")
        print(f"جارٍ الخفض إلى الحد الأقصى: {max_volume}")
        desired_volume = max_volume

    # أصبح التداول آمنًا الآن
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"تم إرسال الأمر: {ticket} ({desired_volume} lots)")

# الناتج:
# خطأ: الحجم 150.0 lots يتجاوز الحد الأقصى البالغ 100.0
# جارٍ الخفض إلى الحد الأقصى: 100.0
# تم إرسال الأمر: 123456789 (100.0 lots)
```

### المثال 3: حصر الحجم المحسوب ضمن النطاق

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # احسب حجم المركز وفق المخاطرة
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # مخاطرة عالية
        sl_pips=10  # وقف خسارة ضيق
    )

    print(f"الحجم المحسوب: {calculated_volume} lots")

    # اجلب الحدود
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # احصر الحجم ضمن النطاق
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"تم حصر الحجم عند: {final_volume} lots")

    # تداول باستخدام حجم آمن
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"تم إرسال الأمر: {ticket}")

# الناتج:
# الحجم المحسوب: 200.0 lots
# تم حصر الحجم عند: 100.0 lots
# تم إرسال الأمر: 123456789
```

---

## الأخطاء الشائعة

**الخطأ 1: افتراض أن الحد الأقصى واحد لجميع الرموز**
```python
# خطأ: يختلف الحد الأقصى حسب الرمز
max_forex = 100.0  # قيمة ثابتة للفوركس

# قد يكون للعملات المشفرة حد أقصى مختلف
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # قد يفشل
```

**الحل:** اجلب الحد ديناميكيًا دائمًا
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**الخطأ 2: عدم التحقق من الحد الأدنى أيضًا**
```python
# التحقق من الحد الأقصى فقط
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# لكن قد يكون الحد الأدنى 0.01
await sugar.buy_market("EURUSD", volume=volume)  # يفشل
```

**الحل:** تحقق من الحدين الأدنى والأقصى
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**الخطأ 3: تجاوز الحد بسبب خطأ تقريب بسيط**
```python
# قد يتجاوز الحساب الحد قليلًا بسبب دقة الأعداد العشرية
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# تفشل المقارنة الصارمة
if calculated > max_vol:
    # يؤدي ذلك إلى التقريب للأسفل دون حاجة
```

**الحل:** قرّب إلى خطوة الحجم أولًا
```python
info = await sugar.get_symbol_info("EURUSD")

# قرّب إلى أقرب خطوة
volume = round(calculated / info.volume_step) * info.volume_step

# ثم احصر الحجم ضمن النطاق
volume = min(volume, info.volume_max)
```

---

## نصائح احترافية

**النصيحة 1: دالة مساعدة للتحقق من الحجم**
```python
async def validate_volume(sugar, symbol, volume):
    """تحقق من الحجم واضبطه وفق القيود."""
    info = await sugar.get_symbol_info(symbol)

    # قرّب إلى أقرب خطوة
    volume = round(volume / info.volume_step) * info.volume_step

    # احصر الحجم ضمن النطاق
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# طريقة الاستخدام
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"تم ضبط الحجم من {desired} إلى {safe_volume}")
```

**النصيحة 2: اجلب جميع قيود الحجم**
```python
async def get_volume_constraints(sugar, symbol):
    """اجلب جميع قيود الحجم."""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# طريقة الاستخدام
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"نطاق الحجم: {constraints['range']}")
print(f"الخطوة: {constraints['step']}")
print(f"القيم الممكنة: {constraints['step_count']}")

# الناتج:
# نطاق الحجم: 0.01 - 100.0
# الخطوة: 0.01
# القيم الممكنة: 9991
```

**النصيحة 3: حاسبة آمنة للحجم**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """احسب الحجم مع مراعاة جميع القيود."""
    info = await sugar.get_symbol_info(symbol)

    # قرّب إلى أقرب خطوة
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # احصر الحجم ضمن النطاق
    if volume < info.volume_min:
        print(f"الحجم {desired_volume} أقل من الحد الأدنى {info.volume_min}؛ سيُستخدم الحد الأدنى")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"الحجم {desired_volume} يتجاوز الحد الأقصى {info.volume_max}؛ سيُستخدم الحد الأقصى")
        volume = info.volume_max

    # التحقق النهائي
    if volume != desired_volume:
        print(f"الحجم بعد الضبط: {desired_volume} → {volume}")

    return volume

# طريقة الاستخدام
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# الناتج: الحجم 150.0 يتجاوز الحد الأقصى 100.0؛ سيُستخدم الحد الأقصى
# الناتج: الحجم بعد الضبط: 150.0 → 100.0
```

---

## 📚 انظر أيضًا

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - جلب معلومات الرمز كاملة (بما فيها volume_max)
- [calculate_position_size](calculate_position_size.md) - حساب حجم المركز وفق المخاطرة
- [can_open_position](can_open_position.md) - التحقق من إمكانية فتح المركز

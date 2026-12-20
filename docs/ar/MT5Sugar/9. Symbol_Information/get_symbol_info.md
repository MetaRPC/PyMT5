# جلب معلومات الرمز (`get_symbol_info`)

> **طريقة Sugar:** تعيد معلمات التداول الكاملة للرمز.

**معلومات API:**

* **الطريقة:** `sugar.get_symbol_info(symbol)`
* **القيمة المعادة:** كائن dataclass من النوع `SymbolInfo` يتضمن معلمات التداول
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 معاملات الإدخال

| المعامل | النوع | مطلوب | القيمة الافتراضية | الوصف |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | نعم | - | رمز التداول (مثل "EURUSD") |

---

## القيمة المعادة

كائن dataclass من النوع `SymbolInfo` يتضمن الحقول التالية:

| الحقل | النوع | الوصف |
|-------|------|-------------|
| `name` | `str` | اسم الرمز |
| `bid` | `float` | سعر BID الحالي |
| `ask` | `float` | سعر ASK الحالي |
| `spread` | `int` | السبريد الحالي بالنقاط |
| `digits` | `int` | عدد المنازل العشرية في السعر |
| `point` | `float` | أقل تغير في السعر (0.00001 لـ EURUSD) |
| `volume_min` | `float` | أقل حجم باللوت |
| `volume_max` | `float` | أكبر حجم باللوت |
| `volume_step` | `float` | خطوة الحجم (مثل 0.01) |
| `contract_size` | `float` | حجم العقد (100,000 لعقد فوركس قياسي) |

**الاستثناءات المحتملة:**

- `ValueError` إذا لم يُعثر على الرمز

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تجلب جميع معلمات الرمز في استدعاء واحد
- تعيد كائن SymbolInfo منظمًا
- أكثر كفاءة من إجراء عدة استدعاءات منفصلة
- تتضمن الأسعار الحالية وقيود التداول

**السلوكيات الأساسية:**

- تطلق ValueError إذا لم يكن الرمز موجودًا
- تعيد الأسعار الحالية (bid/ask)
- تتضمن قيود الحجم للتحقق من صحته
- تتضمن حجم العقد لحساب الهامش وقيمة البيب

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.get_symbol_info()
    ↓ calls
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ calls
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts 10 key fields into SymbolInfo
```

**تسلسل الاستدعاءات:**

1. تستدعي Sugar Service.get_symbol_params_many() مع عامل تصفية للرمز
2. تمرر Service الطلب إلى Account.symbol_params_many()
3. يرسل Account طلب gRPC إلى المنصة
4. تستخرج Sugar عشرة حقول أساسية من SymbolParams
5. تعيد كائن dataclass من النوع SymbolInfo

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- SymbolInfo dataclass: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## متى تستخدمها

**استخدم `get_symbol_info()` في الحالات التالية:**

- تحتاج إلى عدة معلمات للرمز
- تريد التحقق من الحجم قبل التداول
- تريد حساب قيمة البيب
- تريد تنسيق الأسعار بعدد المنازل الصحيح
- تريد التحقق من قيود التداول

**لا تستخدمها في الحالات التالية:**

- تحتاج إلى السعر الحالي فقط (استخدم `get_bid()` أو `get_ask()`)
- تحتاج إلى معلمة واحدة فقط (استخدم الطريقة الخاصة بها)
- تحتاج إلى جميع الرموز (استخدم `get_all_symbols()`)

---

## 🔗 أمثلة

### المثال 1: معلومات أساسية عن الرمز

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # اجلب معلومات EURUSD
    info = await sugar.get_symbol_info("EURUSD")

    print(f"الرمز: {info.name}")
    print(f"سعر BID: {info.bid:.{info.digits}f}")
    print(f"سعر ASK: {info.ask:.{info.digits}f}")
    print(f"السبريد: {info.spread} نقطة")
    print(f"المنازل العشرية: {info.digits}")
    print(f"قيمة point: {info.point}")
    print(f"حدود الحجم: {info.volume_min} - {info.volume_max}")
    print(f"خطوة الحجم: {info.volume_step}")
    print(f"حجم العقد: {info.contract_size}")

# الناتج:
# الرمز: EURUSD
# BID: 1.08432
# ASK: 1.08445
# السبريد: 13 points
# المنازل العشرية: 5
# قيمة point: 0.00001
# حدود الحجم: 0.01 - 100.0
# خطوة الحجم: 0.01
# حجم العقد: 100000.0
```

### المثال 2: التحقق من الحجم

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # اجلب معلومات الرمز
    info = await sugar.get_symbol_info(symbol)

    # تحقق من الحجم
    if desired_volume < info.volume_min:
        print(f"الحجم أصغر من الحد الأدنى ({info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"الحجم أكبر من الحد الأقصى ({info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # قرّب إلى أقرب خطوة
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"تم ضبط الحجم: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # أصبح التداول آمنًا الآن
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### المثال 3: حساب قيمة البيب

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # احسب قيمة البيب لlots واحد
    # في الفوركس: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"قيمة البيب لـ {symbol} (lots واحد):")
    print(f"  قيمة point: {info.point}")
    print(f"  حجم العقد: {info.contract_size}")
    print(f"  البيب الواحد = ${pip_value:.2f}")

    # لlots بحجم 0.1
    pip_value_mini = pip_value * 0.1
    print(f"  lots 0.1: ${pip_value_mini:.2f} لكل بيب")

# الناتج:
# قيمة النقطة لرمز EURUSD (lots واحد):
#   قيمة point: 1e-05
#   حجم العقد: 100000.0
#   البيب الواحد = $10.00
#   lots 0.1: $1.00 لكل بيب
```

---

## الأخطاء الشائعة

**الخطأ 1: عدم التعامل مع ValueError**
```python
# خطأ: الرمز غير موجود
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "لم يُعثر على الرمز FAKEUSD"
```

**الحل:** استخدم try-except أو تحقق أولًا
```python
# تحقق أولًا من وجود الرمز
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**الخطأ 2: استخدام أسعار قديمة**
```python
# الأسعار في SymbolInfo هي لقطة وقتية
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# أصبحت قيمتا info.bid وinfo.ask أقدم بـ60 ثانية الآن!
```

**الحل:** حدّث المعلومات أو استخدم get_bid() أو get_ask()
```python
# للحصول على السعر الحالي، استخدم الطرق المخصصة
current_bid = await sugar.get_bid("EURUSD")

# أو حدّث معلومات الرمز
info = await sugar.get_symbol_info("EURUSD")
```

**الخطأ 3: الخلط بين point والبيب**
```python
# point لا تساوي البيب
info = await sugar.get_symbol_info("EURUSD")

# point = أقل تغير في السعر (0.00001)
# البيب = 10 نقاط (0.0001)

# احسب البيب من النقاط
spread_pips = info.spread / 10  # Convert points to pips
```

---

## نصائح احترافية

**النصيحة 1: نسّق الأسعار بشكل صحيح**
```python
info = await sugar.get_symbol_info("EURUSD")

# استخدم digits للتنسيق
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"السعر: {formatted}")  # 1.08432 (5 منازل عشرية)
```

**النصيحة 2: تحقق من الحجم واضبطه**
```python
def adjust_volume(desired, info):
    """اضبط الحجم ليتوافق مع قيود الرمز."""
    # قيّد الحجم بين الحد الأدنى والأقصى
    volume = max(info.volume_min, min(desired, info.volume_max))

    # قرّب الحجم إلى أقرب خطوة
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**النصيحة 3: خزّن معلومات الرمز مؤقتًا**
```python
# خزّن الرموز المستخدمة باستمرار مؤقتًا
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """اجلب معلومات الرمز مع تخزينها مؤقتًا."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# استخدم المعلومات المخزنة مؤقتًا
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 انظر أيضًا

- [get_all_symbols](get_all_symbols.md) - عرض جميع الرموز المتاحة
- [is_symbol_available](is_symbol_available.md) - التحقق من وجود الرمز
- [get_symbol_digits](get_symbol_digits.md) - جلب عدد المنازل العشرية فقط
- [get_min_stop_level](get_min_stop_level.md) - جلب الحد الأدنى لمسافة SL/TP

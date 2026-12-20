# جلب جميع الرموز (`get_all_symbols`)

> **طريقة Sugar:** تعيد القائمة الكاملة بجميع رموز التداول المتاحة.

**معلومات API:**

* **الطريقة:** `sugar.get_all_symbols()`
* **القيمة المعادة:** قائمة بأسماء الرموز (نصوص)
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 معاملات الإدخال

لا توجد معاملات مطلوبة.

---

## القيمة المعادة

| النوع | الوصف |
|------|-------------|
| `List[str]` | قائمة بجميع أسماء الرموز المتاحة (مثل ["EURUSD" و"GBPUSD" ...]) |

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تجلب القائمة الكاملة بجميع الرموز المتاحة لدى الوسيط
- تستخدم جلبًا مجمعًا محسّنًا مع تقسيم النتائج إلى صفحات
- تعيد 100 رمز في كل صفحة
- أكثر كفاءة من الاستعلام عن كل رمز على حدة

**السلوكيات الأساسية:**

- تتعامل تلقائيًا مع تقسيم النتائج إلى صفحات
- تعيد جميع الرموز، وليس الظاهرة فقط
- تجلب 100 رمز في كل طلب
- قد تعيد مئات الرموز
- تعيد أسماء الرموز فقط، لا معلوماتها كاملة

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.get_all_symbols()
    ↓ loops with pagination (100 per page)
    ↓ calls
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ calls
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts symbol names from SymbolParams
```

**تسلسل الاستدعاءات:**

1. تبدأ Sugar حلقة تقسيم الصفحات (page=1, size=100)
2. تستدعي Sugar Service.get_symbol_params_many() من دون تصفية
3. تمرر Service الطلب إلى Account.symbol_params_many()
4. يرسل Account طلب gRPC إلى المنصة
5. تستخرج Sugar الاسم من كل كائن SymbolParams
6. تتابع تقسيم الصفحات حتى جلب جميع الرموز
7. تعيد القائمة الكاملة بأسماء الرموز

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## متى تستخدمها

**استخدم `get_all_symbols()` في الحالات التالية:**

- تريد إنشاء واجهة لاختيار الرموز
- تريد فحص جميع الرموز بحثًا عن فرص
- تريد التحقق من قوائم الرموز
- تريد اكتشاف الأدوات المتاحة
- تريد توفير الإكمال التلقائي لأسماء الرموز

**لا تستخدمها في الحالات التالية:**

- تحتاج إلى رموز محددة فقط (أدرجها مباشرةً في الكود)
- تحتاج إلى أزواج الفوركس فقط (استخدم التصفية)
- تحتاج إلى معلومات الرمز كاملة (استخدم `get_symbol_info()`)
- تريد التحقق من وجود رمز واحد (استخدم `is_symbol_available()`)

---

## 🔗 أمثلة

### المثال 1: عرض جميع الرموز المتاحة

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # اجلب جميع الرموز
    symbols = await sugar.get_all_symbols()

    print(f"إجمالي الرموز المتاحة: {len(symbols)}")
    print(f"أول 10 رموز: {symbols[:10]}")

# الناتج:
# إجمالي الرموز المتاحة: 358
# أول 10 رموز: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### المثال 2: العثور على أزواج الفوركس فقط

```python
async def find_forex_pairs():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # اجلب جميع الرموز
    all_symbols = await sugar.get_all_symbols()

    # رموز عملات الفوركس الشائعة
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # صفِّ أزواج الفوركس (يجب أن تكون العملتان ضمن القائمة الشائعة)
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"أزواج الفوركس: {len(forex_pairs)}")
    print(forex_pairs)

# الناتج:
# أزواج الفوركس: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### المثال 3: البحث عن رموز محددة

```python
async def search_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # اجلب جميع الرموز
    all_symbols = await sugar.get_all_symbols()

    # ابحث عن رموز الذهب
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"رموز الذهب: {gold_symbols}")

    # ابحث عن أزواج EUR
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"أزواج EUR ({len(eur_pairs)}): {eur_pairs}")

    # ابحث عن العملات المشفرة
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"العملات المشفرة: {crypto}")
```

---

## الأخطاء الشائعة

**الخطأ 1: توقع أن تكون النتائج مرتبة**
```python
# قد لا تكون الرموز مرتبة أبجديًا
symbols = await sugar.get_all_symbols()
# يعتمد الترتيب على استجابة الوسيط
```

**الحل:** رتّب النتائج يدويًا عند الحاجة
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**الخطأ 2: عدم تخزين النتائج مؤقتًا**
```python
# جلب جميع الرموز مرارًا يستغرق وقتًا
for i in range(10):
    symbols = await sugar.get_all_symbols()  # بطيء!
    # نفّذ إجراءً باستخدام الرموز
```

**الحل:** خزّن القائمة مؤقتًا
```python
# اجلبها مرة واحدة
symbols_cache = await sugar.get_all_symbols()

# استخدم القائمة المخزنة مؤقتًا
for i in range(10):
# استخدم `symbols_cache`
    pass
```

**الخطأ 3: افتراض أن جميع الرموز قابلة للتداول**
```python
# قد لا تكون جميع الرموز قابلة للتداول حاليًا
symbols = await sugar.get_all_symbols()

# قد تكون بعض الرموز معطلة أو مقيدة
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # قد يفشل!
```

**الحل:** تحقق أولًا مما إذا كان الرمز قابلًا للتداول
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # تحقق من الإتاحة
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # أصبح التداول آمنًا الآن
        pass
```

---

## نصائح احترافية

**النصيحة 1: خزّن الرموز مؤقتًا مع مدة صلاحية (TTL)**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """اجلب الرموز مع تخزين مؤقت لمدة ساعة."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# طريقة الاستخدام
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**النصيحة 2: جمّع الرموز حسب النوع**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """جمّع الرموز ضمن فئات."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['المعادن'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['العملات المشفرة'].append(symbol)
        elif len(symbol) == 6:  # Likely forex
            groups['فوركس'].append(symbol)
        else:
            groups['أخرى'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} رمز")
```

**النصيحة 3: أنشئ إكمالًا تلقائيًا لأسماء الرموز**
```python
async def autocomplete_symbol(prefix: str):
    """أكمل أسماء الرموز تلقائيًا."""
    all_symbols = await sugar.get_all_symbols()

    # اعثر على النتائج المطابقة
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # أعد أفضل 10 نتائج مطابقة

# طريقة الاستخدام
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 انظر أيضًا

- [get_symbol_info](get_symbol_info.md) - جلب جميع معلمات الرمز
- [is_symbol_available](is_symbol_available.md) - التحقق من وجود الرمز
- [get_symbol_digits](get_symbol_digits.md) - جلب عدد المنازل العشرية للرمز

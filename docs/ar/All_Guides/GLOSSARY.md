# مسرد مصطلحات PyMT5

> مصطلحات ومفاهيم خاصة بالمشروع. يشرح هذا المسرد بنية PyMT5 ومكوناته ومصطلحات أتمتة التداول المستخدمة في قاعدة الشيفرة.

---

## 🏗️ مصطلحات البنية

### البنية ثلاثية الطبقات

النمط الأساسي لتصميم PyMT5، ويتكون من ثلاثة مستويات للتجريد:

- **المستوى 1 (`MT5Account`):** اتصال gRPC منخفض المستوى بمنصة MT5
- **المستوى 2 (`MT5Service`):** طرائق تغليف تستخدم dataclasses وأنواع Python
- **المستوى 3 (`MT5Sugar`):** طرائق مساعدة عالية المستوى وأنماط جاهزة

---

### MT5Account

**🔹 المستوى 1 — API منخفض المستوى**

الطبقة الأساسية التي تتيح الوصول المباشر إلى منصة MT5 عبر بروتوكول gRPC.

**الخصائص الرئيسية:**

- استدعاءات gRPC مباشرة إلى منصة MT5
- استعادة الاتصال وإعادة الاتصال تلقائيًا
- التعامل مع كائنات طلب واستجابة protobuf
- تحكم كامل مع أعلى مستوى من التعقيد
- **43 طريقة غير متزامنة** تغطي عمليات MT5
- إعادة كائنات بيانات protobuf
- إعادة الاتصال تلقائيًا مع زيادة زمن الانتظار أُسّيًا
- إدارة الجلسات وتتبعها باستخدام UUID

**متى تستخدمها:** للمستخدمين المتقدمين الذين يحتاجون إلى تحكم دقيق أو تكاملات مخصصة أو أغلفة خاصة.

**الموقع:** `package/MetaRpcMT5/mt5_account.py` (نحو 1900 سطر) — الفئة التي تصدّرها `MetaRpcMT5`

**التوثيق:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 المستوى 2 — API لطرائق التغليف**

طبقة وسيطة تقدم توقيعات مبسطة للطرائق وتخفي تعقيدات protobuf.

**الخصائص الرئيسية:**

- تعيد أنواع Python واضحة مثل `float` و`int` و`str` و`datetime`
- تفك أغلفة `.data` في protobuf تلقائيًا
- تحوّل `Timestamp` إلى كائنات `datetime`
- تحوّل الأنواع من protobuf إلى أنواع Python الأساسية أو dataclasses
- تستخدم أسماء طرائق أبسط
- لا تطبّع القيم تلقائيًا؛ أنت تتحكم في الدقة
- **37 طريقة** للسيناريوهات الشائعة
- الغرض الأساسي: طبقة وسيطة بنيوية لـ `MT5Sugar`

**توزيع القيمة المضافة:**

- ✅ **11 طريقة ذات قيمة عالية أو عالية جدًا** — تجمع استدعاءات RPC وتتعامل مع فك protobuf وتحويلات datetime

- ⚪ **25 طريقة ذات قيمة منخفضة أو معدومة** — تمرير مباشر أو استخراج حقل واحد

**متى تستخدمها:** لبناء استراتيجيات مخصصة تتطلب تحكمًا أكبر من Sugar وتعقيدًا أقل من `MT5Account`.

**الموقع:** `src/pymt5/mt5_service.py` (أكثر من 1200 سطر)

**التوثيق:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 المستوى 3 — API مساعد عالي المستوى**

واجهة عالية المستوى لعمليات التداول الشائعة.

**الخصائص الرئيسية:**

- خصائص للوصول المباشر مثل `await sugar.balance`
- دعم مدير السياق `async with MT5Sugar(service) as sugar`
- استخدام ENUMs بدل الأرقام السحرية مثل `Period.TODAY` و`OrderType.BUY`
- طرائق موحّدة بقيم افتراضية مناسبة
- تنفيذ العمليات في سطر واحد
- تلميحات الأنواع في جميع المواضع
- أبسط واجهة، وتعالج الحالات الحدية
- **أفضل نقطة بداية** لـ 95% من حالات الاستخدام
- **62 طريقة + 7 خصائص = 69 عنصرًا إجمالًا**

**الميزات الرئيسية:**

- `buy_market(symbol, volume)` — فتح مركز بسطر واحد
- `calculate_position_size(symbol, risk_percent, sl_pips)` — حساب الحجم حسب المخاطر
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` — فتح صفقة مع SL/TP بالبيب
- `get_balance()` و`get_equity()` — معلومات الحساب بصورة غير متزامنة
- `close_all_positions()` — إغلاق طارئ للمراكز

**متى تستخدمها:** للتطوير السريع والنماذج الأولية والاستراتيجيات البسيطة والبرامج النصية.

**الموقع:** `src/pymt5/mt5_sugar.py` (أكثر من 2100 سطر)

**التوثيق:** [نظرة عامة على MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 مفاهيم خاصة بـ Python

### نمط Async/Await
نموذج البرمجة غير المتزامنة المدمج في Python.

**جميع طرائق PyMT5 غير متزامنة:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # أنشئ الاتصال واتصل بالخادم
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # استخدم await مع جميع العمليات غير المتزامنة
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# شغّل الدالة غير المتزامنة
asyncio.run(main())
```

**لماذا البرمجة غير المتزامنة؟**

- إدخال وإخراج غير حاجب لاستدعاءات gRPC
- أداء أفضل عند تنفيذ عمليات متعددة
- معالجة بيانات البث بكفاءة
- نمط Python المعتاد لعمليات الشبكة

**التوثيق:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclasses
حاويات بيانات منظّمة في Python.

**يستخدم `MT5Service` dataclasses لتنظيم البيانات:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # Account login number
    balance: float                                  # Account balance
    equity: float                                   # Equity (balance + floating P&L)
    user_name: str                                  # Client name
    leverage: int                                   # Account leverage (e.g., 100)
    trade_mode: Any                                 # Trade mode (demo/real/contest)
    company_name: str                               # Broker company name
    currency: str                                   # Deposit currency
    server_time: Optional[datetime]                 # Server time
    utc_timezone_shift_minutes: int                 # UTC timezone shift
    credit: float                                   # Credit facility
    margin: float                                   # Used margin
    free_margin: float                              # Free margin
    margin_level: float                             # Margin level %
    profit: float                                   # Floating P&L

# الاستخدام
summary = await service.get_account_summary()
print(f"الرصيد: {summary.balance}")  # الوصول إلى الخاصية مباشرةً
print(f"الوقت: {summary.server_time}")  # كائن datetime بالفعل
```

**الفوائد:**

- تلميحات الأنواع للإكمال التلقائي في بيئة التطوير
- الوصول إلى الخصائص مباشرةً بدل مفاتيح القواميس
- إنشاء `__repr__` و`__eq__` تلقائيًا
- جعل الكائن غير قابل للتغيير باستخدام `frozen=True`

---

### المولدات غير المتزامنة
طريقة Python لبث البيانات بصورة غير متزامنة.

**تعيد طرائق البث مولدات غير متزامنة:**
```python
# تعيد طريقة البث مولدًا غير متزامنًا
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"سعر Bid: {tick.bid}، سعر Ask: {tick.ask}")
    print(f"الوقت: {tick.time}")

    # يمكن الخروج من الحلقة في أي وقت
    if some_condition:
        break

# يتم التنظيف تلقائيًا عند الخروج من الحلقة
```

**قواعد أساسية:**

- استخدم `async for` لاستهلاك البيانات
- يتوقف المولد عند الخروج من الحلقة باستخدام `break`
- لا يلزم تنظيف يدوي
- يمكن استخدام `async with` لحصر البث ضمن كتلة

**مثال بمهلة زمنية:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("جارٍ التعامل مع انتهاء المهلة")
```

---

### ➕ الخصائص
سمات محسوبة في Python تبدو كحقول عادية.

**يستخدم `MT5Sugar` الخصائص للوصول المباشر:**

```python
# الخصائص لا تحتاج إلى أقواس
balance = await sugar.balance       # Not sugar.get_balance()
equity = await sugar.equity         # Not sugar.get_equity()
margin = await sugar.margin         # Not sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# جميعها خصائص غير متزامنة
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**الفوائد:**

- صياغة أوضح
- تبدو كالوصول إلى سمة عادية
- تظل غير متزامنة داخليًا
- مناسبة أكثر للبرامج النصية السريعة

---

### مدراء السياق
نمط في Python لتنظيف الموارد تلقائيًا.

**يدعم `MT5Sugar` استخدام `async with`:**
```python
# أنشئ المكدس كاملًا
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# استخدم Sugar مع مدير السياق
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# نظّف الموارد عند الانتهاء
await account.disconnect()
```

**لماذا مدراء السياق؟**

- بنية شيفرة أوضح
- نمط قياسي في Python
- استخدام الموارد ضمن نطاق محدد

**مهم: التنظيف اليدوي مطلوب**

استدعِ `await account.disconnect()` عند الانتهاء؛ فهو يغلق اتصال gRPC المستمر (`account.channel`) ويحرر الموارد:

- إغلاق اتصال gRPC المستمر
- تحرير موارد الشبكة
- منع تسرب الاتصالات
- تجنب أخطاء `DEADLINE_EXCEEDED` عند الخروج

من دون `disconnect()` يبقى الاتصال مفتوحًا وقد يؤدي ذلك إلى تسرب الموارد أو أخطاء عند إيقاف البرنامج.

**النمط الموصى به للتنظيف السليم:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # أضف الشيفرة هنا
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # Always cleanup
```

---

## 📦 مفاهيم تقنية

### التطبيع التلقائي
ضبط معلمات التداول تلقائيًا لتوافق متطلبات الوسيط.

**ما الذي يجري تطبيعه:**

- **الأحجام:** تقريب الحجم إلى خطوة الوسيط (مثل 0.01 لوت)
- **الأسعار:** تقريب السعر وفق حجم tick وعدد خانات الرمز (مثل 5 خانات لـ EURUSD)
- **وقف الخسارة / جني الربح:** ضبطهما وفق دقة الرمز

**أين يحدث:** تتولى منصة MT5 التطبيع، وتستفيد منه `MT5Service` و`MT5Sugar`.

**مثال:**
```python
# القيمة المرسلة: volume=0.0234
# تطبّع المنصة القيمة إلى volume=0.02 إذا كانت خطوة الوسيط 0.01
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**التطبيع اليدوي عند الحاجة:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# احصل على خطوة الحجم
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# قرّب إلى أقرب خطوة
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# النتيجة: 0.02

# احصل على عدد خانات الرمز لتطبيع السعر
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# قرّب السعر وفق عدد الخانات
price = 1.09876543
normalized_price = round(price, digits)
# النتيجة: 1.09877 (لوسيط يستخدم 5 خانات)
```

---

### حساب الحجم وفق المخاطر

احسب حجم المركز وفق مبلغ المخاطرة بدلًا من حجم لوت ثابت.

**المعادلة:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**المعلمات:**

- `risk_amount` — مبلغ المال الذي تقبل المخاطرة به (مثل 50 دولارًا)
- `stop_loss_pips` — المسافة إلى SL بالبيب (مثل 20 بيب)
- النتيجة: حجم لوت يعرّضك لخسارة 50 دولارًا إذا بلغ السعر SL

**الطرائق (`MT5Sugar`):**

```python
# احسب الحجم للمخاطرة المحددة
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# مخاطرة 2% مع SL عند 50 بيب

# اشترِ باستخدام حساب الحجم وفق المخاطر
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**حالة الاستخدام:** تطبيق إدارة مخاطر متسقة على جميع الصفقات.

---

### النقاط والبيب
**النقطة (Point):** أصغر حركة سعرية للرمز (tick واحد).

**البيب (Pip):** وحدة قياس تقليدية في الفوركس (0.0001 لمعظم الأزواج).

**العلاقة:**

- **وسطاء 5 خانات:** 1 بيب = 10 نقاط (EURUSD من 1.10000 إلى 1.10010 = 1 بيب)
- **وسطاء 3 خانات:** 1 بيب = نقطة واحدة (USDJPY من 110.00 إلى 110.01 = 1 بيب)

**في PyMT5:** تستخدم جميع واجهات API **النقاط** اتساقًا.

**التحويل:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# احصل على حجم النقطة
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 لدى وسيط يستخدم 5 خانات

# حوّل البيب إلى نقاط
pips = 20
points = pips * 10  # For 5-digit pairs
```

**لماذا النقاط؟** لأنها موحدة لجميع الأدوات، ومنها الفوركس والمعادن والمؤشرات والعملات المشفرة.

---

### طرائق تعتمد على البيب
طرائق مساعدة تستخدم البيب بدل النقاط لمتداولي الفوركس.

**الطرائق (`MT5Sugar`):**

```python
# أوامر السوق مع SL/TP بالبيب
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# أو استخدم الاسم البديل
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# أو استخدم الاسم البديل
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# أوامر معلّقة مع SL/TP بالبيب (تتطلب سعرًا مطلقًا)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**الفوائد:**

- تحديد SL/TP بالبيب، وهو مألوف لمتداولي الفوركس
- التحويل التلقائي إلى أسعار
- أخطاء أقل من الحساب اليدوي

---

### وقف الخسارة المتحرك

وقف خسارة متغير يتبع السعر في الاتجاه المربح.

**طريقة العمل:**

1. يُفتح المركز مع وقف خسارة أولي
2. عندما يصل الربح إلى حد معين (مثل +40 بيب)
3. ينتقل SL إلى نقطة التعادل أو مستوى أفضل
4. يتابع SL السعر بمسافة ثابتة
5. يثبت الأرباح مع استمرار تحرك السعر لصالح الصفقة

**مثال على التنفيذ:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # احصل على المركز للتحقق من الربح
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # dollars
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # For 5-digit

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # حرّك SL إلى الأعلى فقط (لمركز BUY)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**حالة الاستخدام:** تثبيت الأرباح في الأسواق ذات الاتجاه.

---

### التحوّط
فتح مركز معاكس لتثبيت مستوى الربح أو الخسارة الحالي.

**طريقة العمل:**

1. فتح المركز الأساسي (مثل BUY على EURUSD بحجم 0.1 لوت)
2. تحرك السعر عكس اتجاهك (-50 بيب)
3. فتح مركز التحوّط: SELL على EURUSD بحجم 0.1 لوت
4. يصبح صافي المركز صفرًا (والخسارة مثبتة عند -50 بيب)

**الغرض:**

- تثبيت الخسارة بدل الإغلاق عند وقف الخسارة
- حماية المركز خلال التقلبات أو الأخبار
- انتظار فرصة أفضل للخروج

**التنفيذ:**
```python
# المركز الأساسي
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... يتحرك السعر عكس اتجاهك ...

# مركز التحوّط
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# صافي المركز = 0، والخسارة مثبتة
```

**تحذير:** لا تسمح جميع شركات الوساطة أو اللوائح بالتحوّط؛ وغالبًا لا يدعمه الوسطاء في الولايات المتحدة.

---

### الأمر المعلّق
أمر يُنفذ تلقائيًا عندما يصل السعر إلى مستوى محدد.

**الأنواع:**

- **BUY LIMIT:** شراء بسعر **أقل** من الحالي (توقع تراجع السعر ثم ارتفاعه)
- **SELL LIMIT:** بيع بسعر **أعلى** من الحالي (توقع ارتفاع السعر ثم انخفاضه)
- **BUY STOP:** شراء بسعر **أعلى** من الحالي (اختراق صاعد)
- **SELL STOP:** بيع بسعر **أقل** من الحالي (اختراق هابط)

**الطرائق (`MT5Sugar`):**

```python
# أمر Buy Limit دون SL/TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# أمر Buy Limit مع SL/TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# أمر Sell Stop دون SL/TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# أمر Sell Stop مع SL/TP (لا توجد طريقة مخصصة؛ استخدم sell_stop ثم modify)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 مصطلحات gRPC والبروتوكول

### gRPC

إطار عالي الأداء لاستدعاء الإجراءات عن بُعد (RPC) ويستخدم HTTP/2.

**في PyMT5:**

- ترسل طبقة `MT5Account` طلبات gRPC إلى منصة MT5
- تشغّل المنصة خادم gRPC (ويُضبط عبر البوابة)
- تعتمد العمليات كلها نمط الطلب والاستجابة
- تستخدم async/await لتنفيذ الاستدعاءات دون حجب البرنامج

**إعداد الاتصال:**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**التوثيق:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers هو تنسيق من Google لتسلسل البيانات، مستقل عن لغة البرمجة.

**في PyMT5:**

- تستخدم جميع طرائق `MT5Account` طلبات واستجابات protobuf
- تُنشأ من ملفات `.proto`
- تسلسل ثنائي فعّال
- بنى رسائل آمنة من ناحية الأنواع

**مثال:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# طبقة MT5Account — تفك استجابة protobuf داخليًا بالفعل
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# القيمة المعادة: float (مثل 10000.0)
# ملاحظة: تستخرج الطريقة داخليًا res.data.requested_value قبل الإرجاع

# طبقة MT5Service — النتيجة نفسها باسم طريقة مختلف
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# القيمة المعادة: float (مثل 10000.0)
```

**تعيد `MT5Account` و`MT5Service` أنواع Python واضحة مثل `float` و`int` و`str`، لا كائنات protobuf.**

---

### ℹ️ رموز الإرجاع

رموز إرجاع protobuf التي تدل على نجاح العملية أو فشلها.

**الرموز الشائعة:**

- **10009** = نجاح (`TRADE_RETCODE_DONE`)
- **10008** = تم وضع أمر معلّق (`TRADE_RETCODE_PLACED`)
- **10004** = إعادة عرض السعر
- **10006** = رُفض الطلب
- **10013** = طلب غير صالح
- **10014** = حجم غير صالح
- **10015** = سعر غير صالح
- **10016** = مستويات إيقاف غير صالحة
- **10018** = السوق مغلق
- **10019** = الأموال غير كافية
- **10031** = لا يوجد اتصال بخادم التداول

**تحقق دائمًا من `returned_code` في عمليات التداول.**

**مثال:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"نجح التداول! رقم التذكرة: {result.order}")
elif result.returned_code == 10019:
    print("الأموال غير كافية")
else:
    print(f"فشل التداول: الرمز {result.returned_code}")
```

**التوثيق:** [مرجع رموز الإرجاع](RETURN_CODES_REFERENCE.md)

---

### 📡 نمط البث
تدفقات بيانات فورية باستخدام المولدات غير المتزامنة.

**طرائق البث:**
```python
# ابث بيانات tick
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"سعر Bid: {tick.bid}، سعر Ask: {tick.ask}")
    if should_stop:
        break  # Auto cleanup

# ابث أحداث التداول
async for trade_data in account.on_trade():
    print(f"النوع: {trade_data.type}")
    if trade_data.event_data:
        print(f"الأوامر الجديدة: {len(trade_data.event_data.new_orders)}")

# ابث أرباح المراكز (استقصاء كل 500 ms)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"التذكرة {pos.ticket}: الربح {pos.profit}")
```

**قواعد أساسية:**

- استخدم `async for` لاستهلاك التدفق
- استخدم `break` لإيقاف التدفق (مع تنظيف تلقائي)
- لا يلزم تنظيف يدوي
- يمكن استخدام `asyncio.timeout` للمهل (Python 3.11 أو أحدث)

**باستخدام مهلة:**
```python
import asyncio

# Python 3.11 أو أحدث
async with asyncio.timeout(60):  # 60 seconds max
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 وما قبله — استخدم asyncio.wait_for بدلًا من ذلك
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**التوثيق:** [دليل إدارة تدفقات gRPC](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ مصطلحات التداول

### مصطلحات التداول الأساسية

مفاهيم تداول أساسية ينبغي فهمها قبل استخدام MT5.

| المصطلح | الوصف | مثال / تفاصيل |
|------|-------------|-------------------|
| **Bid (سعر العرض)** | السعر الذي **يشتري** به الوسيط منك (أنت **تبيع** عند Bid) | سعر Bid لزوج EURUSD: 1.10000 |
| **Ask (سعر الطلب)** | السعر الذي **يبيع** به الوسيط لك (أنت **تشتري** عند Ask) | سعر Ask لزوج EURUSD: 1.10002 |
| **Spread (فرق السعر)** | الفرق بين Ask وBid (تكلفة التداول لدى الوسيط) | 1.10002 - 1.10000 = فرق سعر قدره 2 بيب |
| **Long / Buy (شراء)** | فتح مركز BUY (يربح عند ارتفاع السعر) | شراء EURUSD عند 1.10000 وإغلاقه عند 1.10050 = ربح +50 بيب |
| **Short / Sell (بيع)** | فتح مركز SELL (يربح عند انخفاض السعر) | بيع EURUSD عند 1.10000 وإغلاقه عند 1.09950 = ربح +50 بيب |
| **Position (مركز)** | صفقة مفتوحة BUY أو SELL قد تحقق ربحًا أو خسارة | BUY بحجم 0.1 لوت على EURUSD عند 1.10000 (ربح عائم حالي +50 دولارًا) |
| **Order (أمر)** | تعليمات لفتح مركز | أمر سوق (فوري) أو أمر معلّق (عند سعر محدد) |
| **Market Order (أمر سوق)** | أمر يُنفذ فورًا بالسعر الحالي | BUY على EURUSD بسعر Ask الحالي |
| **Pending Order (أمر معلّق)** | أمر يُفعّل تلقائيًا عند وصول السعر إلى مستوى محدد | BUY LIMIT عند 1.09950 (عندما ينخفض السعر إلى ذلك المستوى) |
| **Lot / Volume (الحجم)** | حجم المركز (اللوت الواحد = 100,000 وحدة من العملة الأساسية) | 0.01 لوت = 1,000 وحدة (لوت ميكرو) |
| **Stop Loss (SL) (وقف الخسارة)** | مستوى سعري لإغلاق الصفقة تلقائيًا للحد من الخسارة | يحد SL عند 1.09950 الخسارة إلى 50 بيب |
| **Take Profit (TP) (جني الربح)** | مستوى سعري لإغلاق الصفقة تلقائيًا عند الربح | يثبت TP عند 1.10050 ربحًا قدره 50 بيب |
| **Pip (بيب)** | وحدة قياسية لحركة السعر (0.0001 لمعظم أزواج الفوركس) | تختلف قيمة البيب بحسب دقة التسعير؛ المثال العددي هنا يحتاج مراجعة |
| **Point (نقطة)** | أصغر حركة سعرية (tick واحد) | لدى وسيط 5 خانات: 1 بيب = 10 نقاط |
| **Leverage (رافعة مالية)** | تمويل يتيحه الوسيط (مثل 1:100) | عند 1:100، تتيح 1,000 دولار من الهامش التحكم في 100,000 دولار اسميًا |
| **Margin (هامش)** | أموال محجوزة كضمان للمراكز المفتوحة | قد يتطلب فتح 1 لوت EURUSD برافعة 1:100 هامشًا قدره 1,000 دولار |
| **Free Margin (الهامش الحر)** | أموال متاحة لفتح مراكز جديدة | رصيد 10,000 دولار − هامش 1,000 دولار = هامش حر 9,000 دولار |
| **Balance (الرصيد)** | أموال الحساب دون احتساب المراكز المفتوحة | الإيداع الأولي + أرباح/خسائر الصفقات المغلقة |
| **Equity (حقوق الملكية)** | القيمة الحالية للحساب (الرصيد ± الربح/الخسارة العائمة) | رصيد 10,000 + ربح عائم 500 = Equity بقيمة 10,500 دولار |
| **Floating P/L (ربح/خسارة عائمة)** | ربح أو خسارة غير محققة للمراكز المفتوحة | ربح حالي +50 دولارًا لمركز لم يُغلق بعد |
| **Margin Level (مستوى الهامش)** | نسبة Equity إلى Margin مئويًا | 10,500 ÷ 1,000 = 1050% |
| **Margin Call (نداء الهامش)** | تحذير عند انخفاض مستوى الهامش عن حد معين | قد يصدر الوسيط تحذيرًا عند مستوى 100% |
| **Stop Out (الإغلاق الإجباري)** | إغلاق قسري للمراكز عند انخفاض مستوى الهامش بشدة | قد يغلق الوسيط المراكز عند مستوى 50% |
| **Drawdown (التراجع)** | انخفاض القيمة عن أعلى مستوى للرصيد أو Equity | من ذروة 11,000 إلى 10,000 دولار = تراجع 1,000 دولار (9.09%) |
| **Slippage (الانزلاق السعري)** | الفرق بين السعر المتوقع وسعر التنفيذ | طلب 1.10000 وتنفيذ 1.10003 = انزلاق 3 نقاط سعرية |

**مهم عند استخدام API:**

```python
# احصل على الأسعار
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# احصل على حالة الحساب
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# افتح المراكز
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# أغلق المراكز
await sugar.close_position(buy_ticket)

# عدّل SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### مبلغ المخاطرة
مبلغ المال الذي تقبل خسارته إذا وصل السعر إلى وقف الخسارة.

**مثال:** المخاطرة بمبلغ 50 دولارًا تعني خسارة هذا المبلغ إذا بلغ السعر SL، بافتراض عدم وجود انزلاق أو تكاليف إضافية.

**يُستخدم في:**

```python
# احسب الحجم لمخاطرة 2% وSL عند 50 بيب
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# افتح الصفقة بالحجم المحسوب وفق المخاطر
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# خاطِر بنسبة 2% من الرصيد بالضبط
```

---

### نقطة التعادل
نقل وقف الخسارة إلى سعر الدخول لإزالة المخاطرة السعرية المتبقية.

**مثال:**

- الدخول: BUY عند 1.10000
- يرتفع السعر إلى 1.10050 (ربح +50 بيب)
- انقل SL من 1.09950 إلى 1.10000 (نقطة التعادل)
- تصبح المخاطرة السعرية صفرًا؛ وأسوأ نتيجة هي التعادل قبل التكاليف والانزلاق

**التنفيذ:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### التداول الشبكي
استراتيجية تضع عدة أوامر معلّقة على مسافات متساوية أعلى السعر الحالي وأسفله.

**طريقة العمل:**

1. ضع أوامر BUY LIMIT أسفل السعر الحالي (مثلًا كل 20 بيب)
2. ضع أوامر SELL LIMIT أعلى السعر الحالي (مثلًا كل 20 بيب)
3. مع تذبذب السعر، تُفعّل الأوامر وتُغلق عند TP
4. تعمل بصورة أفضل في الأسواق العرضية

**مثال:**
```
Price: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**التنفيذ:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # حوّل البيب إلى نقاط

    # أمر Buy Limit أسفل Ask
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # أمر Sell Limit أعلى Bid
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**تحذير:** قد تؤدي التقلبات الشديدة إلى تفعيل أوامر كثيرة وزيادة التعرض للمخاطر.

---

### المضاربة السريعة (Scalping)
استراتيجية تداول سريعة تستهدف أرباحًا صغيرة (5–25 بيب) وتستخدم مستويات إيقاف ضيقة (10–20 بيب).

**الخصائص:**

- فترات احتفاظ قصيرة جدًا (ثوانٍ أو دقائق)
- نسبة صفقات رابحة مرتفعة وربح صغير لكل صفقة
- نسبة المخاطرة إلى العائد غالبًا من 1:1 إلى 1:2
- تتطلب فروق أسعار منخفضة

**التنفيذ:**
```python
# مضاربة سريعة مع SL عند 10 بيب وTP عند 15 بيب
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### التداول وقت الأخبار
وضع أوامر على جانبي السعر قبل صدور أخبار مهمة.

**طريقة العمل:**

1. قبل الخبر: ضع BUY STOP أعلى السعر وSELL STOP أسفله
2. عند صدور الخبر: يتحرك السعر بقوة في اتجاه واحد
3. يُفعّل أحد الأمرين؛ ألغِ الآخر
4. حاول الاستفادة من قفزة التقلب

**مثال:**
```
Current price: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
News -> Price spikes to 1.10050 -> Buy Stop triggers -> Cancel Sell Stop
```

**التنفيذ:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... انتظر صدور الخبر ...

# ملاحظة: لا تتضمن MT5Sugar طريقة delete_order
# لإلغاء الأوامر المعلقة، استخدم طرائق MT5Service أو MT5Account
```

**تحذير:** قد يؤدي الانزلاق وقت الأخبار إلى تفعيل الأمرين معًا.

---

### حدود الحجم
القيود التي يفرضها الوسيط على حجم المركز.

**احصل عليها عبر:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**تُستخدم في:** التحقق من صلاحية الحجم.

**التحقق:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # قرّب إلى أقرب خطوة
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 مصطلحات الإعداد

### settings.json

تقرأ الأمثلة إعداداتها من **`examples/0_common/settings.json`**، وهو JSON عادي تحمّله `load_settings()` من `examples/0_common/demo_helpers.py`. لا توجد في المشروع طبقة `.env` أو متغيرات بيئة للإعدادات.

**الحقول:**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **مطلوبة** (تتحقق منها `load_settings()`): `user` و`password` و`grpc_server` و`mt_cluster` و`test_symbol`.
- **اختياري:** `api_key` — تستخدم قيمة `MRPC_API_KEY` من البيئة عند غيابها، ثم `"TRIAL"` إذا لم يتوفر المتغير.
- تُحتفظ الحقول `host` و`port` و`test_volume` للمرجع، لكنها **لا** تُقرأ بواسطة `load_settings()` أو `create_and_connect_mt5()`.

`grpc_server` هو عنوان بوابة MetaRPC؛ أما `mt_cluster` فهو اسم خادم MT5 الذي يُمرر إلى `connect_by_server_name()`.

**الاستخدام:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # reads settings.json
account = await create_and_connect_mt5(config)  # builds MT5Account, then connect_by_server_name(server_name=config["mt_cluster"])
```

**تحذير:** يحتوي `settings.json` على بيانات اعتماد حقيقية؛ لا ترفعه إلى git وأضفه إلى `.gitignore`.

---

## مصطلحات مشتركة بين المكونات

### العمليات المجمّعة
تنفيذ إجراء واحد على عدة مراكز أو أوامر دفعة واحدة.

**الطرائق (`MT5Sugar`):**
```python
# أغلق جميع المراكز
count = await sugar.close_all_positions()          # All positions
count = await sugar.close_all_positions("EURUSD")  # By symbol only
```

**ملاحظة:** لحذف الأوامر المعلّقة، استخدم الطرائق المتاحة في `MT5Service` أو `MT5Account`.

**حالات الاستخدام:** الخروج الطارئ، والتنظيف في نهاية الجلسة، وإعادة ضبط الاستراتيجية.

---

### 📝 استعلامات السجل
استرجاع الأوامر والمراكز السابقة لتحليلها.

**الطرائق (`MT5Account`):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# احصل على سجل الأوامر
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# احصل على سجل المراكز
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**حالات الاستخدام:** تحليل الأداء وسجلات التداول والتحقق من الاستراتيجية.

---

### مشروع تعليمي

أمثلة PyMT5 وأدواته مواد تعليمية وعروض توضيحية لـ API، وليست أنظمة تداول إنتاجية.

**ما يترتب على ذلك:**

- دراسة الشيفرة والأنماط (نعم)
- تعديلها لتناسب احتياجاتك (نعم)
- اختبارها على حسابات تجريبية (نعم)
- استخدامها كنماذج لبناء استراتيجياتك (نعم)
- عدم استخدامها كما هي بأموال حقيقية (لا)
- عدم توقع إدارة مخاطر بمستوى الأنظمة الإنتاجية (لا)
- عدم توقع معالجة إنتاجية لكل الحالات الحدية (لا)

**تذكّر:** هذه أمثلة تعليمية وليست أنظمة إنتاجية مختبرة ميدانيًا.

---

## أنماط خاصة بـ Python

### معالجة الاستثناءات
آلية Python لمعالجة أخطاء API.

**استثناءات مخصصة:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"فشل الاتصال: {e}")
except ApiExceptionMT5 as e:
    print(f"خطأ في API: {e}")
```

**أخطاء عمليات التداول:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"فُتح المركز: رقم التذكرة {ticket}")
except RuntimeError as e:
    # ترفع MT5Sugar استثناء RuntimeError إذا لم تكن returned_code مساوية لـ 10009
    print(f"فشل التداول: {e}")
except Exception as e:
    print(f"خطأ غير متوقع: {e}")
```

---

### تلميحات الأنواع
نظام اختياري للأنواع الساكنة في Python لتحسين دعم بيئة التطوير.

**تستخدم شيفرة PyMT5 تلميحات الأنواع:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Get account balance."""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """Open BUY position at market price.

    Returns:
        int: Ticket number
    """
    pass
```

**الفوائد:**

- الإكمال التلقائي في بيئة التطوير
- فحص الأنواع الساكنة باستخدام mypy
- توثيق أوضح
- اكتشاف الأخطاء قبل التشغيل

---

### 🧱 ENUMs
أنواع التعداد في Python لتمثيل الثوابت ذات الأسماء.

**تستخدم PyMT5 ENUMs بدل الأرقام السحرية:**
```python
# ENUMs الخاصة بـ MT5Sugar
from pymt5.mt5_sugar import OrderType, Period

# ENUMs الخاصة بـ protobuf
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# استخدمها بدل الأرقام السحرية
order_type = OrderType.BUY  # Not 0
period = Period.TODAY       # Not 0

# خصائص الرمز
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # Not 1
)

# خصائص الحساب
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # Not 0
)
```

**التوثيق:** [مرجع استخدام ENUMs](ENUMS_USAGE_REFERENCE.md)

---

## انظر أيضًا

- **[النظرة العامة الرئيسية لـ MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — مرجع كامل لـ API منخفض المستوى
- **[نظرة عامة على API لـ MT5Service](../MT5Service/MT5Service.Overview.md)** — طبقة API متوسطة المستوى
- **[مرجع API لـ MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — API Sugar عالي المستوى
- **[دليل إدارة تدفقات gRPC](GRPC_STREAM_MANAGEMENT.md)** — دليل إدارة اشتراكات البث
- **[مرجع رموز الإرجاع](RETURN_CODES_REFERENCE.md)** — مرجع كامل لرموز الإرجاع
- **[دليل بيئة UserCode](USERCODE_SANDBOX_GUIDE.md)** — كيفية كتابة شيفرة مخصصة
- **[مشروعك الأول](Your_First_Project.md)** — دليل الإعداد والبدء السريع
- **[مرجع استخدام ENUMs](ENUMS_USAGE_REFERENCE.md)** — جميع ENUMs المتاحة
- **[دليل مستكشف Protobuf](PROTOBUF_INSPECTOR_GUIDE.md)** — استكشاف أنواع protobuf

---

«تداول بأمان، واكتب شيفرة واضحة، واجعل دوالك غير المتزامنة تنتظر دائمًا كما ينبغي.»

# دليل بيئة UserCode المعزولة

## ما هذه البيئة؟

هذه **بيئتك المعزولة** لكتابة شيفرة تداول MT5 مخصصة بلغة Python. أُعد الاتصال مسبقًا؛ ما عليك سوى إضافة منطق التداول الخاص بك.

## 🏁 بدء سريع

1. **الحالة مفعلة مسبقًا في main.py**
   - افتح `examples/main.py`
   - الحالة "17" مخصصة لبيئة الشيفرة الخاصة بك وجاهزة للاستخدام

2. **افتح `examples/5_usercode/17_usercode.py`**
   - اكتب شيفرتك أو أزل التعليق عن الأمثلة

3. **شغّل:**
   ```bash
   cd examples
   python main.py usercode
   ```

هذا كل شيء! ستعمل شيفرتك مع اتصال MT5 كامل.

## طريقة الاستخدام

### الخيار 1: تفعيل الأمثلة بإزالة التعليق

يحتوي الملف على خمسة أمثلة جاهزة للاستخدام:

```python
# المثال 1: الحصول على رصيد الحساب (Sugar - الأسهل)
# balance = await sugar.get_balance()
# print(f"الرصيد: {balance:.2f}")
```

أزل `#` من بداية السطر لتفعيل المثال!

### الخيار 2: كتابة شيفرتك الخاصة

أضف منطقك بين العلامات:

```python
# =================================================================
# اكتب شيفرتك هنا
# =================================================================

# اكتب استراتيجية التداول هنا...

# TODO: اكتب منطق التداول هنا
```

## الأوامر المتاحة

شغّل شيفرتك باستخدام:

```bash
# من مجلد examples
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## ما الذي أُعد مسبقًا؟

+ **الاتصال** - طرفية MT5 متصلة عبر gRPC

+ **الإعدادات** - تُحمّل من `examples/0_common/settings.json`

+ **account** - عميل gRPC منخفض المستوى (`MT5Account`)

+ **service** - غلاف متوسط المستوى (`MT5Service`)

+ **sugar** - واجهة Sugar عالية المستوى (`MT5Sugar`)

+ **async/await** - جميع الطرائق غير متزامنة

## 🧩 هل يمكن الجمع بين مستويات API؟

**نعم!** يمكنك استخدام المستويات الثلاثة في الملف نفسه:

```python
# مستوى منخفض (gRPC وprotobuf مباشرةً)
summary = await account.account_summary()
balance_pb = summary.account_balance

# مستوى متوسط (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# مستوى عالٍ (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

المتغيرات الثلاثة متاحة في الوقت نفسه:

- `account` - للتحكم الكامل (gRPC وprotobuf)
- `service` - لاستخدام طرائق ملائمة (طبقة Service)
- `sugar` - لأبسط استخدام (واجهة Sugar API)

## مرجع سريع

### الحصول على معلومات الحساب

```python
# واجهة Sugar API (الأسهل)
balance = await sugar.get_balance()
print(f"الرصيد: {balance:.2f}")

# واجهة Service API (تفاصيل أكثر)
account_info = await service.get_account_summary()
print(f"الرصيد: {account_info.balance:.2f} {account_info.currency}")
print(f"حقوق الملكية:  {account_info.equity:.2f}")

# واجهة Account API (تحكم كامل)
summary = await account.account_summary()
print(f"الرصيد: {summary.account_balance:.2f}")
```

### الحصول على السعر الحالي

```python
# واجهة Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: شراء={bid:.5f}، بيع={ask:.5f}")

# واجهة Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD شراء: {tick.bid:.5f}، بيع: {tick.ask:.5f}")
```

### فتح أمر سوق

```python
# واجهة Sugar API (الأسهل)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"تم فتح الأمر: #{ticket}")
except Exception as e:
    print(f"فشل الأمر: {e}")

# إضافة وقف الخسارة وجني الربح بوحدة النقاط
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# حساب حجم المركز وفق المخاطرة (2% مع وقف خسارة 50 نقطة)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### إرسال أمر معلق

```python
# أمر Buy Limit بسعر محدد ووقف الخسارة وجني الربح بالنقاط
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# أمر Buy Stop بسعر محدد
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# أمر Sell Limit بسعر محدد ووقف الخسارة وجني الربح
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### الحصول على المراكز المفتوحة

```python
# واجهة Sugar API
positions = await sugar.get_open_positions()
print(f"المراكز المفتوحة: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lots، "
          f"الربح: {pos.profit:.2f}")

# واجهة Service API مع عوامل تصفية
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### إغلاق المراكز

```python
# إغلاق مركز محدد
await sugar.close_position(ticket)

# إغلاق جميع مراكز الرمز
await sugar.close_all_positions("EURUSD")

# إغلاق جميع المراكز (كل الرموز)
await sugar.close_all_positions()
```

### تعديل مركز

```python
# تعديل وقف الخسارة وجني الربح
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# تعديل وقف الخسارة فقط
await sugar.modify_position_sl(ticket, sl=1.0850)

# تعديل جني الربح فقط
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### حساب حجم المركز

```python
# حساب حجم المركز وفق مستوى المخاطرة
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"الحجم لمخاطرة 2% ووقف خسارة 20 نقطة: {volume:.2f} lots")

# استخدام الحجم المحسوب بعد ذلك
ticket = await sugar.buy_market("EURUSD", volume)
```

## رموز الإرجاع (RetCodes)

**تحقق دائمًا من `returned_code` بعد عمليات التداول!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# إنشاء الطلب
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # أمر سوق (يحدد الوسيط السعر عند التنفيذ)
    # ... حقول أخرى
)

result = await service.place_order(request)

# التحقق من RetCode
if result.returned_code == 10009:  # نجاح لأوامر السوق
    print(f"[OK] تم فتح الأمر: #{result.order}")
elif result.returned_code == 10008:  # نجاح للأوامر المعلقة
    print(f"[نجاح] تم وضع الأمر المعلق: #{result.order}")
else:
    print(f"[فشل] تعذر تنفيذ الأمر: {result.comment} (الرمز {result.returned_code})")
```

**رموز إرجاع شائعة:**

- `10009` - نُفذ أمر السوق بنجاح
- `10008` - وُضع الأمر المعلق بنجاح
- `10019` - أموال غير كافية (هامش غير كافٍ)
- `10016` - مستويات إيقاف غير صالحة (وقف الخسارة/جني الربح قريب جدًا من السعر)
- `10018` - السوق مغلق

القائمة الكاملة: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ معالجة الأخطاء

تستخدم PyMT5 استثناءات Python لمعالجة الأخطاء:

### 1. أخطاء الاتصال والشبكة

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"خطأ في الاتصال أو الشبكة: {e}")
    return
```

### 2. أخطاء عمليات التداول (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"رُفض التداول: {result.comment}")
```

**تحقق من كليهما دائمًا!**

### النمط الموصى به:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[نجاح] تم تنفيذ الأمر رقم #{result.order}")
    else:
        print(f"[فشل] تعذر التنفيذ: {result.comment} (رمز الإرجاع: {result.returned_code})")

except Exception as e:
    print(f"[X] خطأ: {e}")
```

## 📝 التوثيق

- [النظرة العامة الرئيسية لـ MT5Account](../MT5Account/MT5Account.Master.Overview.md) - مرجع API كامل (43 طريقة)
- [نظرة عامة على MT5Service](../MT5Service/MT5Service.Overview.md) - غلاف متوسط المستوى (37 طريقة)
- [النظرة العامة الرئيسية لـ MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md) - واجهة Sugar عالية المستوى (62 طريقة و7 خصائص)
- [مرجع استخدام ENUMs](ENUMS_USAGE_REFERENCE.md) - جميع ENUMs في مكان واحد

## 🔑 الإعدادات

تقرأ `load_settings()` الإعدادات من `examples/0_common/settings.json`؛ وهو ملف الإعدادات الوحيد الذي تستخدمه الأمثلة (لا توجد طبقة `.env`).

```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

الحقول المطلوبة: `user` و`password` و`grpc_server` و`mt_cluster` و`test_symbol`. أما `api_key` فاختياري؛ وتُستخدم قيمة متغير البيئة `MRPC_API_KEY` إن وُجدت، وإلا فالقيمة الافتراضية `"TRIAL"`.

راجع [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) لمعرفة آلية التحميل.

## نصائح

1. **ابدأ ببساطة** - فعّل مثالًا واحدًا في كل مرة

2. **استخدم Sugar API** - طرائق مثل `buy_market_with_pips()` و
`calculate_position_size()` أسهل من استخدام الواجهة منخفضة المستوى

3. **تحقق من returned_code** - افحص نتيجة عمليات التداول دائمًا (10009 = نجاح)

4. **اختبر على حساب تجريبي** - تأكد من استخدام الحساب التجريبي أولًا!

5. **اقرأ التوثيق** - يشرح [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) جميع رموز الأخطاء

6. **استخدم async/await** - جميع الطرائق غير متزامنة

7. **تلميحات الأنواع** - استخدم الإكمال التلقائي في IDE لتحسين تجربة التطوير

8. **راجع الأمثلة** - يوجد أكثر من 15 مثالًا عمليًا في مجلد `examples/`

## أخطاء شائعة

[X] **نسيان استخدام await**
```python
balance = sugar.get_balance()  # لا تنسَ await!
```

[+] **استخدم await دائمًا**
```python
balance = await sugar.get_balance()
```

[X] **عدم معالجة الاستثناءات**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # من دون try/except!
```

[+] **عالج الاستثناءات دائمًا**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"تم فتح الأمر: #{ticket}")
except Exception as e:
    print(f"خطأ: {e}")
```

[X] **عدم التحقق من returned_code**
```python
result = await service.place_order(request)
# افتراض أن العملية نجحت!
```

[+] **تحقق من returned_code بعد عمليات التداول**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"فشل التداول: {result.comment}")
    return
```

## الحصول على المساعدة

- **أنواع protobuf**: راجع مجلد `package/MetaRpcMT5/` لتعريفات protobuf
- **رموز الأخطاء**: راجع [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **الأمثلة**: راجع مجلد `examples/` للشيفرات العملية
- **توثيق API**: راجع مجلد docs للمرجع الكامل

## مثال: استراتيجية تداول كاملة

فيما يلي مثال كامل يوضح معالجة الأخطاء بطريقة صحيحة:

```python
async def run_user_code():
    """دالة البيئة المعزولة - اكتب شيفرتك هنا!"""

    try:
        # تحميل الإعدادات
        config = load_settings()
    except Exception as e:
        print(f"خطأ في الإعدادات: {e}")
        return

    try:
        # الاتصال بـ MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"خطأ في الاتصال: {e}")
        return

    # إنشاء أغلفة Service وSugar
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # الحصول على معلومات الحساب
    try:
        balance = await sugar.get_balance()
        print(f"الرصيد: {balance:.2f}")
    except Exception as e:
        print(f"خطأ في الرصيد: {e}")
        return

    # حساب حجم المركز وفق المخاطرة (1% مع وقف خسارة 50 نقطة)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"خطأ في حجم المركز: {e}")
        return

    # فتح مركز بالحجم المحسوب
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] تم فتح المركز: #{ticket} بحجم {volume:.2f} lots")
    except Exception as e:
        print(f"خطأ في الأمر: {e}")
        return

    print("اكتمل تنفيذ الاستراتيجية!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**تداولًا موفقًا!**

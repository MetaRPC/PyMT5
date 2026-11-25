# MT5Service — نظرة عامة على API متوسط المستوى

---

## ⚠️ فهم أساسي

**MT5Service طبقة وسيطة معمارية** تقع بين MT5Account (رسائل gRPC وprotobuf) وMT5Sugar (منطق الأعمال).

### بنية الطبقات الثلاث:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  عالٍ                                        │
│ منطق الأعمال والأنماط الجاهزة والعمليات ذات السطر الواحد      │
└────────────────────┬─────────────────────────────────────┘
                     │  يستخدم طرائق Service
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  متوسط     ← أنت هنا                    │
│ يفك رسائل protobuf إلى dataclasses                        │
│ (تضيف بعض الطرائق قيمة، وبعضها يمرر الاستدعاء مباشرةً)          │
└────────────────────┬─────────────────────────────────────┘
                     │  يستدعي طرائق Account
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  منخفض                                       │
│ استدعاءات gRPC مباشرة تعيد كائنات بيانات protobuf         │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 Terminal
```

### تقييم قيمة المعالجة

**لا تضيف جميع طرائق MT5Service القيمة نفسها:**

- ✅ **قيمة عالية أو عالية جدًا** - فكّ معقد لرسائل protobuf وتحويلها إلى dataclasses

- ⚪ **قيمة متوسطة/منخفضة** — استخراج حقل بسيط من protobuf

- ⚪ **دون قيمة إضافية** — تمرير مباشر (`return await account.method()` أو `yield data`)

**الفكرة الأساسية:** توجد MT5Service أساسًا لتلبية **متطلبات بنية MT5Sugar**. عند استخدامها مباشرةً، قيّم المعالجة التي تنفذها كل طريقة فعليًا.

---

## التنقل السريع — نظرات عامة للأقسام

### [1. معلومات الحساب](./1.%20Account_Information.md)

**4 طرائق** - الرصيد وحقوق الملكية والهامش والرافعة المالية

- ✅ 1 قيمة عالية: `get_account_summary()` - تجمع 5 استدعاءات RPC وتحول الوقت إلى datetime

- ⚪ 3 طرائق دون قيمة إضافية: أغلفة تمرير مباشر بسيطة للاتساق المعماري

### [2. معلومات الرمز](./2.%20Symbol_Information.md)

**13 طريقة** - خصائص الرموز والأسعار وظروف التداول

- ✅ 9 طرائق تضيف قيمة - تعيد MT5Account بيانات protobuf تحتاج إلى فك (من عالية جدًا إلى منخفضة)
- ⚪ 4 طرائق لا تضيف قيمة إضافية - تمرير مباشر للاتساق المعماري

### [3. المراكز والأوامر](./3.%20Positions_Orders.md)

**5 طرائق** - المراكز المفتوحة والأوامر المعلقة والسجل

- ✅ طريقة واحدة ذات قيمة متوسطة: `get_opened_tickets()` - تحول الحقول المتكررة في protobuf إلى قوائم Python

- ⚪ طريقة واحدة ذات قيمة منخفضة: فك بسيط

- ⚪ 3 طرائق دون قيمة إضافية: تمرير مباشر

### [4. عمق السوق](./4.%20Market_Depth.md)

**3 طرائق** - أسعار المستوى الثاني ودفتر الأوامر (DOM)

- ✅ 1 قيمة عالية: `get_market_depth()` - تحوّل الحقول المتكررة في protobuf إلى قائمة من BookInfo

- ⚪ طريقتان ذاتا قيمة متوسطة: فك بسيط لقيمة منطقية

### [5. عمليات التداول](./5.%20Trading_Operations.md)

**6 طرائق** - تنفيذ الأوامر وحسابات الهامش

- ✅ 1 جدًا قيمة عالية: `check_order()` - تستخرج بنية protobuf متداخلة بعمق

- ✅ 2 قيمة عالية: `place_order()`, `modify_order()` - تسطح 10 حقول وتحولها إلى dataclass

- ⚪ 3 طرائق منخفضة القيمة: استخراج حقل واحد بسيط

### [6. طرائق البث](./6.%20Streaming_الطرائق.md)

**5 مولدات غير متزامنة** - التيكات والصفقات والأرباح في الوقت الفعلي

- ✅ 1 قيمة عالية: `stream_ticks()` - تحويل الوقت وإنشاء dataclass

- ⚪ 4 لا تضيف قيمة إضافية: تمرير مباشر (`yield data`)

---

## الطرائق الـ36 جميعها — مصنفة حسب القيمة

### ✅ طرائق تستحق الاستخدام المباشر

**قيمة عالية جدًا** (طريقة واحدة):

- `check_order()` - تستخرج بنية متداخلة بعمق `mql_trade_check_result` → OrderCheckResult

**قيمة عالية** (7 طرائق):

- `get_account_summary()` - تجمع 5 استدعاءات RPC وتحويل الوقت إلى datetime
- `get_symbol_params_many()` - تجمع 17 حقلًا وفكّ قائمة protobuf
- `get_symbol_tick()` - تحول طابع Unix الزمني إلى datetime وتفك 8 حقول
- `get_symbol_session_quote()` - تحول طابعي protobuf Timestamp إلى datetime
- `get_symbol_session_trade()` - تحول طابعي protobuf Timestamp إلى datetime
- `place_order()` - تحوّل 10 حقول protobuf إلى dataclass من النوع OrderResult
- `modify_order()` - تحوّل 10 حقول protobuf إلى dataclass من النوع OrderResult
- `get_market_depth()` - تحول الحقول المتكررة في protobuf إلى List[BookInfo] dataclass
- `stream_ticks()` - تحول protobuf Timestamp → datetime + SymbolTick dataclass

**قيمة متوسطة** (3 طرائق):

- `get_symbol_margin_rate()` - تفك protobuf وتنشئ dataclass
- `get_opened_tickets()` - تحول الحقول المتكررة في protobuf إلى قوائم Python
- `subscribe_market_depth()` - تفك `data.opened_successfully` من protobuf
- `unsubscribe_market_depth()` - تفك `data.closed_successfully` من protobuf

### ⚪ طرائق ذات قيمة محدودة أو معدومة

**قيمة منخفضة** (8 طرائق) — استخراج حقل واحد بسيط:

- `get_symbols_total()` - تفك `data.total`
- `get_symbol_double()` - تفك `data.value`
- `get_symbol_integer()` - تفك `data.value`
- `get_symbol_string()` - تفك `data.value`
- `get_positions_total()` - تفك `data.total_positions`
- `close_order()` - تفك `data.returned_code`
- `calculate_margin()` - تفك `data.margin`
- `calculate_profit()` - تفك `data.profit`

**دون قيمة إضافية** (18 طريقة) — تمرير مباشر:

- `get_account_double()` - تستدعي فقط `account.account_info_double()`
- `get_account_integer()` - تستدعي فقط `account.account_info_integer()`
- `get_account_string()` - تستدعي فقط `account.account_info_string()`
- `symbol_exist()` - تستدعي فقط `account.symbol_exist()`
- `get_symbol_name()` - تستدعي فقط `account.symbol_name()`
- `symbol_select()` - تستدعي فقط `account.symbol_select()`
- `is_symbol_synchronized()` - تستدعي فقط `account.symbol_is_synchronized()`
- `get_opened_orders()` - تستدعي فقط `account.opened_orders()`
- `get_order_history()` - تستدعي فقط `account.order_history()`
- `get_positions_history()` - تستدعي فقط `account.positions_history()`
- `stream_trade_updates()` - لا تفعل سوى `yield data`
- `stream_position_profits()` - لا تفعل سوى `yield data`
- `stream_opened_tickets()` - لا تفعل سوى `yield data`
- `stream_transactions()` - لا تفعل سوى `yield data`

---

## متى تستخدم MT5Service ومتى تستخدم MT5Account

### استخدم MT5Service عندما:

- ✅ تضيف الطريقة قيمة كبيرة أو كبيرة جدًا (بحسب القائمة أعلاه)
- ✅ تحتاج إلى API أبسط من protobuf (تحويل datetime أو استخدام dataclass)
- ✅ تعمل مع MT5Sugar (متطلب معماري)

### استخدم MT5Account مباشرةً عندما:

- تكون قيمة الطريقة معدومة أو منخفضة (تمرير مباشر أو فك بسيط)
- تحتاج إلى تحكم كامل في بنى protobuf
- يكون الأداء حرجًا (لتجنب طبقة إضافية)
- لا تتوفر الطريقة في MT5Service

**الوصول إلى MT5Account من MT5Service:**

```python
account = service.get_account()
# استدعاء طرائق المستوى المنخفض مباشرةً
```

---

## نمط الاستخدام

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # عميل gRPC منخفض المستوى
from pymt5.mt5_service import MT5Service  # غلاف متوسط المستوى
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. إنشاء MT5Account (عميل gRPC منخفض المستوى)
    account = MT5Account(
        user=12345678,  # رقم تسجيل الدخول إلى MT5
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # افتراضي "mt5.mrpc.pro:443"
        id_=uuid4()  # معرّف UUID اختياري لنسخة المنصة
    )

    # 2. الاتصال بخادم MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # اسم خادم/مجموعة وسيط MT5
        base_chart_symbol="EURUSD",  # رمز تهيئة الرسم البياني
        timeout_seconds=120
    )

    # 3. تغليف الكائن في MT5Service (المستوى المتوسط)
    service = MT5Service(account)

    # 4. استخدم الطرائق عالية القيمة
    summary = await service.get_account_summary()
    print(f"الرصيد: ${summary.balance:.2f}, حقوق الملكية: ${summary.equity:.2f}")

    # 5. في الطرائق التي لا تضيف قيمة، فكّر في استدعاء Account مباشرةً
    # بدلًا من: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # استدعاء مباشر: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. إغلاق الاتصال عند الانتهاء
    await account.disconnect()

asyncio.run(main())
```

---

## فهرس الطرائق الكامل

### 1. معلومات الحساب (4 طرائق)

**نظرة عامة:** [Account_Information.md](./1.%20Account_Information.md)

| الطريقة | القيمة | وظيفتها |
|--------|-------|--------------|
| `get_account_summary()` | ✅ عالٍ | تجمع 5 استدعاءات RPC وتحويل الوقت إلى datetime |
| `get_account_double()` | ⚪ دون قيمة إضافية | تمرير مباشر: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ دون قيمة إضافية | تمرير مباشر: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ دون قيمة إضافية | تمرير مباشر: `return await account.account_info_string()` |

---

### 2. معلومات الرمز (13 طريقة)

**نظرة عامة:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| الطريقة | القيمة | وظيفتها |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ عالٍ جدًا | تجمع 17 حقلًا وفكّ قائمة protobuf |
| `get_symbol_tick()` | ✅ عالٍ | تحول طابع Unix الزمني إلى datetime وتفك 8 حقول |
| `get_symbol_session_quote()` | ✅ عالٍ | تحول طابعي protobuf Timestamp إلى datetime |
| `get_symbol_session_trade()` | ✅ عالٍ | تحول طابعي protobuf Timestamp إلى datetime |
| `get_symbol_margin_rate()` | ⚪ متوسطة | تفك protobuf وتنشئ dataclass |
| `get_symbols_total()` | ⚪ منخفضة | تفك `data.total` من protobuf |
| `get_symbol_double()` | ⚪ منخفضة | تفك `data.value` من protobuf |
| `get_symbol_integer()` | ⚪ منخفضة | تفك `data.value` من protobuf |
| `get_symbol_string()` | ⚪ منخفضة | تفك `data.value` من protobuf |
| `symbol_exist()` | ⚪ دون قيمة إضافية | تمرير مباشر: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ دون قيمة إضافية | تمرير مباشر: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ دون قيمة إضافية | تمرير مباشر: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ دون قيمة إضافية | تمرير مباشر: `return await account.symbol_is_synchronized()` |

---

### 3. المراكز والأوامر (5 طرائق)

**نظرة عامة:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| الطريقة | القيمة | وظيفتها |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ متوسطة | تحول الحقول المتكررة في protobuf إلى قوائم Python |
| `get_positions_total()` | ⚪ منخفضة | تفك `data.total_positions` من protobuf |
| `get_opened_orders()` | ⚪ دون قيمة إضافية | تمرير مباشر: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ دون قيمة إضافية | تمرير مباشر: `return await account.order_history()` |
| `get_positions_history()` | ⚪ دون قيمة إضافية | تمرير مباشر: `return await account.positions_history()` |

---

### 4. عمق السوق (3 طرائق)

**نظرة عامة:** [Market_Depth.md](./4.%20Market_Depth.md)

| الطريقة | القيمة | وظيفتها |
|--------|-------|--------------|
| `get_market_depth()` | ✅ عالٍ | تحول الحقول المتكررة في protobuf إلى List[BookInfo] dataclass |
| `subscribe_market_depth()` | ⚪ متوسطة | تفك `data.opened_successfully` من protobuf |
| `unsubscribe_market_depth()` | ⚪ متوسطة | تفك `data.closed_successfully` من protobuf |

---

### 5. عمليات التداول (6 طرائق)

**نظرة عامة:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| الطريقة | القيمة | وظيفتها |
|--------|-------|--------------|
| `check_order()` | ✅ عالٍ جدًا | تستخرج `mql_trade_check_result` المتداخلة بعمق وتحولها إلى OrderCheckResult (8 حقول) |
| `place_order()` | ✅ عالٍ | تحوّل 10 حقول protobuf إلى dataclass من النوع OrderResult |
| `modify_order()` | ✅ عالٍ | تحوّل 10 حقول protobuf إلى dataclass من النوع OrderResult |
| `close_order()` | ⚪ منخفضة | تفك `data.returned_code` من protobuf → int |
| `calculate_margin()` | ⚪ منخفضة | تفك `data.margin` من protobuf → float |
| `calculate_profit()` | ⚪ منخفضة | تفك `data.profit` من protobuf → float |

---

### 6. طرائق البث (5 مولدات غير متزامنة)

**نظرة عامة:** [Streaming_الطرائق.md](./6.%20Streaming_الطرائق.md)

| الطريقة | القيمة | وظيفتها |
|--------|-------|--------------|
| `stream_ticks()` | ✅ عالٍ | تحول protobuf Timestamp → datetime + تنشئ SymbolTick dataclass (8 حقول) |
| `stream_trade_updates()` | ⚪ دون قيمة إضافية | تمرير مباشر: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ دون قيمة إضافية | تمرير مباشر: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ دون قيمة إضافية | تمرير مباشر: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ دون قيمة إضافية | تمرير مباشر: `async for data in account.on_trade_transaction(): yield data` |

---

## أفضل الممارسات

### 1. استخدم الطرائق عالية القيمة

```python
# جيد — استخدم الطرائق التي تضيف قيمة فعلية
summary = await service.get_account_summary()  # تجمع 5 استدعاءات RPC
symbols, _ = await service.get_symbol_params_many("EURUSD")  # تجمع 17 حقلًا
result = await service.check_order(request)  # تستخرج بنية متداخلة بعمق protobuf

# فكّر في استدعاء Account مباشرةً للطرائق التي لا تضيف قيمة
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# بدلًا من: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. التحقق من عمليات التداول

```python
# استخدم check_order() دائمًا قبل place_order()؛ فهي ذات قيمة عالية جدًا!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"نجاح! رقم الأمر: {result.order}")
```

### 3. معالجة الأخطاء

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"خطأ: {e}")
```

### 4. استخدام أحداث الإلغاء مع التدفقات

```python
import asyncio

cancel_event = asyncio.Event()

# استخدم stream_ticks() ذات القيمة العالية
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # الوقت بالفعل من نوع datetime!
    if should_stop:
        cancel_event.set()
```

---


**اختر بناءً على قيمة المعالجة الفعلية، لا على مستوى API فقط!**

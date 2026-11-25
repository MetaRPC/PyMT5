# جلب الأوامر التاريخية

> **الطلب:** جلب بيانات الأوامر التاريخية ضمن نطاق زمني محدد، مع دعم ترقيم الصفحات.

**معلومات API:**

* **Low-level API:** `MT5Account.order_history(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.AccountHelper`
* **Proto definition:** `OrderHistory` (defined in `mt5-term-api-account-helper.proto`)
* **Enums in this method:** 8 enums with 66 total constants (1 input, 7 output)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **Low-level client (generated):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 الخلاصة

* **ما هي؟** تجلب الأوامر والصفقات التاريخية ضمن نطاق زمني مع إمكانية الترتيب وترقيم الصفحات.
* **لماذا تستخدمها؟** لتحليل سجل التداول وحساب الإحصاءات ومراجعة الأوامر.
* **متى تستخدمها؟** استخدمها لسجل الأوامر، واستخدم `positions_history()` للمراكز المغلقة.

---

## 🎯 الغرض

استخدمها لاسترجاع بيانات التداول التاريخية:

* جلب الأوامر والصفقات السابقة ضمن نطاق زمني
* تحليل أداء التداول
* حساب إحصاءات الربح والخسارة
* مراجعة نشاط التداول
* تصدير سجل التداول
* دعم ترقيم الصفحات لمجموعات البيانات الكبيرة

---

## 📚 الشرح

للاطلاع على شرح تفصيلي خطوة بخطوة مع أمثلة، راجع:
**-> [order_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## توقيع الطريقة

```python
async def order_history(
    self,
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: account_helper_pb2.BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OrdersHistoryData
```

**رسالة الطلب:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**رسالة الاستجابة:**

```protobuf
message OrderHistoryReply {
  oneof response {
    OrdersHistoryData data = 1;
    Error error = 2;
  }
}

message OrdersHistoryData {
  int32 arrayTotal = 1;
  int32 pageNumber = 2;
  int32 itemsPerPage = 3;
  repeated HistoryData history_data = 4;
}
```

---

## 🔽 المدخلات

| Parameter       | Type                                 | Description                                          |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (required)                | وقت بدء الاستعلام عن السجل (بتوقيت الخادم)           |
| `to_dt`         | `datetime` (required)                | وقت انتهاء الاستعلام عن السجل (بتوقيت الخادم)             |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | طريقة الترتيب (حسب الوقت أو معرّف التذكرة)           |
| `page_number`   | `int` (optional)                     | رقم الصفحة لترقيم الصفحات (الافتراضي 0)               |
| `items_per_page`| `int` (optional)                     | عدد العناصر في الصفحة (0 افتراضيًا يعني عرض الكل)                     |
| `deadline`      | `datetime` (optional)                | الموعد النهائي لاستدعاء gRPC (وقت UTC)            |
| `cancellation_event` | `asyncio.Event` (optional)      | حدث لإلغاء العملية                        |

**الاستخدام:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# جلب سجل الأيام السبعة الماضية
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    page_number=0,
    items_per_page=100
)
```

---

## ⬆️ المخرجات — `OrdersHistoryData`

| Field           | Type                    | Python Type           | Description                              |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | إجمالي السجلات (في جميع الصفحات)      |
| `pageNumber`    | `int32`                 | `int`                 | رقم الصفحة الحالية                      |
| `itemsPerPage`  | `int32`                 | `int`                 | عدد العناصر في الصفحة                           |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | قائمة بسجلات الأوامر والصفقات التاريخية    |
| `next_page_token` | `string`              | `str`                 | مؤشر الصفحة التالية (يكون فارغًا في الصفحة الأخيرة) |

**يحتوي كل كائن HistoryData على:**

| Field           | Type               | Description                                          |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | الفهرس ضمن مجموعة النتائج                              |
| `history_order` | `OrderHistoryData` | تفاصيل الأمر (إن وجدت)                        |
| `history_deal`  | `DealHistoryData`  | تفاصيل الصفقة (إن وجدت)                         |

**حقول OrderHistoryData:**

- `ticket` (uint64) - رقم تذكرة الأمر
- `setup_time` (Timestamp) - وقت إنشاء الأمر
- `done_time` (Timestamp) - وقت تنفيذ الأمر
- `state` (BMT5_ENUM_ORDER_STATE) - حالة الأمر
- `price_current` (double) - السعر الحالي
- `price_open` (double) - سعر فتح الأمر
- `stop_limit` (double) - سعر Stop Limit
- `stop_loss` (double) - مستوى وقف الخسارة
- `take_profit` (double) - مستوى جني الربح
- `volume_current` (double) - الحجم الحالي
- `volume_initial` (double) - الحجم الأولي
- `magic_number` (int64) - معرّف المستشار الخبير
- `type` (BMT5_ENUM_ORDER_TYPE) - نوع الأمر
- `time_expiration` (Timestamp) - وقت انتهاء صلاحية الأمر
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - نوع التنفيذ
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - مدة صلاحية الأمر
- `position_id` (uint64) - تذكرة المركز
- `symbol` (string) - اسم الرمز
- `external_id` (string) - المعرّف الخارجي
- `comment` (string) - تعليق الأمر
- `account_login` (int64) - رقم دخول الحساب
- `setup_time_utc` (Timestamp) - وقت إنشاء الأمر (UTC)
- `done_time_utc` (Timestamp) - وقت تنفيذ الأمر (UTC)
- `time_expiration_utc` (Timestamp) - وقت انتهاء صلاحية الأمر (UTC)

**حقول DealHistoryData:**

- `ticket` (uint64) - رقم تذكرة الصفقة
- `profit` (double) - ربح الصفقة
- `commission` (double) - العمولة
- `fee` (double) - رسوم إضافية
- `price` (double) - سعر الصفقة
- `stop_loss` (double) - مستوى وقف الخسارة at deal time
- `take_profit` (double) - مستوى جني الربح وقت الصفقة
- `swap` (double) - رسوم التبييت
- `volume` (double) - حجم الصفقة
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - نوع الدخول
- `time` (Timestamp) - وقت الصفقة
- `type` (BMT5_ENUM_DEAL_TYPE) - نوع الصفقة
- `reason` (BMT5_ENUM_DEAL_REASON) - سبب الصفقة
- `position_id` (uint64) - معرّف المركز
- `comment` (string) - تعليق الصفقة
- `symbol` (string) - اسم الرمز
- `external_id` (string) - المعرّف الخارجي
- `account_login` (int64) - رقم دخول الحساب
- `time_utc` (Timestamp) - وقت الصفقة (UTC)
- `order` (uint64) - تذكرة الأمر الذي نتجت عنه الصفقة
- `magic` (int64) - رقم Magic للمستشار الخبير

---

## 🧱 التعدادات ذات الصلة (من Proto)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

مُعرّف في `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | الترتيب حسب وقت الفتح تصاعديًا |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | الترتيب حسب وقت الفتح تنازليًا |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | الترتيب حسب وقت الإغلاق تصاعديًا |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | الترتيب حسب وقت الإغلاق تنازليًا |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | الترتيب حسب معرّف التذكرة تصاعديًا |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | الترتيب حسب معرّف التذكرة تنازليًا |

**الاستخدام:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

مُعرّف في `mt5-term-api-account-helper.proto`. يُستخدم في `OrderHistoryData` لتحديد حالة الأمر.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | تم فحص الأمر، لكن الوسيط لم يقبله بعد |
| `BMT5_ORDER_STATE_PLACED` | 1 | قُبل الأمر |
| `BMT5_ORDER_STATE_CANCELED` | 2 | ألغى العميل الأمر |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | نُفذ الأمر جزئيًا |
| `BMT5_ORDER_STATE_FILLED` | 4 | نُفذ الأمر بالكامل |
| `BMT5_ORDER_STATE_REJECTED` | 5 | رُفض الأمر |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | انتهت صلاحية الأمر |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | يجري تسجيل الأمر وإرساله إلى نظام التداول |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | يجري تعديل الأمر وتغيير معلماته |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | يجري حذف الأمر من نظام التداول |

**الاستخدام:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# التحقق من حالة الأمر في السجل
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"تم تنفيذ الأمر {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE`

مُعرّف في `mt5-term-api-account-helper.proto`. يُستخدم في `OrderHistoryData` لتحديد نوع الأمر.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Market شراء order |
| `BMT5_ORDER_TYPE_SELL` | 1 | أمر بيع سوقي |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | أمر شراء معلق من نوع Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | بيع Limit pending order |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | شراء Stop pending order |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | أمر بيع معلق من نوع Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | أمر شراء معلق من نوع Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | أمر بيع معلق من نوع Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | إغلاق مقابل مركز opposite position |

**الاستخدام:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# تصفية أوامر الشراء
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"شراء order: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

مُعرّف في `mt5-term-api-account-helper.proto`. يُستخدم في `OrderHistoryData` لتحديد نوع تنفيذ الأمر.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | التنفيذ الكامل أو الإلغاء |
| `BMT5_ORDER_FILLING_IOC` | 1 | التنفيذ الفوري أو الإلغاء |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | الإضافة إلى دفتر الأوامر أو الإلغاء |

**الاستخدام:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# التحقق من نوع التنفيذ
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"أمر FOK: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

مُعرّف في `mt5-term-api-account-helper.proto`. يُستخدم في `OrderHistoryData` لتحديد مدة صلاحية الأمر.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | صالح حتى الإلغاء |
| `BMT5_ORDER_TIME_DAY` | 1 | صالح حتى نهاية يوم التداول الحالي |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | صالح حتى التاريخ المحدد |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | صالح حتى اليوم المحدد |

**الاستخدام:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# التحقق من نوع المدة
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"أمر GTC: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

مُعرّف في `mt5-term-api-account-helper.proto`. يُستخدم في `DealHistoryData` لتحديد نوع دخول الصفقة.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | دخول إلى مركز |
| `BMT5_DEAL_ENTRY_OUT` | 1 | خروج من مركز |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | عكس المركز |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | إغلاق مقابل مركز |

**الاستخدام:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# التحقق من نوع دخول الصفقة
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"دخول إلى مركز deal: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

مُعرّف في `mt5-term-api-account-helper.proto`. يُستخدم في `DealHistoryData` لتحديد نوع الصفقة.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | شراء |
| `BMT5_DEAL_TYPE_SELL` | 1 | بيع |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | رصيد |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | ائتمان |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | رسوم إضافية |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | تسوية تصحيحية |
| `BMT5_DEAL_TYPE_BONUS` | 6 | مكافأة |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | عمولة إضافية |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | عمولة يومية |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | عمولة شهرية |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | عمولة الوكيل اليومية |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | عمولة الوكيل الشهرية |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | فائدة |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | صفقة شراء ملغاة |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | صفقة بيع ملغاة |
| `BMT5_DEAL_DIVIDEND` | 15 | توزيعات أرباح |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | توزيعات أرباح معتمدة ضريبيًا |
| `BMT5_DEAL_TAX` | 17 | ضريبة |

**الاستخدام:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# تصفية صفقات الشراء والبيع
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"شراء deal: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"رصيد operation: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

مُعرّف في `mt5-term-api-account-helper.proto`. يُستخدم في `DealHistoryData` لتحديد سبب الصفقة.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | أُنشئت الصفقة يدويًا |
| `BMT5_DEAL_REASON_MOBILE` | 1 | أُنشئت الصفقة من تطبيق الهاتف المحمول |
| `BMT5_DEAL_REASON_WEB` | 2 | أُنشئت الصفقة عبر منصة الويب |
| `BMT5_DEAL_REASON_EXPERT` | 3 | أنشأ المستشار الخبير الصفقة |
| `BMT5_DEAL_REASON_SL` | 4 | أُنشئت الصفقة نتيجة وقف الخسارة |
| `BMT5_DEAL_REASON_TP` | 5 | أُنشئت الصفقة نتيجة جني الربح |
| `BMT5_DEAL_REASON_SO` | 6 | أُنشئت الصفقة نتيجة Stop Out |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | صفقة ناتجة عن التبييت |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | صفقة ناتجة عن هامش التباين |
| `BMT5_DEAL_REASON_SPLIT` | 9 | صفقة ناتجة عن تجزئة |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | صفقة ناتجة عن إجراء مؤسسي |

**الاستخدام:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# التحقق من سبب الصفقة
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"صفقة وقف الخسارة: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"صفقة EA: {item.history_deal.ticket}")
```

---

## 🧩 ملاحظات ونصائح

* **توقيت الخادم:** تستخدم المعلمتان `from_dt` و`to_dt` توقيت الخادم، وليس UTC.
* **ترقيم الصفحات:** استخدم `page_number` و`items_per_page` مع مجموعات البيانات الكبيرة. اضبط `items_per_page=0` لاسترجاع جميع النتائج.
* **العدد الإجمالي:** يوضح الحقل `arrayTotal` عدد السجلات في جميع الصفحات.
* **إعادة الاتصال التلقائي:** توجد حماية مدمجة من أخطاء gRPC المؤقتة.
* **يلزم الاتصال أولًا:** استدعِ `connect_by_host_port()` أو `connect_by_server_name()` أولًا.
* **سلامة التزامن:** يمكن استدعاء الطريقة بالتوازي من عدة مهام `asyncio` بأمان.
* **التعامل مع UUID:** ينشئ الخادم تلقائيًا UUID لمثيل الطرفية عند عدم تحديده. 
  للتحكم الصريح، مثلًا في سيناريوهات البث، مرّر `id_=uuid4()` إلى المُنشئ.
  
---

## 🔗 أمثلة الاستخدام

### 1) جلب سجل الأيام السبعة الماضية

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # آخر 7 أيام
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"إجمالي السجلات: {data.arrayTotal}")
        print(f"تم الإرجاع: {len(data.history_data)} سجل")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"الصفقة #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) جلب السجل مع ترقيم الصفحات

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """جلب جميع سجلات التاريخ باستخدام ترقيم الصفحات"""
    all_records = []
    page = 0

    while True:
        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
            page_number=page,
            items_per_page=page_size
        )

        print(f"[OK] الصفحة {page + 1}: {len(data.history_data)} سجل")

        all_records.extend(data.history_data)

        # التحقق مما إذا كنا قد استرجعنا جميع السجلات
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] إجمالي السجلات المجلوبة: {len(all_records)}")
    return all_records

# مثال الاستخدام:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) حساب إجمالي الربح خلال فترة

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """حساب إجمالي الربح خلال فترة زمنية"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # Get all
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"إجمالي الربح ({from_dt.date()} إلى {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# مثال الاستخدام:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) جلب سجل تداول اليوم

```python
async def get_today_history(account: MT5Account):
    """جلب جميع صفقات اليوم"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nنشاط التداول اليوم:")
    print(f"إجمالي السجلات: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# مثال الاستخدام:
await get_today_history(account)
```

### 5) تصدير السجل إلى CSV

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """تصدير سجل الأوامر إلى ملف CSV"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Time', 'Symbol', 'Type', 'Volume',
            'Price', 'Profit', 'العمولة', 'رسوم التبييت'
        ])

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                time = deal.time.ToDatetime()
                writer.writerow([
                    deal.ticket,
                    time.strftime('%Y-%m-%d %H:%M:%S'),
                    deal.symbol,
                    deal.type,
                    deal.volume,
                    deal.price,
                    deal.profit,
                    deal.commission,
                    deal.swap
                ])

    print(f"[OK] تم تصدير {data.arrayTotal} سجل إلى {filename}")

# مثال الاستخدام:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) مقارنة الصفقات الرابحة والخاسرة

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """تحليل الصفقات الرابحة مقارنة بالخاسرة"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print(f"\nإحصاءات التداول:")
    print(f"  إجمالي الصفقات: {total_trades}")
    print(f"  الصفقات الرابحة: {wins} ({win_rate:.1f}%)")
    print(f"  الصفقات الخاسرة: {losses}")
    print(f"  ربح الصفقات الرابحة: ${total_win_profit:.2f}")
    print(f"  ربح الصفقات الخاسرة: ${total_loss_profit:.2f}")
    print(f"  صافي الربح: ${result['net_profit']:+.2f}")

    return result

# مثال الاستخدام:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## أنماط شائعة

### جلب سجل رمز محدد

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """تصفية السجل حسب الرمز"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### حساب الربح اليومي

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """حساب الربح اليومي"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt, items_per_page=0)

    daily_profit = defaultdict(float)

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            date = deal.time.ToDatetime().date()
            daily_profit[date] += deal.profit

    return dict(daily_profit)
```

---

## 📚 راجع أيضًا

* [positions_history](./positions_history.md) — جلب المراكز المغلقة تاريخيًا
* [opened_orders](./opened_orders.md) — جلب الأوامر المفتوحة حاليًا
* [positions_total](./positions_total.md) — جلب عدد المراكز المفتوحة




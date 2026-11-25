# جلب الأوامر والمراكز المفتوحة حاليًا

> **الطلب:** جلب صورة كاملة بجميع تفاصيل الأوامر والمراكز المفتوحة حاليًا.

**معلومات API:**

* **Low-level API:** `MT5Account.opened_orders(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.AccountHelper`
* **Proto definition:** `OpenedOrders` (defined in `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **Low-level client (generated):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 الخلاصة

* **ما هي؟** تجلب التفاصيل الكاملة لجميع الأوامر المعلقة والمراكز المفتوحة.
* **لماذا تستخدمها؟** للحصول على نظرة شاملة لحالة التداول الحالية مع تفاصيل الأوامر والمراكز.
* **متى تستخدمها؟** استخدمها للحصول على التفاصيل الكاملة. استخدم `positions_total()` للعدد فقط، و`opened_orders_tickets()` لمعرّفات التذاكر فقط.

---

## 🎯 الغرض

استخدمها للحصول على معلومات تفصيلية عن الأوامر والمراكز الحالية:

* جلب جميع الأوامر المعلقة (Buy Limit وSell Stop وغيرها)
* جلب جميع المراكز المفتوحة (شراء أو بيع مع الربح والخسارة)
* متابعة حالة التداول الحالية
* تنفيذ منطق إدارة المراكز
* عرض الأوامر والمراكز الحالية في واجهة المستخدم
* حساب إجمالي التعرض للمخاطر

---

## 📚 الشرح

للاطلاع على شرح تفصيلي خطوة بخطوة مع أمثلة، راجع:
**-> [opened_orders - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## توقيع الطريقة

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**رسالة الطلب:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**رسالة الاستجابة:**

```protobuf
message OpenedOrdersReply {
  oneof response {
    OpenedOrdersData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersData {
  repeated OpenedOrderInfo opened_orders = 1;
  repeated PositionInfo position_infos = 2;
}
```

---

## 🔽 المدخلات

| المعلمة | النوع | الوصف |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | طريقة ترتيب الأوامر (حسب الوقت أو معرّف التذكرة) |
| `deadline`    | `datetime` (optional)             | الموعد النهائي لاستدعاء gRPC (وقت UTC)              |
| `cancellation_event` | `asyncio.Event` (optional) | حدث لإلغاء العملية                    |

**خيارات الموعد النهائي:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# مع نمط الترتيب والموعد النهائي
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# الترتيب الافتراضي (حسب وقت الفتح تصاعديًا)
data = await account.opened_orders()
```

---

## ⬆️ المخرجات — `OpenedOrdersData`

| الحقل | النوع | نوع Python | الوصف |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | قائمة بالأوامر المعلقة                   |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | List of مركز مفتوحs                   |

**القيمة المعادة:** تعيد الطريقة كائن `OpenedOrdersData`، ويمكن الوصول إلى القائمتين من خلال سمات الكائن.

### `OpenedOrderInfo` (item of `opened_orders`) — أمر معلق

| Field                  | Type                          | Description                                            |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | فهرس يبدأ من الصفر ضمن قائمة النتائج                    |
| `ticket`               | `uint64`                      | تذكرة الأمر (معرّف فريد)                               |
| `price_current`        | `double`                      | سعر السوق الحالي                                   |
| `price_open`           | `double`                      | السعر المطلوب أو سعر فتح الأمر                      |
| `stop_limit`           | `double`                      | السعر المحفز لأمر Stop Limit                               |
| `stop_loss`            | `double`                      | سعر وقف الخسارة                                        |
| `take_profit`          | `double`                      | سعر جني الربح                                      |
| `volume_current`       | `double`                      | الحجم المتبقي غير المنفذ باللوت                    |
| `volume_initial`       | `double`                      | الحجم الأولي باللوت                                 |
| `magic_number`         | `int64`                       | رقم Magic للمستشار الخبير                            |
| `reason`               | `int32`                       | رمز سبب إنشاء الأمر                             |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | نوع الأمر (شراء/بيع/Limit/Stop/...)                    |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | حالة الأمر (موضوع/منفذ/...)                         |
| `time_expiration`      | `Timestamp`                   | وقت انتهاء الصلاحية (بتوقيت الخادم)                          |
| `time_setup`           | `Timestamp`                   | وقت وضع الأمر (بتوقيت الخادم)                           |
| `time_done`            | `Timestamp`                   | وقت التنفيذ أو الإلغاء (بتوقيت الخادم)              |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| سياسة التنفيذ                                         |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | سياسة انتهاء الصلاحية                                      |
| `position_id`          | `int64`                       | معرّف المركز المرتبط بهذا الأمر                      |
| `position_by_id`       | `int64`                       | معرّف المركز المقابل (للإغلاق بمركز معاكس)                    |
| `symbol`               | `string`                      | رمز التداول                                         |
| `external_id`          | `string`                      | المعرّف الخارجي لدى الوسيط                                |
| `comment`              | `string`                      | تعليق الأمر                                          |
| `account_login`        | `int64`                       | رقم دخول الحساب (المالك)                                  |
| `time_expiration_utc`  | `Timestamp`                   | وقت انتهاء الصلاحية (UTC)                                  |
| `time_setup_utc`       | `Timestamp`                   | وقت وضع الأمر (UTC)                                   |
| `time_done_utc`        | `Timestamp`                   | وقت التنفيذ أو الإلغاء (UTC)                      |

### `PositionInfo` (item of `position_infos`) — مركز مفتوح

| Field                   | Type                        | Description                                 |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | فهرس يبدأ من الصفر ضمن قائمة النتائج         |
| `ticket`                | `uint64`                    | تذكرة المركز (معرّف فريد)                 |
| `open_time`             | `Timestamp`                 | وقت فتح المركز (بتوقيت الخادم)            |
| `volume`                | `double`                    | حجم المركز باللوت                     |
| `price_open`            | `double`                    | سعر الفتح                                  |
| `stop_loss`             | `double`                    | سعر وقف الخسارة                             |
| `take_profit`           | `double`                    | سعر جني الربح                           |
| `price_current`         | `double`                    | سعر السوق الحالي                        |
| `swap`                  | `double`                    | Accumulated swap                            |
| `profit`                | `double`                    | الربح أو الخسارة العائمة الحالية                |
| `last_update_time`      | `Timestamp`                 | وقت آخر تحديث (بتوقيت الخادم)              |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | نوع المركز (شراء/بيع)                    |
| `magic_number`          | `int64`                     | رقم Magic للمستشار الخبير                 |
| `identifier`            | `int64`                     | معرّف المركز                         |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | سبب فتح المركز              |
| `symbol`                | `string`                    | رمز التداول                              |
| `comment`               | `string`                    | تعليق المركز                            |
| `external_id`           | `string`                    | المعرّف الخارجي لدى الوسيط                     |
| `position_commission`   | `double`                    | عمولة المركز                 |
| `account_login`         | `int64`                     | رقم دخول الحساب (المالك)                       |
| `open_time_utc`         | `Timestamp`                 | وقت فتح المركز (UTC)                     |
| `last_update_time_utc`  | `Timestamp`                 | وقت آخر تحديث (UTC)                      |

---

## 🧱 التعدادات ذات الصلة (من Proto)

> **ملاحظة:** يمكن استخدام التعدادات في Python من الوحدة `account_helper_pb2`. تستخدم هذه الطريقة **7 تعداد** تضم **40 ثابتًا**.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

مُعرّف في `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | الترتيب حسب وقت الفتح (الأقدم أولًا) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | الترتيب حسب وقت الفتح (الأحدث أولًا) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | الترتيب حسب معرّف التذكرة تصاعديًا |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | الترتيب حسب معرّف التذكرة تنازليًا |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (for field `OpenedOrderInfo.type`)

مُعرّف في `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | أمر شراء سوقي (مركز شراء) |
| `BMT5_ORDER_TYPE_SELL` | 1 | أمر بيع سوقي (مركز بيع) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit أمر معلق |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit أمر معلق |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop أمر معلق |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop أمر معلق |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | أمر شراء من نوع Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | أمر بيع من نوع Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | أمر إغلاق مقابل مركز معاكس |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# التحقق من نوع الأمر
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"أمر Buy Limit: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (for field `OpenedOrderInfo.state`)

مُعرّف في `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | تم فحص الأمر، لكن الوسيط لم يقبله بعد |
| `BMT5_ORDER_STATE_PLACED` | 1 | قُبل الأمر |
| `BMT5_ORDER_STATE_CANCELED` | 2 | ألغى العميل الأمر |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | نُفذ الأمر جزئيًا |
| `BMT5_ORDER_STATE_FILLED` | 4 | نُفذ الأمر بالكامل |
| `BMT5_ORDER_STATE_REJECTED` | 5 | رُفض الأمر |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | انتهت صلاحية الأمر |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | يجري تسجيل الأمر (إرساله إلى نظام التداول) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | يجري تعديل الأمر (تغيير معلماته) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | يجري حذف الأمر (إزالته من نظام التداول) |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# التحقق من حالة الأمر
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"الأمر {order.ticket} نشط")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (for field `OpenedOrderInfo.type_filling`)

مُعرّف في `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | التنفيذ الكامل أو الإلغاء: يُنفذ الأمر بالكامل أو يُلغى |
| `BMT5_ORDER_FILLING_IOC` | 1 | التنفيذ الفوري أو الإلغاء: يُنفذ الحجم المتاح |
| `BMT5_ORDER_FILLING_RETURN` | 2 | نمط التنفيذ Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | الإضافة إلى دفتر الأوامر أو الإلغاء |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# التحقق من نوع التنفيذ
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"الأمر {order.ticket} يستخدم Fill-or-Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (for field `OpenedOrderInfo.type_time`)

مُعرّف في `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | صالح حتى الإلغاء |
| `BMT5_ORDER_TIME_DAY` | 1 | صالح حتى نهاية يوم التداول |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | صالح حتى الوقت المحدد |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | صالح حتى نهاية اليوم المحدد |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# التحقق من نوع المدة
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"الأمر {order.ticket} من نوع GTC")
```

### `BMT5_ENUM_POSITION_TYPE` (for field `PositionInfo.type`)

مُعرّف في `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | مركز شراء (طويل) |
| `BMT5_POSITION_TYPE_SELL` | 1 | مركز بيع (قصير) |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# التحقق من نوع المركز
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"مركز طويل: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (for field `PositionInfo.reason`)

مُعرّف في `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | فتح العميل المركز يدويًا |
| `BMT5_POSITION_REASON_MOBILE` | 1 | فُتح المركز عبر تطبيق الهاتف المحمول |
| `BMT5_POSITION_REASON_WEB` | 2 | فُتح المركز عبر منصة الويب |
| `BMT5_POSITION_REASON_EXPERT` | 3 | فتح المستشار الخبير المركز |
| `ORDER_REASON_SL` | 4 | أُغلق المركز عند وقف الخسارة |
| `ORDER_REASON_TP` | 5 | أُغلق المركز عند جني الربح |
| `ORDER_REASON_SO` | 6 | أُغلق المركز بسبب Stop Out |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# التحقق من سبب فتح المركز
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"المركز {pos.ticket} فُتح بواسطة EA")
```

---

## 🧩 ملاحظات ونصائح

* **إعادة الاتصال التلقائي:** تتضمن جميع طرق `MT5Account` حماية مدمجة من أخطاء gRPC المؤقتة، مع إعادة الاتصال تلقائيًا عبر `execute_with_reconnect`.
* **المهلة الافتراضية:** إذا كانت `deadline` تساوي `None`، فستنتظر الطريقة إلى أجل غير مسمى أو حتى انتهاء مهلة الخادم.
* **قائمتان منفصلتان:** تُعاد الأوامر والمراكز في قائمتين منفصلتين؛ تحقق من كلتيهما.
* **يلزم الاتصال أولًا:** يجب استدعاء `connect_by_host_port()` أو `connect_by_server_name()` قبل استخدام الطريقة.
* **تفاصيل كاملة:** تعيد هذه الطريقة معلومات الأوامر والمراكز كاملة؛ استخدم `opened_orders_tickets()` لتقليل حجم البيانات.
* **سلامة التزامن:** يمكن استدعاء جميع الطرق غير المتزامنة بالتوازي من عدة مهام `asyncio` بأمان.
* **التعامل مع UUID:** ينشئ الخادم تلقائيًا UUID لمثيل الطرفية إذا لم تحدده. للتحكم الصريح، مثلًا في سيناريوهات البث، مرّر `id_=uuid4()` إلى المُنشئ.

---

## 🔗 أمثلة الاستخدام

### 1) جلب جميع الأوامر والمراكز المفتوحة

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
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.opened_orders(
            sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
            deadline=deadline
        )

        print(f"الأوامر المعلقة: {len(data.opened_orders)}")
        print(f"المراكز المفتوحة: {len(data.position_infos)}")

        # عرض المراكز
        for pos in data.position_infos:
            print(f"المركز #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # عرض الأوامر
        for order in data.opened_orders:
            print(f"الأمر #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) عدّ الأوامر والمراكز كلٌّ على حدة

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """جلب ملخص الأوامر والمراكز المفتوحة"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] الأوامر المعلقة: {summary['orders_count']}")
    print(f"[OK] المراكز المفتوحة: {summary['positions_count']}")
    print(f"[OK] الإجمالي: {summary['total_count']}")

    return summary

# مثال الاستخدام:
summary = await get_opened_summary(account)
```

### 3) حساب إجمالي الربح/الخسارة العائمة

```python
async def get_total_profit(account: MT5Account) -> float:
    """حساب إجمالي الربح أو الخسارة العائمة لجميع المراكز"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"إجمالي الربح/الخسارة العائمة: ${total_profit:+.2f}")
    return total_profit

# مثال الاستخدام:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] الحساب في خسارة: ${profit:.2f}")
```

### 4) البحث عن المراكز حسب الرمز

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """جلب جميع المراكز لرمز محدد"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] تم العثور على {len(positions)} مركز لـ {symbol}")
    return positions

# مثال الاستخدام:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} لوت، الربح/الخسارة: ${pos.profit:.2f}")
```

### 5) عرض تفاصيل المراكز

```python
async def display_positions(account: MT5Account):
    """عرض جميع المراكز بتنسيق واضح"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] No مركز مفتوحs")
        return

    print(f"\n{'='*80}")
    print(f"OPEN POSITIONS ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Symbol':<10} {'Volume':<8} {'Price':<10} {'Current':<10} {'Profit':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'TOTAL:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# مثال الاستخدام:
await display_positions(account)
```

### 6) متابعة الأوامر والمراكز الجديدة

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """متابعة التغييرات في الأوامر والمراكز"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # جمع جميع معرّفات التذاكر الحالية
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # اكتشاف العناصر الجديدة
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] {item_type} جديد: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] تم إغلاق {item_type}: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# مثال الاستخدام:
# مثال متابعة الأوامر والمراكز: await monitor_opened(account, interval=5.0)
```

### 7) جلب المراكز مرتبة حسب الربح

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """جلب المراكز ذات الأداء الأسوأ"""
    data = await account.opened_orders()

    # الترتيب حسب الربح (الأسوأ أولًا)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nأسوأ {limit} مركز:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# مثال الاستخدام:
worst = await get_worst_positions(account, limit=5)
```

### 8) التحقق من وجود مركز مفتوح على رمز

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """التحقق مما إذا كان هناك مركز مفتوح على الرمز"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] تم العثور على مركز لـ {symbol}")
    else:
        print(f"[INFO] لا يوجد مركز لـ {symbol}")

    return has_pos

# مثال الاستخدام:
if not await has_position_for_symbol(account, "EURUSD"):
    print("يمكن فتح مركز EURUSD جديد")
```

---

## أنماط شائعة

### بحث سريع عن مركز

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """العثور على مركز محدد باستخدام رقم تذكرته"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### حساب التعرض للمخاطر حسب الرمز

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """حساب الحجم الإجمالي لكل رمز"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 راجع أيضًا

* [positions_total](./positions_total.md) — جلب العدد فقط (أسرع)
* [opened_orders_tickets](./opened_orders_tickets.md) — جلب معرّفات التذاكر فقط
* [positions_history](./positions_history.md) — جلب المراكز المغلقة من السجل التاريخي
* [order_history](./order_history.md) — جلب الأوامر التاريخية





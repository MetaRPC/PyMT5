# الحصول على إجمالي عدد المراكز المفتوحة

> **الطلب:** معرفة العدد الإجمالي للمراكز المفتوحة حاليًا في حساب التداول.

**معلومات API:**

* **Low-level API:** `MT5Account.positions_total(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.TradeFunctions`
* **Proto definition:** `PositionsTotal` (defined in `mt5-term-api-trade-functions.proto`)
* **Enums في هذه الطريقة:** لا توجد (تُرجع الطريقة العدد فقط)

### RPC

* **Service:** `mt5_term_api.TradeFunctions`
* **Method:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **Low-level client (generated):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 الخلاصة

* **ما هي؟** تعيد العدد الإجمالي للمراكز المفتوحة من دون جلب تفاصيلها.
* **لماذا تستخدمها؟** للتحقق سريعًا من المراكز المفتوحة، وهي مفيدة لإدارة المخاطر ومنطق التداول.
* **متى تستخدمها؟** استخدمها عندما تحتاج إلى العدد فقط. استخدم `opened_orders()` للحصول على تفاصيل المراكز كاملة.

---

## 🎯 الغرض

استخدمها للحصول على العدد البسيط للمراكز المفتوحة من أجل:

* التحقق مما إذا كانت هناك مراكز مفتوحة
* متابعة عدد المراكز قبل فتح صفقات جديدة
* تطبيق حدّ للمراكز (الحد الأقصى للمراكز المتزامنة)
* فحص الحالة بسرعة من دون تحميل بيانات المراكز كاملة
* كفاءة أعلى مع نقل الحد الأدنى من البيانات

---

## 📚 الشرح

للاطلاع على شرح تفصيلي خطوة بخطوة مع أمثلة، راجع:
**-> [positions_total - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## توقيع الطريقة

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**رسالة الطلب:**

```protobuf
message Empty {
  // لا توجد معلمات مطلوبة
}
```

**رسالة الاستجابة:**

```protobuf
message PositionsTotalReply {
  oneof response {
    PositionsTotalData data = 1;
    Error error = 2;
  }
}

message PositionsTotalData {
  int32 total_positions = 1;
}
```

---

## 🔽 المدخلات

| المعامل     | النوع                    | الوصف                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optional)   | الموعد النهائي لاستدعاء gRPC (وقت UTC)              |
| `cancellation_event` | `asyncio.Event` (optional) | حدث لإلغاء العملية                    |

**لا توجد معلمات إضافية**؛ إذ تعيد الطريقة العدد الإجمالي فقط.

**خيارات الموعد النهائي:**

```python
from datetime import datetime, timedelta, timezone

# 1. مع تحديد موعد نهائي (موصى به)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. مع حدث للإلغاء
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. من دون موعد نهائي (تُستخدم المهلة الافتراضية عند ضبطها)
result = await account.positions_total()
```

---

## ⬆️ المخرجات — `PositionsTotalData`

| الحقل             | النوع   | نوع Python | الوصف                                            |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | العدد الإجمالي للمراكز المفتوحة حاليًا         |

**القيمة المُعادة:** تُعيد الطريقة كائنًا من النوع `PositionsTotalData`، ويمكن الوصول إلى الحقل `total_positions` كسمة فيه.

**الوصول إلى العدد:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"المراكز المفتوحة: {count}")
```

---

## 🧩 ملاحظات ونصائح

* **إعادة الاتصال التلقائي:** تتضمن جميع طرق `MT5Account` حماية مدمجة من أخطاء gRPC المؤقتة، مع إعادة الاتصال تلقائيًا عبر `execute_with_reconnect`.
* **المهلة الافتراضية:** إذا كانت `deadline` تساوي `None`، فستنتظر الطريقة إلى أجل غير مسمى أو حتى انتهاء مهلة الخادم.
* **حمولة خفيفة:** تعيد هذه الطريقة العدد فقط؛ استخدم `opened_orders()` للحصول على التفاصيل الكاملة للمراكز.
* **يلزم الاتصال أولًا:** يجب استدعاء `connect_by_host_port()` أو `connect_by_server_name()` قبل استخدام هذه الطريقة.
* **عدد آني:** يعكس العدد الحالة الحالية وقت استدعاء الطريقة.
* **سلامة التزامن:** يمكن استدعاء جميع الطرق غير المتزامنة بأمان بالتوازي من عدة مهام `asyncio`.
* **التعامل مع UUID:** ينشئ الخادم تلقائيًا معرّف UUID لمثيل الطرفية عند عدم تحديده. وللتحكم الصريح، مثلًا في سيناريوهات البث، مرّر `id_=uuid4()` إلى المُنشئ.

---

## 🔗 أمثلة الاستخدام

### 1) جلب العدد الإجمالي للمراكز المفتوحة

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # إنشاء مثيل الحساب
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # الاتصال أولًا
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # تحديد الموعد النهائي
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # جلب العدد الإجمالي للمراكز
        data = await account.positions_total(deadline=deadline)

        print(f"إجمالي المراكز المفتوحة: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) التحقق من وجود مراكز مفتوحة

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    التحقق مما إذا كانت هناك مراكز مفتوحة.

    القيمة المعادة:
        True إذا كانت هناك مراكز مفتوحة
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions} مركز مفتوح")
    else:
        print("[OK] لا توجد مراكز مفتوحة")

    return has_positions

# مثال الاستخدام:
if await has_open_positions(account):
    print("لدى الحساب مراكز نشطة")
else:
    print("لا توجد مراكز مفتوحة في الحساب")
```

### 3) التحقق من حدّ المراكز

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    التحقق مما إذا كان عدد المراكز الحالي أقل من الحدّ.

    المعلمات:
        account: مثيل من MT5Account
        max_positions: الحد الأقصى المسموح به للمراكز المفتوحة

    القيمة المعادة:
        True إذا كان بالإمكان فتح مراكز إضافية
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] تم بلوغ حدّ المراكز: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] يمكن فتح {remaining} مراكز إضافية")
    return True

# مثال الاستخدام:
if await check_position_limit(account, max_positions=5):
    # إرسال أمر جديد
    pass
else:
    print("لا يمكن فتح مركز جديد — تم بلوغ الحدّ")
```

### 4) متابعة عدد المراكز

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    متابعة عدد المراكز كل N ثانية.

    المعلمات:
        account: مثيل من MT5Account
        interval: الفاصل الزمني للتحديث بالثواني
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] فُتح مركز جديد: الإجمالي {count}")
                else:
                    print(f"[-] أُغلق مركز: الإجمالي {count}")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] المراكز: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# مثال الاستخدام:
# await monitor_positions(account, interval=5.0)  # تحديث كل 5 ثوانٍ
```

### 5) التحقق قبل التداول

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    Validate account can accept new positions.

    المعلمات:
        account: مثيل من MT5Account
        max_positions: الحد الأقصى المسموح به للمراكز المتزامنة

    القيمة المعادة:
        True إذا كان التداول مسموحًا
    """
    # جلب عدد المراكز
    data = await account.positions_total()
    count = data.total_positions

    # التحقق من حدّ المراكز
    if count >= max_positions:
        print(f"[ERROR] تم تجاوز حدّ المراكز: {count}/{max_positions}")
        return False

    print(f"[OK] المراكز الحالية: {count}/{max_positions}")
    return True

# مثال الاستخدام:
if await validate_can_trade(account, max_positions=10):
    # إرسال الأمر
    pass
else:
    print("تم إيقاف التداول — عدد المراكز كبير جدًا")
```

### 6) انتظار إغلاق المراكز

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    Wait until all positions are closed.

    المعلمات:
        account: مثيل من MT5Account
        timeout_seconds: Maximum time to wait
        check_interval: How often to check

    Raises:
        TimeoutError: If positions don't close within timeout
    """
    import time
    start_time = time.time()

    print("بانتظار إغلاق جميع المراكز...")

    while True:
        # التحقق من انتهاء المهلة
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Timeout: {data.total_positions} position(s) still open after {timeout_seconds}s"
            )

        # جلب عدد المراكز
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] أُغلقت جميع المراكز")
            return

        print(f"[INFO] جارٍ الانتظار... لا يزال هناك {count} من المراكز المفتوحة")
        await asyncio.sleep(check_interval)

# مثال الاستخدام:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) نظام تنبيه عدد المراكز

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    Alert when position count reaches thresholds.

    المعلمات:
        account: مثيل من MT5Account
        warning_threshold: Warn at this count
        critical_threshold: Critical at this count
        interval: Check interval in seconds
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] عدد المراكز {count} — تم بلوغ الحدّ!")
            elif count >= warning_threshold:
                print(f"[WARNING] عدد المراكز {count} — اقترب الحدّ")
            else:
                print(f"[OK] عدد المراكز {count}")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# مثال الاستخدام:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) مقارنة عدد المراكز بالعدد المستهدف

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    مقارنة المراكز الحالية بالعدد المستهدف.

    المعلمات:
        account: مثيل من MT5Account
        target_positions: العدد المستهدف للمراكز

    القيمة المعادة:
        قاموس يحتوي على بيانات المقارنة
    """
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] العدد يطابق الهدف تمامًا: {current} مركزًا")
    elif difference > 0:
        print(f"[INFO] أعلى من الهدف بمقدار {abs(difference)} ({current}/{target_positions})")
    else:
        print(f"[INFO] أقل من الهدف بمقدار {abs(difference)} ({current}/{target_positions})")

    return result

# مثال الاستخدام:
result = await compare_with_target(account, target_positions=5)
print(f"الحالة: {result['status']}")
```

---

## أنماط شائعة

### فحص سريع للمراكز

```python
async def is_flat(account: MT5Account) -> bool:
    """التحقق من عدم وجود مراكز مفتوحة في الحساب"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### الحماية من تجاوز حدّ المراكز

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """التحقق مما إذا كان يمكن فتح مركز آخر"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### فحص المخاطر قبل التداول

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """إجراء فحص شامل للمخاطر قبل التداول"""
    data = await account.positions_total()

    # عدم تجاوز 10 مراكز متزامنة
    if data.total_positions >= 10:
        print("[ERROR] عدد المراكز المفتوحة كبير جدًا")
        return False

    print(f"[OK] اجتاز فحص المخاطر ({data.total_positions} مراكز)")
    return True
```

---

## 📚 راجع أيضًا

* [opened_orders](./opened_orders.md) — جلب التفاصيل الكاملة لجميع الأوامر والمراكز المفتوحة
* [opened_orders_tickets](./opened_orders_tickets.md) — جلب معرّفات التذاكر فقط (بحمولة أقل من opened_orders)
* [positions_history](./positions_history.md) — جلب المراكز المغلقة من السجل التاريخي






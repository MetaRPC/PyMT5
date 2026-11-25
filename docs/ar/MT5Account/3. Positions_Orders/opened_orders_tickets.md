# جلب معرّفات تذاكر الأوامر والمراكز المفتوحة

> **الطلب:** الحصول على معرّفات تذاكر جميع الأوامر والمراكز المفتوحة حاليًا، كبديل خفيف لاسترجاع التفاصيل كاملة.

**معلومات API:**

* **واجهة المستوى المنخفض:** `MT5Account.opened_orders_tickets(...)` (معرّفة في `package/MetaRpcMT5/mt5_account.py`)
* **خدمة gRPC:** `mt5_term_api.AccountHelper`
* **تعريف Proto:** `OpenedOrdersTickets` (معرّف في `mt5-term-api-account-helper.proto`)

### RPC

* **الخدمة:** `mt5_term_api.AccountHelper`
* **الطريقة:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **عميل المستوى المنخفض (المولّد):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 الخلاصة

* **ما هي؟** تسترجع معرّفات تذاكر الأوامر والمراكز المفتوحة فقط، من دون التفاصيل الكاملة.
* **لماذا تستخدمها؟** للتحقق بسرعة وبحمولة صغيرة من الأوامر والمراكز الموجودة. وهي أكثر كفاءة من `opened_orders()` عند الحاجة إلى المعرّفات فقط.
* **متى تستخدمها؟** استخدم هذه الطريقة إذا كنت تحتاج إلى معرّفات التذاكر فقط، واستخدم `opened_orders()` للحصول على التفاصيل الكاملة.

---

## 🎯 الغرض

استخدم الطريقة للحصول على معرّفات التذاكر فقط، مثلًا من أجل:

* التحقق من الأوامر والمراكز المفتوحة حاليًا
* حفظ معرّفات التذاكر لاستخدامها في استعلامات لاحقة
* متابعة الأوامر الجديدة أو المغلقة بكفاءة
* نقل بيانات أقل من استدعاء `opened_orders()` الكامل
* التحقق سريعًا من وجود تذكرة قبل طلب التفاصيل الكاملة

---

## 📚 الشرح

للاطلاع على شرح تفصيلي خطوة بخطوة مع أمثلة، راجع:
**-> [opened_orders_tickets — آلية العمل](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## توقيع الطريقة

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**رسالة الطلب:**

```protobuf
message OpenedOrdersTicketsRequest {
  // لا توجد معلمات مطلوبة
}
```

**رسالة الاستجابة:**

```protobuf
message OpenedOrdersTicketsReply {
  oneof response {
    OpenedOrdersTicketsData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersTicketsData {
  repeated int64 opened_orders_tickets = 1;
  repeated int64 opened_position_tickets = 2;
}
```

---

## 🔽 المدخلات

| المعلمة | النوع | الوصف |
| --- | --- | --- |
| `deadline` | `datetime` (اختياري) | الموعد النهائي لاستدعاء gRPC (وقت UTC) |
| `cancellation_event` | `asyncio.Event` (اختياري) | حدث يُستخدم لإلغاء العملية |

**لا تتطلب الطريقة معلمات إضافية**؛ فهي تعيد معرّفات التذاكر فقط.

**خيارات الموعد النهائي:**

```python
from datetime import datetime, timedelta, timezone

# مع تحديد موعد نهائي
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# من دون تحديد موعد نهائي
data = await account.opened_orders_tickets()
```

---

## ⬆️ المخرجات — `OpenedOrdersTicketsData`

| الحقل | النوع | نوع Python | الوصف |
| --- | --- | --- | --- |
| `opened_orders_tickets` | `repeated int64` | `list[int]` | قائمة بمعرّفات تذاكر الأوامر المعلقة |
| `opened_position_tickets` | `repeated int64` | `list[int]` | قائمة بمعرّفات تذاكر المراكز المفتوحة |

**القيمة المعادة:** تعيد الطريقة كائن `OpenedOrdersTicketsData`، ويمكن الوصول إلى القائمتين من خلال سمات الكائن.

---

## 🧱 التعدادات ذات الصلة (من Proto)

لا تستخدم هذه الطريقة أي تعداد.

---

## 🧩 ملاحظات ونصائح

* **إعادة الاتصال تلقائيًا:** تتضمن جميع طرق `MT5Account` حماية مدمجة من أخطاء gRPC المؤقتة.
* **حمولة خفيفة:** تعيد الطريقة معرّفات التذاكر فقط، لذلك تكون البيانات المنقولة أقل بكثير مما تعيده `opened_orders()`.
* **قائمتان منفصلتان:** تُعاد تذاكر الأوامر وتذاكر المراكز في قائمتين منفصلتين.
* **يلزم الاتصال أولًا:** استدعِ `connect_by_host_port()` أو `connect_by_server_name()` قبل استخدام الطريقة.
* **آمنة مع المهام المتزامنة:** يمكن استدعاؤها بأمان بالتزامن من عدة مهام `asyncio`.
* **التعامل مع UUID:** ينشئ الخادم تلقائيًا معرّف UUID لمثيل الطرفية إذا لم تحدده. للتحكم الصريح، مثلًا في حالات البث، مرّر `id_=uuid4()` إلى المُنشئ.

---

## 🔗 أمثلة الاستخدام

### 1) جلب جميع معرّفات التذاكر

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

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
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
        data = await account.opened_orders_tickets(deadline=deadline)

        print(f"تذاكر الأوامر: {data.opened_orders_tickets}")
        print(f"تذاكر المراكز: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) التحقق من وجود تذكرة

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """التحقق مما إذا كان معرّف التذكرة موجودًا ضمن الأوامر أو المراكز المفتوحة"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] عُثر على التذكرة رقم #{ticket}")
    else:
        print(f"[INFO] لم يُعثر على التذكرة رقم #{ticket}")

    return exists

# مثال الاستخدام:
if await ticket_exists(account, 123456):
    print("لا يزال الأمر أو المركز مفتوحًا")
```

### 3) متابعة التغييرات في التذاكر

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """متابعة التغييرات في معرّفات التذاكر"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()
            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] تذكرة جديدة: #{ticket}")
                for ticket in closed:
                    print(f"[-] أُغلقت التذكرة: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# مثال الاستخدام:
# مثال تشغيل متابعة التذاكر: await monitor_tickets(account, interval=5.0)
```

### 4) جمع جميع التذاكر في قائمة واحدة

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """جمع تذاكر جميع الأوامر والمراكز في قائمة واحدة"""
    data = await account.opened_orders_tickets()
    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] إجمالي عدد التذاكر: {len(all_tickets)}")
    return all_tickets

# مثال الاستخدام:
tickets = await get_all_tickets(account)
print(f"جميع التذاكر: {tickets}")
```

### 5) مقارنة التذاكر بلقطة سابقة

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """مقارنة التذاكر الحالية بلقطة سابقة"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] أوامر جديدة: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] أوامر مغلقة: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] مراكز جديدة: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] مراكز مغلقة: {result['closed_positions']}")

    return result

# مثال الاستخدام:
# لقطة الأوامر السابقة: prev_orders = [12345, 12346]
# لقطة المراكز السابقة: prev_positions = [12347]
# مقارنة التذاكر: changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## أنماط شائعة

### التحقق السريع من العدد

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """الحصول على عدد الأوامر والمراكز"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### عمليات المجموعات على التذاكر

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """الحصول على معرّفات التذاكر كمجموعات لتسهيل المقارنة"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 راجع أيضًا

* [opened_orders](./opened_orders.md) — جلب التفاصيل الكاملة للأوامر والمراكز
* [positions_total](./positions_total.md) — جلب العدد فقط (بحمولة أقل)
* [positions_history](./positions_history.md) — جلب المراكز المغلقة من السجل



# إغلاق مركز أو أمر

> **الطلب:** إغلاق مركز سوق أو حذف أمر معلّق.

**معلومات API:**

* **واجهة Python:** `MT5Account.order_close(...)` (المعرّف في `package/MetaRpcMT5/mt5_account.py`)
* **خدمة gRPC:** `mt5_term_api.TradingHelper`
* **تعريف Proto:** `OrderClose` (المعرّف في `mt5-term-api-trading-helper.proto`)
* **التعدادات في هذه الطريقة:** تعداد واحد يضم 3 ثوابت (مخرج واحد)

### استدعاء RPC

* **الخدمة:** `mt5_term_api.TradingHelper`
* **الطريقة:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **عميل المستوى المنخفض (المولّد):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 الخلاصة

* **ما هي؟** تغلق مراكز السوق أو تحذف الأوامر المعلّقة.
* **لماذا تحتاج إليها؟** للخروج من المراكز أو إلغاء الأوامر المعلّقة.
* **الإغلاق الجزئي.** حدّد حجمًا أقل من حجم المركز للإغلاق الجزئي، أو استخدم 0 لإغلاقه بالكامل.

---

## 🎯 الغرض

استخدمها من أجل:

* إغلاق مراكز السوق كليًا أو جزئيًا
* حذف الأوامر المعلّقة
* الخروج سريعًا من المراكز الخاسرة
* جني الأرباح من المراكز الرابحة
* إلغاء الأوامر المعلّقة التي لم تُنفذ


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2


class MT5Account:
    # ...

    async def order_close(
        self,
        request: trading_pb2.OrderCloseRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        تغلق أمر سوق أو أمرًا معلّقًا بطريقة غير متزامنة.

        تُرجع:
            OrderCloseData: نتيجة الإغلاق ورموز الإرجاع.
        """
```

**رسالة الطلب:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // رقم تذكرة الأمر أو المركز المراد إغلاقه
  double volume = 2;      // الحجم المراد إغلاقه (0 = إغلاق الكل)
  int32 slippage = 5;     // أقصى انزلاق سعري بالنقاط
}
```

---

## 🔽 المدخلات

| المعامل             | النوع                          | الوصف                                           |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | طلب الإغلاق (راجع الحقول أعلاه)               |
| `deadline`           | `Optional[datetime]`           | المهلة الزمنية للعملية (اختياري)               |
| `cancellation_event` | `Optional[asyncio.Event]`      | حدث لإلغاء الطلب (اختياري)                     |

---

## ⬆️ المخرجات

تعيد كائنًا من النوع `OrderCloseData`.

**حقول `OrderCloseData`:**

| الحقل                         | النوع     | الوصف                                 |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | رمز الإرجاع (10009 يعني النجاح)      |
| `returned_string_code`        | `string`  | رمز الإرجاع النصي                    |
| `returned_code_description`   | `string`  | وصف رمز الإرجاع                      |
| `close_mode`                  | `int32`   | وضع الإغلاق المستخدم                 |

---

## 🧱 التعدادات المرتبطة (من proto)

### `MRPC_ORDER_CLOSE_MODE`

يُستخدم في `OrderCloseData` لتحديد وضع الإغلاق.

| اسم الثابت                          | القيمة | الوصف                                  |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | إغلاق المركز بالكامل                  |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | إغلاق جزء من المركز                   |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | إزالة الأمر المعلّق                    |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# الوصول إلى قيم التعداد
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 الشرح

للاطلاع على شرح تفصيلي سطرًا بسطر مع أمثلة، راجع:
**[OrderClose - آلية العمل](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 ملاحظات ونصائح

* **إعادة الاتصال تلقائيًا:** تتضمن جميع طرق `MT5Account` حماية من أخطاء gRPC المؤقتة وإعادة اتصال تلقائية عبر `execute_with_reconnect`.
* **رمز الإرجاع:** تحقّق دائمًا من أن `returned_code == 10009` للتأكد من النجاح.
* **إغلاق الكل:** عيّن `volume = 0` لإغلاق المركز بالكامل.
* **الإغلاق الجزئي:** عيّن `volume` إلى المقدار المطلوب إغلاقه جزئيًا.
* **الانزلاق السعري:** اضبط قيمة مناسبة لمراكز السوق للسماح بحركة السعر.
* **الأوامر المعلّقة:** يُتجاهل الانزلاق السعري عند حذف الأوامر المعلّقة.
* **رقم التذكرة:** لإغلاق **مركز** استخدم تذكرة المركز (`opened_orders().position_infos`)، ولحذف **أمر معلّق** استخدم تذكرة الأمر (`opened_orders().opened_orders`). لا تستخدم رقم `deal` الناتج عن `order_send`.
  
---

## 🔗 أمثلة الاستخدام

### 1) إغلاق المركز بالكامل

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_position():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # إغلاق المركز ذي التذكرة 123456
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = close all
            slippage=20  # أقصى انزلاق سعري 20 نقطة
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[نجاح] تم إغلاق المركز!")
            print(f"  الوضع: {result.close_mode}")
        else:
            print(f"[فشل] الرمز: {result.returned_code}")
            print(f"  الوصف: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) إغلاق جميع المراكز المفتوحة

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_all_positions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # الحصول على جميع المراكز المفتوحة
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # إغلاق كل مركز
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # إغلاق الكل
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[أُغلق] المركز رقم {position.ticket}")
            else:
                failed_count += 1
                print(f"[فشل] المركز رقم {position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[الملخص] تم الإغلاق: {closed_count}، فشل: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) إغلاق جزء من المركز

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def partial_close():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # إغلاق نصف مركز بحجم 0.10 lots
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # Close 0.05 lots
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[نجاح] تم تنفيذ الإغلاق الجزئي!")
            print(f"  الحجم المغلق: 0.05 lots")
            print(f"  المتبقي: 0.05 lots")
        else:
            print(f"[فشل] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) حذف أمر معلّق

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def delete_pending_order():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # حذف الأمر المعلّق
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # لا يُستخدم الانزلاق السعري مع الأوامر المعلّقة
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[نجاح] تم حذف الأمر المعلّق!")
        else:
            print(f"[فشل] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) إغلاق المراكز حسب الرمز

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_by_symbol(symbol: str):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # الحصول على جميع المراكز المفتوحة
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # إغلاق المراكز الخاصة برمز محدد
        for position in positions_data.position_infos:
            if position.symbol == symbol:
                close_req = trading_pb2.OrderCloseRequest(
                    ticket=position.ticket,
                    volume=0,
                    slippage=20
                )

                result = await account.order_close(close_req)

                if result.returned_code == 10009:
                    closed.append(position.ticket)
                    print(f"[أُغلق] مركز {symbol} رقم {position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[فشل] رقم المركز {position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] تم الإغلاق: {len(closed)}، فشل: {len(failed)}")

    finally:
        await account.channel.close()

# إغلاق جميع مراكز EURUSD
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) الإغلاق مع إعادة المحاولة ومعالجة الأخطاء

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_with_retry(ticket: int, max_retries=3):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        for attempt in range(1, max_retries + 1):
            print(f"[المحاولة {attempt}/{max_retries}]")
            # قبل إعادة إرسال طلب الإغلاق، تأكد من أن المركز لا يزال مفتوحًا
            # (للتحقق من أن المركز لم يُغلق مسبقًا وأن التذكرة ما زالت صالحة).
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[معلومات] المركز رقم {ticket} لم يعد مفتوحًا؛ لا يوجد ما يجب إغلاقه.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # السماح بانزلاق سعري أكبر عند إعادة المحاولة
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[نجاح] أُغلق المركز في المحاولة {attempt}!")
                    return True
                else:
                    print(f"[فشل] الرمز: {result.returned_code}")
                    print(f"  الوصف: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  ستتم إعادة المحاولة بعد ثانية واحدة...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[خطأ] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[توقف] تعذر إغلاق المركز بعد {max_retries} محاولات")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 انظر أيضًا

* [OrderSend](./order_send.md) - فتح المراكز
* [OrderModify](./order_modify.md) - تعديل المراكز أو الأوامر
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - الحصول على المراكز المفتوحة

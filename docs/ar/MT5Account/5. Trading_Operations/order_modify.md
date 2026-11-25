# تعديل أمر أو مركز

> **الطلب:** تعديل وقف الخسارة أو جني الربح أو السعر أو وقت انتهاء صلاحية أمر أو مركز.

**معلومات API:**

* **واجهة Python:** `MT5Account.order_modify(...)` (المعرّف في `package/MetaRpcMT5/mt5_account.py`)
* **خدمة gRPC:** `mt5_term_api.TradingHelper`
* **تعريف Proto:** `OrderModify` (المعرّف في `mt5-term-api-trading-helper.proto`)
* **التعدادات في هذه الطريقة:** تعداد واحد يضم 4 ثوابت (مدخل واحد)

### استدعاء RPC

* **الخدمة:** `mt5_term_api.TradingHelper`
* **الطريقة:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **عميل المستوى المنخفض (المولّد):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 الخلاصة

* **ما هي؟** تعدّل وقف الخسارة أو جني الربح أو السعر أو وقت انتهاء صلاحية الأوامر أو المراكز القائمة.
* **لماذا تحتاج إليها؟** لتعديل مستويات إدارة المخاطر أو معلمات الأوامر المعلّقة.
* **استخدم الصفر.** عيّن القيمة 0 لإزالة وقف الخسارة أو جني الربح.

---

## 🎯 الغرض

استخدمها من أجل:

* إضافة مستوى وقف الخسارة أو تعديله
* إضافة مستوى جني الربح أو تعديله
* تغيير أسعار الأوامر المعلّقة
* تحديث أوقات انتهاء صلاحية الأوامر
* ضبط أوامر وقف الخسارة المتحرك
* إزالة وقف الخسارة أو جني الربح (بتعيين القيمة 0)


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_modify(
        self,
        request: trading_pb2.OrderModifyRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        تعدّل أمرًا أو مركزًا قائمًا بطريقة غير متزامنة.

        تُرجع:
            OrderModifyData: استجابة تتضمن معلومات الأمر أو الصفقة المحدّثة.
        """
```

**رسالة الطلب:**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // رقم تذكرة الأمر أو المركز المراد تعديله
  double stop_loss = 2;                          // سعر وقف الخسارة الجديد (0 = إزالة)
  double take_profit = 3;                        // سعر جني الربح الجديد (0 = إزالة)
  double price = 4;                              // السعر الجديد (للأوامر المعلّقة)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // نوع انتهاء الصلاحية الجديد
  google.protobuf.Timestamp expiration_time = 6;       // وقت انتهاء الصلاحية الجديد
  double stop_limit = 8;                         // سعر أمر الإيقاف المحدد الجديد
}
```

---

## 🔽 المدخلات

| المعامل              | النوع                          | الوصف                                           |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | طلب التعديل (راجع الحقول أعلاه)                |
| `deadline`           | `Optional[datetime]`           | المهلة الزمنية للعملية (اختياري)                 |
| `cancellation_event` | `Optional[asyncio.Event]`      | حدث لإلغاء الطلب (اختياري)                      |

---

## ⬆️ المخرجات

تعيد كائنًا من النوع `OrderModifyData`.

**حقول `OrderModifyData`:**

| الحقل                         | النوع     | الوصف                                 |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | رمز الإرجاع (10009 يعني النجاح)        |
| `returned_string_code`        | `string`  | رمز الإرجاع النصي                   |
| `returned_code_description`   | `string`  | وصف رمز الإرجاع           |
| `deal`                        | `uint64`  | رقم تذكرة الصفقة (إذا تم التنفيذ)            |
| `order`                       | `uint64`  | رقم تذكرة الأمر                         |
| `volume`                      | `double`  | الحجم                                 |
| `price`                       | `double`  | سعر التنفيذ                      |
| `bid`                         | `double`  | سعر العرض الحالي                    |
| `ask`                         | `double`  | سعر الطلب الحالي                    |
| `comment`                     | `string`  | تعليق الوسيط                       |
| `request_id`                  | `uint64`  | معرّف الطلب                           |
| `ret_code_external`           | `uint32`  | رمز الإرجاع الخارجي                 |

---

## 🧱 التعدادات المرتبطة (من proto)

### `TMT5_ENUM_ORDER_TYPE_TIME`

يُستخدم في `OrderModifyRequest` لتحديد نوع انتهاء الصلاحية.

| اسم الثابت                       | القيمة | الوصف                                  |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | صالح حتى الإلغاء                  |
| `TMT5_ORDER_TIME_DAY`           | 1     | صالح حتى نهاية يوم التداول الحالي        |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | صالح حتى التاريخ المحدد             |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | صالح حتى اليوم المحدد              |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# الوصول إلى قيم التعداد
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---


## 📚 الشرح

للاطلاع على شرح تفصيلي سطرًا بسطر مع أمثلة، راجع:
**[OrderModify - آلية العمل](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 ملاحظات ونصائح

* **إعادة الاتصال تلقائيًا:** تتضمن جميع طرق `MT5Account` حماية من أخطاء gRPC المؤقتة وإعادة اتصال تلقائية عبر `execute_with_reconnect`.
* **استخدم الصفر للإزالة:** عيّن `stop_loss=0` أو `take_profit=0` لإزالة المستوى.
* **الإبقاء على أحد المستويين:** بما أن القيمة 0 تزيل المستوى، أرسل القيمة الحالية للمستوى الذي تريد الإبقاء عليه عند تعديل المستوى الآخر (اقرأها من `opened_orders().position_infos`).
* **التذاكر:** استخدم تذكرة المركز للمركز، وتذكرة الأمر للأمر المعلّق. لا يُعد `deal` الناتج عن `order_send` بحد ذاته تذكرة مركز.
* **الأوامر المعلّقة:** يمكن تعديل سعر الأمر المعلّق ووقت انتهاء صلاحيته.
* **مراكز السوق:** يمكن تعديل وقف الخسارة وجني الربح فقط.
* **الحد الأدنى للمسافة:** يفرض الوسيط حدًا أدنى للمسافة بين السعر الحالي ومستويات وقف الخسارة وجني الربح.
* **مستوى التجميد:** لا يمكن تعديل الأوامر القريبة جدًا من سعر السوق (وفق إعدادات الوسيط).

---

## 🔗 أمثلة الاستخدام

### 1) إضافة وقف خسارة إلى مركز

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def add_stop_loss():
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
        # الحصول على السعر الحالي
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # تعيين وقف الخسارة أسفل السعر الحالي بمقدار 50 نقطة
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # تعديل المركز لإضافة وقف الخسارة
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # القيمة 0 تزيل جني الربح؛ للإبقاء عليه مرّر قيمته الحالية
            price=0         # Not used for market positions
        )

        result = await account.order_modify(request)
        print(f"[نجاح] تمت إضافة وقف الخسارة عند {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) تعديل وقف الخسارة وجني الربح

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_sl_tp():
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
        # الحصول على السعر الحالي
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # وقف الخسارة عند 30 نقطة
        new_tp = current_bid + (60 * pip_size)  # جني الربح عند 60 نقطة (نسبة العائد إلى المخاطرة 2:1)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[نجاح] تم تعديل وقف الخسارة وجني الربح!")
        print(f"  وقف الخسارة الجديد: {new_sl:.5f}")
        print(f"  جني الربح الجديد: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) إزالة وقف الخسارة

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def remove_stop_loss():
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
        # تعيين وقف الخسارة إلى 0 لإزالته
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # إزالة وقف الخسارة
            take_profit=0,   # القيمة 0 تزيل جني الربح؛ للإبقاء عليه مرّر قيمته الحالية
            price=0
        )

        result = await account.order_modify(request)
        print(f"[نجاح] تمت إزالة وقف الخسارة!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) تعديل سعر أمر معلّق

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_pending_order_price():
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
        # الحصول على السعر الحالي
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # سعر BUY LIMIT الجديد (أقل من السعر الحالي بـ 15 نقطة)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # تذكرة الأمر المعلّق
            stop_loss=0,
            take_profit=0,
            price=new_price  # سعر الدخول الجديد
        )

        result = await account.order_modify(request)
        print(f"[نجاح] تم تحديث سعر الأمر المعلّق إلى {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) تطبيق وقف الخسارة المتحرك

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def trailing_stop(ticket: int, trail_distance_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    pip_size = 0.0001
    last_sl = None

    try:
        while True:
            # الحصول على السعر الحالي
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # حساب وقف الخسارة الجديد
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # التحديث فقط إذا كان وقف الخسارة الجديد أعلى (لصفقة BUY)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[متحرك] تم تحديث وقف الخسارة إلى {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # التحقق كل ثانية

    except KeyboardInterrupt:
        print("\nتم إيقاف وقف الخسارة المتحرك")

    finally:
        await account.channel.close()

# تشغيل وقف خسارة متحرك على بُعد 30 نقطة من السعر
asyncio.run(trailing_stop(123456, 30))
```

### 6) وقف الخسارة عند نقطة التعادل

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def move_to_breakeven(ticket: int, breakeven_trigger_pips: int):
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
        # الحصول على تفاصيل المركز
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[خطأ] لم يتم العثور على المركز رقم {ticket}")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 تعني BUY و1 تعني SELL

        # يعتمد الربح بالنقاط على اتجاه المركز
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # نقل وقف الخسارة إلى نقطة التعادل
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # تعيين وقف الخسارة عند سعر الدخول
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[نقطة التعادل] تم نقل وقف الخسارة إلى سعر الدخول {entry_price:.5f}")
            print(f"  الربح الحالي: {profit_pips:.1f} نقطة")
        else:
            print(f"[انتظار] الربح {profit_pips:.1f} نقطة أقل من حد التفعيل {breakeven_trigger_pips} نقطة")

    finally:
        await account.channel.close()

# النقل إلى نقطة التعادل عند وصول الربح إلى 20 نقطة
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 انظر أيضًا

* [OrderSend](./order_send.md) - فتح المراكز
* [OrderClose](./order_close.md) - إغلاق المراكز
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - الحصول على تفاصيل المركز

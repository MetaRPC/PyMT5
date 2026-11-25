# MT5Account — عمليات التداول — نظرة عامة

> تنفيذ الصفقات وتعديلها وإدارتها: إرسال الأوامر وإغلاق المراكز والتحقق من الطلبات وحساب الهامش.

## 📁 محتويات هذا القسم

### تنفيذ الأوامر

* **[order_send](./order_send.md)** — إرسال أوامر السوق أو الأوامر المعلقة.
* **[order_close](./order_close.md)** — إغلاق المراكز أو حذف الأوامر المعلقة.
* **[order_modify](./order_modify.md)** — تعديل وقف الخسارة أو جني الربح أو السعر أو تاريخ الانتهاء.

### التحقق من الأوامر والحسابات

* **[order_check](./order_check.md)** — التحقق من الأوامر قبل تنفيذها.
* **[order_calc_margin](./order_calc_margin.md)** — حساب الهامش المطلوب.
* **[order_calc_profit](./order_calc_profit.md)** — حساب الربح أو الخسارة المحتملة.

---

## 📚 شروحات خطوة بخطوة

**ملاحظة:** جميع عمليات التداول طرق غير متزامنة. راجع صفحة كل طريقة للاطلاع على أمثلة مفصلة.

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** — أمثلة تنفيذ الأوامر
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** — أنماط إغلاق المراكز
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** — أمثلة تعديل وقف الخسارة وجني الربح
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** — أنماط التحقق من الأوامر
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** — أمثلة حساب الهامش
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** — أمثلة حساب الربح والخسارة

---

## 🧭 شرح مبسّط

* **order_send** -> **فتح المراكز** أو وضع أوامر معلّقة (BUY, SELL, LIMIT, STOP).
* **order_close** -> **إغلاق المراكز** بالكامل أو جزئيًا، أو حذف الأوامر المعلّقة.
* **order_modify** -> **تغيير وقف الخسارة أو جني الربح** أو تعديل معلمات الأمر المعلّق.
* **order_check** -> **التحقق من الأوامر** قبل إرسالها (التحقق من الهامش والمعلمات).
* **order_calc_margin** -> **حساب الهامش** المطلوب للصفقات المخطط لها.
* **order_calc_profit** -> **حساب الربح والخسارة** للصفقات المخطط لها (تحليل المخاطر والعائد).

> قاعدة عامة: **للفتح** استخدم `order_send`؛ **للإغلاق** استخدم `order_close`؛ **للتعديل** استخدم `order_modify`؛ **للتحقق** استخدم `order_check`؛ **لتقدير الهامش** استخدم `order_calc_margin`؛ **لتقدير الربح** استخدم `order_calc_profit`.

---

## اختيار سريع

| ما تحتاج إليه | الطريقة | ما تعيده | أهم المدخلات |
| --- | --- | --- | --- |
| فتح مركز سوقي (شراء/بيع)                  | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| وضع أمر معلق (LIMIT/STOP)                 | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| إغلاق المركز بالكامل                        | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| إغلاق جزء من المركز                         | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| حذف أمر معلق                             | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| إضافة أو تعديل وقف الخسارة أو جني الربح              | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| تغيير سعر الأمر المعلق                       | `order_modify`      | OrderModifyData            | ticket, price                       |
| التحقق من الأمر قبل إرساله                    | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (ضمن OrderCheckRequest)                    |
| حساب هامش الصفقة المخطط لها               | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price           |
| حساب ربح أو خسارة الصفقة المخطط لها          | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> ملاحظة: تستقبل كل طريقة كائن `request`؛ والقيم في العمود الأخير هي **حقول داخل هذا الطلب** وليست معاملات مستقلة للطريقة.

---

## ℹ️ مراجع متقاطعة وملاحظات مهمة

* **رموز الإرجاع:** تحقق دائمًا من أن `returned_code == 10009` للدلالة على نجاح الإرسال أو الإغلاق، ومن أن القيمة `== 0` في طرق التحقق.
* **الطرق غير المتزامنة:** جميع عمليات التداول غير متزامنة؛ استخدم `await`.
* **إعادة الاتصال التلقائي:** تتضمن الطرق إعادة اتصال مدمجة عبر `execute_with_reconnect`.
* **الحجم = 0:** في `order_close` تعني `volume=0` إغلاق المركز بالكامل.
* **التذاكر:** تعيد `order_send` الحقل `deal` (معرّف الصفقة) والحقل `order` (تذكرة الأمر)؛ **ولا يمثل أي منهما تلقائيًا تذكرة مركز**. لتعديل مركز أو إغلاقه، احصل على `ticket` من `opened_orders().position_infos`.
* **الانزلاق السعري:** اضبط قيمة مناسبة للأوامر السوقية (مثل 20 نقطة).
* **وقف الخسارة/جني الربح = 0:** استخدم القيمة 0 في `order_modify` لإزالة وقف الخسارة أو جني الربح.
* **تحقق قبل الإرسال:** استخدم `order_check` دائمًا قبل `order_send` عند إرسال أوامر كبيرة.
* **حساب الهامش:** يتضمن `order_check` معلومات الهامش، بينما تحسب `order_calc_margin` الهامش فقط.
* **حساب الربح:** تحسب `order_calc_profit` الربح أو الخسارة المحتملة لتحليل المخاطر والعائد.
* **مستوى التجميد:** لا يمكن تعديل الأوامر القريبة جدًا من سعر السوق؛ ويحدد الوسيط هذا المستوى.
* **الحد الأدنى للمسافة:** يفرض الوسيط مسافة دنيا بين السعر الحالي ومستوى وقف الخسارة أو جني الربح.

---

## 🟢 أمثلة مختصرة

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# إرسال أمر شراء سوقي
async def market_buy():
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
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,  # 0 تعني BUY
            volume=0.01,
            price=0,
            slippage=20,
            comment="شراء بسعر السوق"
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[نجاح] الصفقة: #{result.deal}، السعر: {result.price}")
        else:
            print(f"[فشل] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# إغلاق المركز
async def close_position(ticket):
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
        request = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,  # إغلاق المركز بالكامل
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[نجاح] أُغلق المركز")
        else:
            print(f"[فشل] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# تعديل وقف الخسارة
async def modify_sl(ticket, new_sl):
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
        request = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=new_sl,
            take_profit=0,  # تزيل القيمة 0 جني الربح؛ وللإبقاء عليه مرّر قيمته الحالية
            price=0
        )

        result = await account.order_modify(request)
        print(f"[نجاح] تم تعديل وقف الخسارة إلى {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# التحقق من الأمر قبل إرساله
async def check_and_send():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # إنشاء طلب التداول
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # التحقق أولًا
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[صالح] الهامش: ${check_result.mql_trade_check_result.margin:.2f}")

            # إرسال الأمر
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=0,
                volume=0.10,
                price=0,
                slippage=20
            )

            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[نجاح] الصفقة: #{send_result.deal}")
        else:
            print(f"[غير صالح] {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

```python
# حساب الهامش
async def calc_margin():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,  # ORDER_TYPE_BUY
            volume=0.10,
            open_price=1.10000
        )

        result = await account.order_calc_margin(request)

        if result.returned_code == 0:
            print(f"الهامش المطلوب: ${result.margin:,.2f}")
        else:
            print(f"[فشل] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# سير عمل التداول الكامل
async def trading_workflow():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # 1. حساب الهامش
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] الهامش: ${margin_result.margin:.2f}")

        # 2. التحقق من الأمر
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,
            symbol="EURUSD",
            volume=0.10,
            order_type=0,
            type_filling=2,
            type_time=0
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)
        check_result = await account.order_check(check_req)
        if check_result.mql_trade_check_result.returned_code != 0:
            print(f"[2] فشل التحقق: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] الأمر صالح، الهامش الحر بعد التنفيذ: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. إرسال الأمر
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] فشل الإرسال: {send_result.returned_code_description}")
            return

        print(f"[3] أُرسل الأمر! الصفقة: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. تعديل الأمر لإضافة وقف الخسارة وجني الربح
        await asyncio.sleep(1)  # انتظار قليلًا


        tick = await account.symbol_info_tick("EURUSD")

        pip_size = 0.0001
        sl = tick.bid - (50 * pip_size)
        tp = tick.bid + (100 * pip_size)

        modify_req = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=sl,
            take_profit=tp,
            price=0
        )

        await account.order_modify(modify_req)
        print(f"[4] تمت إضافة وقف الخسارة وجني الربح: SL={sl:.5f}, TP={tp:.5f}")

        # 5. لاحقًا... إغلاق المركز
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] أُغلق المركز")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# عمليات دفعية
async def batch_operations():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # فتح عدة مراكز

        for symbol in symbols:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=0,
                volume=0.01,
                price=0,
                slippage=20,
                comment=f"مركز {symbol}"
            )

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[فُتح] {symbol}: #{result.deal}")

        # انتظار...
        await asyncio.sleep(10)

        # إغلاق جميع المراكز
        opened = await account.opened_orders()
        for position in opened.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[أُغلق] {position.symbol}: #{position.ticket}")

    finally:
        await account.channel.close()

asyncio.run(batch_operations())
```

---

## 📚 راجع أيضًا

* **المراكز:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) — جلب المراكز الحالية
* **السجل:** [order_history](../3.%20Positions_Orders/order_history.md) — جلب سجل الأوامر
* **الحساب:** [account_summary](../1.%20Account_Information/account_summary.md) — جلب حالة الحساب
* **الأسعار:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) — جلب الأسعار الحالية




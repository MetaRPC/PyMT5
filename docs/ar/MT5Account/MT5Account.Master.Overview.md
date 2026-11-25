# MT5Account - النظرة العامة الرئيسية

> صفحة واحدة للتعرّف **بسرعة** إلى محتويات التوثيق، واختيار واجهة API المناسبة، والانتقال إلى كل **نظرة عامة** و**مواصفة طريقة**.

---

## 🚦 ابدأ من هنا - نظرات عامة للأقسام

* **[1. معلومات الحساب - Overview](./1.%20Account_Information/Account_Information.Overview.md)**
  رصيد الحساب وحقوق الملكية والهامش والرافعة المالية؛ لقطة كاملة أو خصائص منفردة.

* **[2. معلومات الرموز - Overview](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  الأسعار وخصائص الرموز وقواعد التداول وإدارة Market Watch.

* **[3. المراكز والأوامر - Overview](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  المراكز المفتوحة والأوامر المعلقة والصفقات السابقة وسجل الأوامر.

* **[4. عمق السوق (DOM) - Overview](./4.%20Market_Depth/Market_Depth.Overview.md)**
  أسعار المستوى الثاني وبيانات دفتر الأوامر والاشتراك في عمق السوق.

* **[5. عمليات التداول - Overview](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  تنفيذ الأوامر وإدارة المراكز وحساب الهامش والتحقق من التداول.

* **[6. طرق البث - Overview](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  تدفقات لحظية للأسعار والصفقات وتحديثات الأرباح وسجل المعاملات.

---

## 🧭 كيفية اختيار واجهة API

| إذا كنت تحتاج إلى... | انتقل إلى... | طرق نموذجية |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| لقطة الحساب | معلومات الحساب | `account_summary()`, `account_info_double()`, `account_info_integer()` |
| الأسعار وخصائص الرموز | معلومات الرموز | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()` |
| المراكز والأوامر الحالية | المراكز والأوامر | `positions_total()`, `opened_orders()`, `opened_orders_tickets()` |
| التداولات التاريخية | المراكز والأوامر | `order_history()`, `positions_history()` |
| قيم tick لحساب الربح والخسارة | المراكز والأوامر | `tick_value_with_size()` |
| المستوى الثاني / دفتر الأوامر | عمق السوق (DOM) | `market_book_add()`, `market_book_get()`, `market_book_release()` |
| عمليات التداول | عمليات التداول | `order_send()`, `order_modify()`, `order_close()` |
| الحسابات السابقة للتداول | عمليات التداول | `order_calc_margin()`, `order_check()` |
| التحديثات اللحظية | طرق البث | `on_symbol_tick()`, `on_trade()`, `on_position_profit()` |

---

## 🔌 نمط الاستخدام (Python async/await)

تتبع جميع الطرق نمطًا غير متزامن، وتستخدم gRPC داخليًا:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # إنشاء كائن MT5Account باستخدام create() - موصى به
    account = MT5Account.create(
        user=591129415,
        password="YOUR_PASSWORD",
        grpc_server="mt5.mrpc.pro:443"
    )

    # الاتصال بطرفية MT5
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # استدعاء طريقة غير متزامنة باستخدام account_summary() (موصى به)
        summary = await account.account_summary()
        print(f"الرصيد: ${summary.account_balance:.2f}")
        print(f"حقوق الملكية: ${summary.account_equity:.2f}")

    finally:
        # إغلاق الاتصال دائمًا
        await account.channel.close()

asyncio.run(main())
```

---

تتبع جميع الطرق البنية العامة نفسها:

* **Async/Await:** طرق الطلب والاستجابة غير متزامنة (`async`)؛ استدعها باستخدام `await`. أما طرق البث فتعيد مولدات غير متزامنة، وتُستهلك باستخدام `async for` (وليس `await`).
* **إعادة الاتصال التلقائية:** تستخدم استدعاءات RPC العادية الغلاف `execute_with_reconnect`؛ وتستخدم طرق البث `execute_stream_with_reconnect`.
* **رسائل protobuf:** تستخدم الطلبات والاستجابات بنى protobuf داخليًا.
* **رموز الإرجاع:** تعيد عمليات التداول رموز الحالة (10009 = نجاح).
* **طرق البث:** استخدم `async for` لاستهلاك تدفقات البيانات في الوقت الفعلي.

**الطوابع الزمنية:** قد تكون طوابع Unix الزمنية (بالثواني منذ الحقبة) أو كائنات `datetime`.

**طرق البث:** تعيد مولدات غير متزامنة؛ استخدم حلقة `async for` لتلقي التحديثات.

---

# 📚 الفهرس الكامل - مواصفات جميع الطرق

---

## 📄 1. معلومات الحساب

* **Overview:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### لقطة كاملة

* [account_summary.md](./1.%20Account_Information/account_summary.md) - كل معلومات الحساب دفعة واحدة (الرصيد وحقوق الملكية والهامش وغيرها)

### خصائص منفردة

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - قيمة double واحدة (الرصيد وحقوق الملكية والهامش والربح وغيرها)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - قيمة integer واحدة (رقم الدخول والرافعة والأوامر المحددة وغيرها)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - قيمة نصية واحدة (الاسم والخادم والعملة والشركة)

---

## 📊 2. معلومات الرموز

* **Overview:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### إدارة الرموز

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - عدد الرموز المتاحة
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - التحقق من وجود الرمز على المنصة
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - الحصول على اسم الرمز حسب موضع الفهرس
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - إضافة رمز إلى Market Watch أو إزالته
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - التحقق من مزامنة بيانات الرمز

### خصائص الرموز

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - خاصية double واحدة (BID وASK وPOINT وغيرها)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - خاصية integer واحدة (DIGITS وSPREAD وغيرها)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - خاصية نصية واحدة (DESCRIPTION وCURRENCY_BASE وغيرها)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - بيانات tick الحالية (BID وASK والحجم والوقت)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - جميع معلمات الرمز دفعة واحدة (موصى به)

### شروط التداول

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - معدلات الهامش للرمز ونوع الأمر
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - أوقات جلسات الأسعار حسب يوم الأسبوع
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - أوقات جلسات التداول حسب يوم الأسبوع

---

## 📦 3. المراكز والأوامر

* **Overview:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### المراكز والأوامر الحالية

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - عدد المراكز المفتوحة (طلب خفيف)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - التفاصيل الكاملة لجميع الأوامر والمراكز المفتوحة
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - معرّفات التذاكر فقط (بيانات أقل)

### البيانات التاريخية

* [order_history.md](./3.%20Positions_Orders/order_history.md) - الأوامر والصفقات السابقة ضمن نطاق زمني
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - المراكز المغلقة السابقة

### الحسابات

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - قيم tick وأحجام العقود لحساب الربح والخسارة

---

## 📈 4. عمق السوق (DOM)

* **Overview:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### أسعار المستوى الثاني

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - الاشتراك في عمق السوق للرمز
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - الحصول على بيانات دفتر الأوامر الحالية
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - إلغاء الاشتراك في عمق السوق

---

## 🛠 5. عمليات التداول

* **Overview:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### تنفيذ الأوامر وإدارتها

* [order_send.md](./5.%20Trading_Operations/order_send.md) - إرسال أوامر سوق أو أوامر معلقة
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - تعديل وقف الخسارة/جني الربح أو معلمات الأمر
* [order_close.md](./5.%20Trading_Operations/order_close.md) - إغلاق المراكز كليًا أو جزئيًا

### الحسابات السابقة للتداول

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - حساب الهامش المطلوب للتداول
* [order_check.md](./5.%20Trading_Operations/order_check.md) - التحقق من طلب التداول قبل تنفيذه

---

## 📡 6. طرق البث

* **Overview:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### تحديثات الأسعار في الوقت الفعلي

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - تدفق tick لحظي للرموز

### أحداث التداول

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - تغييرات المراكز والأوامر (فتح أو إغلاق أو تعديل)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - سجل تفصيلي للمعاملات (مسار تدقيق كامل)

### مراقبة المراكز

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - تحديثات دورية للربح والخسارة
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - قوائم دورية للتذاكر (خفيفة)

---

## 🎯 تنقل سريع حسب حالة الاستخدام

| أريد أن... | استخدم هذه الطريقة |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **معلومات الحساب**               |                                                                              |
| الحصول على لقطة كاملة للحساب         | [account_summary](./1.%20Account_Information/account_summary.md)             |
| الحصول على رصيد الحساب                   | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| الحصول على حقوق ملكية الحساب                    | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| الحصول على رافعة الحساب                  | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| الحصول على عملة الحساب                  | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **المراكز والأوامر**                |                                                                              |
| الحصول على عدد المراكز المفتوحة           | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| الحصول على جميع الأوامر/المراكز المفتوحة         | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                    |
| الحصول على معرّفات التذاكر فقط                   | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| الحصول على سجل الأوامر                     | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| الحصول على سجل المراكز المغلقة          | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| الحصول على قيم tick لحساب الربح والخسارة   | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **عمق السوق**                      |                                                                              |
| الاشتراك في أسعار المستوى الثاني          | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| الحصول على بيانات دفتر الأوامر                   | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| إلغاء الاشتراك في المستوى الثاني             | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **عمليات التداول**                |                                                                              |
| فتح مركز شراء بسعر السوق              | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| فتح مركز بيع بسعر السوق             | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| إرسال أمر BUY LIMIT                 | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| إرسال أمر SELL LIMIT                | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| إرسال أمر BUY STOP                  | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| إرسال أمر SELL STOP                 | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| تعديل وقف الخسارة/جني الربح للمركز              | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| إغلاق مركز                      | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| حساب الهامش قبل التداول         | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| التحقق من التداول قبل التنفيذ       | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **الاشتراكات اللحظية**           |                                                                              |
| بث الأسعار لحظيًا                    | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| مراقبة أحداث التداول                  | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| تتبع تغيرات الربح                  | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| مراقبة تغييرات التذاكر                | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| سجل تفصيلي للمعاملات              | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 مفاهيم أساسية

### رموز الإرجاع (عمليات التداول)

* **10009** = نجاح / DONE
* **10004** = إعادة تسعير
* **10006** = رُفض الطلب
* **10013** = طلب غير صالح
* **10014** = حجم غير صالح
* **10015** = سعر غير صالح
* **10016** = مستويات إيقاف غير صالحة
* **10018** = السوق مغلق
* **10019** = أموال غير كافية
* **10031** = لا يوجد اتصال بخادم التداول

تحقق دائمًا من حقل `returned_code` في نتائج عمليات التداول.

---

## ملاحظات مهمة

* **تحقق من رموز الإرجاع:** تعيد كل عملية تداول رمز حالة (10009 = نجاح).
* **تحقق من المعلمات:** استخدم `order_check()` قبل `order_send()`.
* **عالج الاستثناءات:** قد تحدث أخطاء في الشبكة أو البروتوكول.
* **السياق غير المتزامن:** يجب استدعاء جميع الطرق داخل سياق غير متزامن.
* **تنظيف التدفقات:** أوقف التدفقات بطريقة صحيحة باستخدام `cancellation_event`.
* **الطوابع الزمنية:** ليست جميع الأوقات بتوقيت UTC. الحقول `*_utc` (مثل `time_utc` و`time_msc_utc`) تستخدم UTC؛ أما `time` و`time_msc` فيستخدمان المنطقة الزمنية لخادم الوسيط، وأوقات جلسات التداول خاصة بكل جلسة. تحقق من نوع كل حقل.
* **قيود الوسطاء:** لا يدعم جميع الوسطاء كل الميزات (مثل DOM والتحوط).
* **إعادة الاتصال التلقائية:** تتضمن جميع الطرق منطقًا مدمجًا لإعادة الاتصال.

---

"تداول بأمان، واكتب شيفرة واضحة، ولتتدفق عملياتك غير المتزامنة بسلاسة."

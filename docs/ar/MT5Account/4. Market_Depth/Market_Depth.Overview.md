# MT5Account — عمق السوق — نظرة عامة

> الاشتراك في بيانات عمق السوق (DOM) واسترجاعها وإدارتها: متابعة دفتر الأوامر وتحليل السيولة ومراقبة مستويات العرض والطلب.

## 📁 محتويات هذا القسم

### عمليات DOM

* **[market_book_add](./market_book_add.md)** — الاشتراك في تحديثات DOM لرمز.
* **[market_book_get](./market_book_get.md)** — جلب بيانات DOM الحالية.
* **[market_book_release](./market_book_release.md)** — إلغاء الاشتراك في تحديثات DOM.

---

## 📚 شروحات خطوة بخطوة

**ملاحظة:** جميع عمليات DOM طرق غير متزامنة. راجع صفحة كل طريقة للاطلاع على أمثلة مفصلة.

* **[market_book_add](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_add_HOW.md)** — أمثلة الاشتراك
* **[market_book_get](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_get_HOW.md)** — أنماط تحليل DOM
* **[market_book_release](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_release_HOW.md)** — أمثلة تحرير الموارد

---

## 🧭 شرح مبسّط

* **market_book_add** → **الاشتراك** في بيانات السوق من المستوى الثاني (دفتر الأوامر).
* **market_book_get** → **جلب** لقطة DOM الحالية، بما فيها مستويات Bid وAsk.
* **market_book_release** → **إلغاء الاشتراك** وتحرير الموارد بعد الانتهاء.

> قاعدة عامة: **اشترك مرة واحدة** باستخدام `market_book_add`، و**استعلم مرارًا** باستخدام `market_book_get`، ثم **حرر الموارد** باستخدام `market_book_release`.

---

## اختيار سريع

| ما تحتاج إليه | الطريقة | القيمة المعادة | أهم المدخلات |
| --- | --- | --- | --- |
| الاشتراك في تحديثات DOM                         | `market_book_add`     | MarketBookAddData          | symbol                              |
| جلب لقطة دفتر الأوامر الحالية                  | `market_book_get`     | MarketBookGetData          | symbol                              |
| إلغاء الاشتراك في DOM                             | `market_book_release` | MarketBookReleaseData      | symbol                              |
| تحليل سيولة العرض والطلب                        | `market_book_get`     | MarketBookGetData          | symbol                              |
| مراقبة تدفق الأوامر                               | `market_book_get`     | MarketBookGetData          | symbol (in loop)                    |
| تحديد مستويات الدعم والمقاومة                   | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ مراجع متقاطعة وملاحظات مهمة

* **دعم الوسيط:** لا يوفر جميع الوسطاء بيانات DOM؛ تحقق من وسيطك.
* **يلزم الاشتراك أولًا:** يجب استدعاء `market_book_add` قبل `market_book_get`.
* **يجب تحديد الرمز:** تأكد من وجود الرمز في Market Watch قبل الاشتراك.
* **حرر الموارد دائمًا:** استدعِ `market_book_release` عند الانتهاء لتحرير الموارد.
* **بيانات فارغة:** تعيد الطريقة قائمة فارغة إذا لم تتوفر بيانات DOM أو لم يكن الاشتراك قائمًا.
* **طرق غير متزامنة:** جميع عمليات DOM غير متزامنة؛ استخدم `await`.
* **إعادة الاتصال التلقائي:** تتضمن الطرق إعادة اتصال مدمجة عبر `execute_with_reconnect`.
* **لكل رمز على حدة:** اشترك في كل رمز وألغِ الاشتراك فيه على حدة.
* **تعداد النوع:** في `MrpcMqlBookInfo` يشير النوعان 0 و2 إلى أوامر البيع، والنوعان 1 و3 إلى أوامر الشراء.
* **حقول الحجم:** استخدم `volume_real` (double) بدلًا من `volume` (int64).
* **بيانات آنية:** تُحدّث بيانات DOM باستمرار؛ استدعِ `market_book_get` مرارًا لمتابعتها.

---

## 🟢 أمثلة مختصرة

```python
import asyncio
from MetaRpcMT5 import MT5Account

# الاشتراك في DOM
async def subscribe_dom():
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
        # الاشتراك في DOM للرمز EURUSD
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[نجاح] تم الاشتراك في EURUSD DOM")
        else:
            print(f"[فشل] تعذر الاشتراك")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# جلب بيانات DOM
async def get_dom():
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
        # الاشتراك أولًا
        await account.market_book_add("EURUSD")

        # جلب لقطة DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] يحتوي الرمز EURUSD على {len(dom_data.mql_book_infos)} مستويات")

        for entry in dom_data.mql_book_infos[:5]:  # عرض أول 5 عناصر
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} الحجم: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# إلغاء الاشتراك في DOM
async def unsubscribe_dom():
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
        # الاشتراك
        await account.market_book_add("EURUSD")

        # إجراء التحليل...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[التحليل] {len(dom_data.mql_book_infos)} مستويات")

        # إلغاء الاشتراك عند الانتهاء
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[نجاح] تم تحرير DOM")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# سير عمل DOM كامل
async def dom_workflow():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"

    try:
        # 1. الاشتراك في DOM
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[خطأ] تعذر الاشتراك في {symbol}")
            return

        print(f"[1] تم الاشتراك في {symbol} DOM")

        # 2. متابعة DOM لمدة 10 ثوانٍ
        print(f"[2] جارٍ متابعة DOM...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # حساب السيولة
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] المستويات: {len(dom_data.mql_book_infos)}, "
                  f"الشراء: {buy_volume:.2f}, البيع: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. إلغاء الاشتراك
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] تم تحرير DOM بنجاح")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# تحليل فرق سعر العرض والطلب
async def analyze_spread():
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
        symbol = "EURUSD"

        # الاشتراك وجلب بيانات DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # فصل أوامر الشراء عن أوامر البيع
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[فرق السعر] {symbol}")
            print(f"  أفضل سعر شراء: {best_bid.price:.5f}")
            print(f"  أفضل سعر بيع: {best_ask.price:.5f}")
            print(f"  فرق السعر: {spread_pips:.1f} نقاط")

        # تنظيف الموارد
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# متابعة عدة رموز
async def monitor_multiple_symbols():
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
        # الاشتراك في جميع الرموز
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[تم الاشتراك] {symbol}")

        # متابعة جميع الرموز
        print("\n[المتابعة] DOM لجميع الرموز:")

        for _ in range(5):  # المتابعة لمدة 5 دورات
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} المستويات: {len(dom_data.mql_book_infos):<4} "
                      f"الشراء: {buy_volume:>8.2f}  البيع: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # إلغاء الاشتراك في جميع الرموز
        print("\n[جارٍ إلغاء الاشتراكات] جميع الاشتراكات...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# مدير سياق لتنظيف الموارد تلقائيًا
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """مدير سياق لإلغاء اشتراك DOM تلقائيًا وتنظيف الموارد"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"تعذر الاشتراك في {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)

async def main():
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
        # يُلغى اشتراك DOM تلقائيًا عند الخروج
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} مستويات")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# تحديد مستويات السيولة الرئيسية
async def find_key_levels():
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
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # تحديد أعلى خمسة مستويات من حيث الحجم
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[المستويات الرئيسية] {symbol} - أعلى خمسة مستويات حسب الحجم:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lots")

        # تنظيف الموارد
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 راجع أيضًا

* **الرموز:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) — إضافة الرمز إلى Market Watch قبل الاشتراك
* **الأسعار:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) — جلب أسعار tick الحالية
* **البث:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) — بث tick آني




















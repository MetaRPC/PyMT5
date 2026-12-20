# الاشتراك في عمق السوق (DOM)

> **الطلب:** الاشتراك في تحديثات عمق السوق (دفتر الأوامر) لرمز محدد.

**معلومات API:**

* **واجهة Python:** `MT5Account.market_book_add(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **خدمة gRPC:** `mt5_term_api.MarketInfo`
* **تعريف Proto:** `MarketBookAdd` (defined in `mt5-term-api-market-info.proto`)
* **التعدادات المستخدمة في هذه الطريقة:** لا توجد (النتيجة قيمة منطقية بسيطة)

### RPC

* **الخدمة:** `mt5_term_api.MarketInfo`
* **الطريقة:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **عميل المستوى المنخفض (المولّد):** `MarketInfoStub.MarketBookAdd(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_add(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookAddData:
        """
        يفتح عمق السوق (DOM) لرمز محدد ويشترك في تحديثاته.

        القيمة المعادة:
            MarketBookAddData: نتيجة الاشتراك.
        """
```

**رسالة الطلب:**

```protobuf
MarketBookAddRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 المدخلات

| المعلمة | النوع | الوصف |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | اسم الرمز (مثل "EURUSD")                  |
| `deadline`           | `Optional[datetime]`           | الموعد النهائي للعملية (اختياري)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | حدث لإلغاء الطلب (اختياري)        |

---

## ⬆️ المخرجات

تعيد الطريقة كائن `MarketBookAddData`.

**حقول MarketBookAddData:**

| الحقل | النوع | الوصف |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | True إذا نجح الاشتراك  |

---

## 💬 الخلاصة

* **ما هي؟** تشترك في بيانات السوق من المستوى الثاني (دفتر الأوامر) لرمز محدد.
* **لماذا تحتاج إليها؟** يجب استدعاؤها قبل استخدام `market_book_get` لجلب بيانات DOM.
* **اشتراك لمرة واحدة:** استدعها مرة لكل رمز، ثم استخدم `market_book_get` لجلب البيانات.

---

## 🎯 الغرض

استخدمها من أجل:

* الاشتراك في تحديثات عمق السوق (DOM)
* تفعيل الوصول إلى بيانات المستوى الثاني لرمز
* التهيؤ لتحليل دفتر الأوامر
* متابعة مستويات سيولة العرض والطلب
* تحليل البنية الدقيقة للسوق

---

## 📚 الشرح

للاطلاع على شرح تفصيلي خطوة بخطوة مع أمثلة، راجع:
**[market_book_add - How it works](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_add_HOW.md)**

---

## 🧩 ملاحظات ونصائح

* **إعادة الاتصال التلقائي:** تتضمن جميع طرق `MT5Account` حماية مدمجة من أخطاء gRPC المؤقتة، مع إعادة الاتصال تلقائيًا عبر `execute_with_reconnect`.
* **يلزم الاشتراك أولًا:** يجب استدعاء هذه الطريقة قبل `market_book_get`.
* **يجب تحديد الرمز:** تأكد من وجود الرمز في Market Watch قبل الاشتراك.
* **دعم الوسيط:** لا يوفر جميع الوسطاء بيانات DOM.
* **تحرير الموارد:** استدعِ `market_book_release` عند الانتهاء لإلغاء الاشتراك.
* **اشتراك واحد:** يكفي الاشتراك مرة واحدة لكل رمز.
* **التحقق من النجاح:** تحقق دائمًا من أن `opened_successfully == True`.

---

## 🔗 أمثلة الاستخدام

### 1) الاشتراك في DOM للرمز EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        # الاشتراك في DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[نجاح] تم الاشتراك في EURUSD DOM")
        else:
            print(f"[فشل] تعذر الاشتراك في DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) الاشتراك والتحقق من نجاحه

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_and_verify():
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

        # أولًا، تأكد من تحديد الرمز في Market Watch
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] تم تحديد الرمز {symbol} في Market Watch")

        # الآن اشترك في DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] تم الاشتراك بنجاح في {symbol} DOM")

            # تحقق بجلب بيانات DOM
            dom_data = await account.market_book_get(symbol)
            print(f"[3] يحتوي DOM على {len(dom_data.mql_book_infos)} مستويات")
        else:
            print(f"[2] تعذر الاشتراك في DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) الاشتراك في عدة رموز

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_multiple():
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
        for symbol in symbols:
            result = await account.market_book_add(symbol)

            if result.opened_successfully:
                print(f"[نجاح] {symbol} - تم الاشتراك في DOM")
            else:
                print(f"[فشل] {symbol} - تعذر الاشتراك")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) الاشتراك مع معالجة الأخطاء

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def subscribe_with_error_handling():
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
        # الاشتراك في DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[نجاح] تم الاشتراك في {symbol} DOM")
            return True
        else:
            print(f"[تحذير] أعادت عملية الاشتراك القيمة False")
            return False

    except ApiExceptionMT5 as e:
        print(f"[خطأ API] {e}")
        return False

    except Exception as e:
        print(f"[خطأ] خطأ غير متوقع: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) التحقق من دعم الوسيط لـ DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def check_dom_support():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    test_symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

    try:
        print("التحقق من دعم DOM للرموز:\n")
        print(f"{'الرمز':<10} {'دعم DOM':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # محاولة جلب بيانات DOM
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'نعم ('+str(len(dom_data.mql_book_infos))+' مستويات)':<15}")
                    else:
                        print(f"{symbol:<10} {'لا توجد بيانات':<15}")

                    # تنظيف الموارد
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'غير مدعوم':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'خطأ':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) الاشتراك ومتابعة DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """الاشتراك في DOM ومتابعته للمدة المحددة"""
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
        # الاشتراك في DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[فشل] تعذر الاشتراك في {symbol} DOM")
            return

        print(f"[تم الاشتراك] جارٍ متابعة DOM للرمز {symbol} لمدة {duration} ثانية\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # جلب حالة DOM الحالية
            dom_data = await account.market_book_get(symbol)

            # مسح الشاشة
            print("\033[2J\033[H")

            print(f"=== عمق السوق للرمز {symbol} ===")
            print(f"إجمالي المستويات: {len(dom_data.mql_book_infos)}\n")

            print(f"{'النوع':<10} {'السعر':<15} {'الحجم':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # عرض أول 10 مستويات
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # التحديث كل ثانية

        # إلغاء الاشتراك عند الانتهاء
        await account.market_book_release(symbol)
        print(f"\n[أُلغي الاشتراك] توقفت متابعة DOM للرمز {symbol}")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 راجع أيضًا

* [MarketBookGet](./market_book_get.md) — جلب بيانات DOM الحالية
* [MarketBookRelease](./market_book_release.md) — إلغاء الاشتراك في DOM
* [symbol_select](../2.%20Symbol_Information/symbol_select.md) — إضافة رمز إلى Market Watch




















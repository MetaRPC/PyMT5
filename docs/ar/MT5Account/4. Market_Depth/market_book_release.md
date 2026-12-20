# إلغاء الاشتراك في عمق السوق

> **الطلب:** إلغاء الاشتراك في تحديثات عمق السوق (دفتر الأوامر) لرمز محدد.

**معلومات API:**

* **واجهة Python:** `MT5Account.market_book_release(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **خدمة gRPC:** `mt5_term_api.MarketInfo`
* **تعريف Proto:** `MarketBookRelease` (defined in `mt5-term-api-market-info.proto`)
* **التعدادات المستخدمة في هذه الطريقة:** لا توجد (النتيجة قيمة منطقية بسيطة)

### RPC

* **الخدمة:** `mt5_term_api.MarketInfo`
* **الطريقة:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **عميل المستوى المنخفض (المولّد):** `MarketInfoStub.MarketBookRelease(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_release(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookReleaseData:
        """
        Closes the Depth of Market (DOM) for a symbol and unsubscribes from updates.

        القيمة المعادة:
            MarketBookReleaseData: نتيجة إلغاء الاشتراك.
        """
```

**رسالة الطلب:**

```protobuf
MarketBookReleaseRequest {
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

تعيد الطريقة كائن `MarketBookReleaseData`.

**حقول MarketBookReleaseData:**

| الحقل | النوع | الوصف |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | True إذا نجح إلغاء الاشتراك|

---

## 💬 الخلاصة

* **ما هي؟** تلغي الاشتراك في بيانات السوق من المستوى الثاني (دفتر الأوامر) لرمز محدد.
* **لماذا تحتاج إليها؟** لتحرير الموارد وإيقاف تلقي تحديثات DOM عند عدم الحاجة إليها.
* **أفضل ممارسة:** استدعِها دائمًا بعد الانتهاء من متابعة DOM لتحرير الموارد.

---

## 🎯 الغرض

استخدمها من أجل:

* إلغاء الاشتراك في تحديثات DOM
* تحرير موارد النظام
* تنظيف الموارد بعد تحليل DOM
* إيقاف متابعة عمق السوق
* إدارة دورة حياة الاشتراك
* تقليل استهلاك عرض النطاق الترددي

---

## 📚 الشرح

للاطلاع على شرح تفصيلي خطوة بخطوة مع أمثلة، راجع:
**[MarketBookRelease - How it works](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_release_HOW.md)**

---

## 🧩 ملاحظات ونصائح

* **إعادة الاتصال التلقائي:** تتضمن جميع طرق `MT5Account` حماية مدمجة من أخطاء gRPC المؤقتة، مع إعادة الاتصال تلقائيًا عبر `execute_with_reconnect`.
* **تحرير الموارد:** استدعِ هذه الطريقة دائمًا بعد الانتهاء من متابعة DOM.
* **لا يحدث خطأ عند عدم وجود اشتراك:** يمكن استدعاؤها بأمان حتى إذا لم يكن الرمز مشتركًا حاليًا.
* **لكل رمز على حدة:** يجب إلغاء الاشتراك في كل رمز على حدة.
* **اقتران الإضافة بالإلغاء:** يجب أن يقابل كل استدعاء `market_book_add` استدعاء `market_book_release`.
* **تنظيف الجلسة:** يستمر الاشتراك حتى إلغائه صراحةً أو انتهاء الجلسة.
* **التحقق من النجاح:** تحقق دائمًا من أن `closed_successfully == True`.

---

## 🔗 أمثلة الاستخدام

### 1) إلغاء الاشتراك الأساسي

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        symbol = "EURUSD"

        # الاشتراك في DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[تم الاشتراك] {symbol} DOM")

        # إجراء بعض التحليلات...
        dom_data = await account.market_book_get(symbol)
        print(f"[التحليل] {len(dom_data.mql_book_infos)} مستويات DOM")

        # إلغاء الاشتراك عند الانتهاء
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[أُلغي الاشتراك] {symbol} تم تحرير DOM")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) نمط مدير السياق

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """مدير سياق لإلغاء اشتراك DOM تلقائيًا وتنظيف الموارد"""
    try:
        # الاشتراك
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"تعذر الاشتراك في {symbol} DOM")

        print(f"[تم الاشتراك] {symbol} DOM")
        yield
    finally:
        # إلغاء الاشتراك دائمًا عند الخروج
        await account.market_book_release(symbol)
        print(f"[تم التحرير] {symbol} DOM")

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
        async with dom_subscription(account, "EURUSD"):
            # يكون DOM نشطًا هنا
            dom_data = await account.market_book_get("EURUSD")
            print(f"[التحليل] {len(dom_data.mql_book_infos)} مستويات DOM")
        # يُلغى اشتراك DOM تلقائيًا عند الخروج

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) إلغاء الاشتراك في عدة رموز

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def release_multiple_symbols():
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
        # الاشتراك في عدة رموز
        print("[جارٍ الاشتراك] لعدة رموز...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [نجاح] تم الاشتراك في {symbol}")

        # إجراء التحليل...
        await asyncio.sleep(5)

        # إلغاء الاشتراك في جميع الرموز
        print("\n[جارٍ إلغاء الاشتراكات] جميع الاشتراكات...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [نجاح] تم تحرير الاشتراك للرمز {symbol}")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) معالجة الأخطاء وتنظيف الموارد

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def safe_dom_usage():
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
    subscribed = False

    try:
        # الاشتراك
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[خطأ] تعذر الاشتراك في {symbol}")
            return

        subscribed = True
        print(f"[تم الاشتراك] {symbol} DOM")

        # إجراء التحليل
        dom_data = await account.market_book_get(symbol)
        print(f"[التحليل] {len(dom_data.mql_book_infos)} مستويات")

    except ApiExceptionMT5 as e:
        print(f"[خطأ API] {e}")

    except Exception as e:
        print(f"[خطأ] خطأ غير متوقع: {e}")

    finally:
        # تنظيف الموارد دائمًا بعد الاشتراك
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[تنظيف] {symbol} تم تحرير DOM بنجاح")
                else:
                    print(f"[تحذير] تعذر إلغاء الاشتراك في {symbol} DOM")
            except Exception as e:
                print(f"[خطأ في التنظيف] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) فئة لإدارة الاشتراكات

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """الاشتراك في DOM مع متابعة الاشتراك"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[تم الاشتراك] {symbol} (الإجمالي: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[فشل] تعذر الاشتراك في {symbol}")
            return False

    async def unsubscribe(self, symbol: str):
        """إلغاء الاشتراك في DOM"""
        if symbol not in self.active_subscriptions:
            print(f"[تحذير] {symbol} غير موجود ضمن الاشتراكات النشطة")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[أُلغي الاشتراك] {symbol} (المتبقي: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[فشل] تعذر إلغاء الاشتراك في {symbol}")
            return False

    async def release_all(self):
        """إلغاء جميع الاشتراكات النشطة"""
        print(f"[جارٍ إلغاء الاشتراكات] جميع الاشتراكات وعددها {len(self.active_subscriptions)}...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[اكتمل] تم إلغاء جميع الاشتراكات")

    def list_active(self):
        """عرض جميع الاشتراكات النشطة"""
        return list(self.active_subscriptions)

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

    manager = DOMSubscriptionManager(account)

    try:
        # الاشتراك في عدة رموز
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[نشط] الاشتراكات: {manager.list_active()}")

        # إجراء التحليل...
        await asyncio.sleep(5)

        # إلغاء الاشتراك في رمز محدد
        await manager.unsubscribe("GBPUSD")

        # إلغاء الاشتراكات المتبقية
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) دالة مساعدة لجلب لقطة DOM مؤقتة

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Helper function to get a quick DOM snapshot with automatic cleanup.
    Subscribe -> Get data -> Release
    """
    try:
        # الاشتراك
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[خطأ] تعذر الاشتراك في {symbol}")
            return None

        # جلب بيانات DOM
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # إلغاء الاشتراك دائمًا
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[تحذير] خطأ في التنظيف: {e}")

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
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        for symbol in symbols:
            print(f"\n[لقطة] جارٍ جلب DOM للرمز {symbol}...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  المستويات: {len(dom_data.mql_book_infos)}")
                print(f"  حجم الشراء: {buy_volume:.2f} lots")
                print(f"  حجم البيع: {sell_volume:.2f} lots")

            await asyncio.sleep(1)  # توقف قصير بين اللقطات

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 راجع أيضًا

* [MarketBookAdd](./market_book_add.md) — الاشتراك في تحديثات DOM
* [MarketBookGet](./market_book_get.md) — جلب بيانات DOM
* [symbol_select](../2.%20Symbol_Information/symbol_select.md) — إدارة رموز Market Watch



















# جلب بيانات عمق السوق

> **الطلب:** استرجاع بيانات عمق السوق (دفتر الأوامر) الحالية لرمز تم الاشتراك فيه.

**معلومات API:**

* **واجهة Python:** `MT5Account.market_book_get(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **خدمة gRPC:** `mt5_term_api.MarketInfo`
* **تعريف Proto:** `MarketBookGet` (defined in `mt5-term-api-market-info.proto`)
* **التعدادات المستخدمة في هذه الطريقة:** تعداد واحد بأربعة ثوابت (مخرج واحد)

### RPC

* **الخدمة:** `mt5_term_api.MarketInfo`
* **الطريقة:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **عميل المستوى المنخفض (المولّد):** `MarketInfoStub.MarketBookGet(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_get(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookGetData:
        """
        Gets the current Depth of Market (DOM) data for a symbol.

        القيمة المعادة:
            MarketBookGetData: A list of book entries for the symbol's DOM.
        """
```

**رسالة الطلب:**

```protobuf
MarketBookGetRequest {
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

تعيد الطريقة كائن `MarketBookGetData`.

**حقول MarketBookGetData:**

| الحقل | النوع | الوصف |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | قائمة بعناصر دفتر الأوامر           |

**حقول MrpcMqlBookInfo:**

| الحقل | النوع | الوصف |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | نوع الأمر (تعداد)                   |
| `price`                | `double`  | مستوى السعر                          |
| `volume`               | `int64`   | الحجم باللوت (حقل قديم)              |
| `volume_real`          | `double`  | الحجم الفعلي باللوت                  |

---

## 🧱 التعدادات ذات الصلة (من Proto)

### `BookType`

يُستخدم في `MrpcMqlBookInfo` لتحديد نوع عنصر دفتر الأوامر.

| اسم الثابت | القيمة | الوصف |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | أمر بيع                           |
| `BOOK_TYPE_BUY`         | 1     | أمر شراء                            |
| `BOOK_TYPE_SELL_MARKET` | 2     | أمر بيع بسعر السوق           |
| `BOOK_TYPE_BUY_MARKET`  | 3     | أمر شراء at market price            |

**الاستخدام:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# الوصول إلى قيم التعداد
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 الخلاصة

* **ما هي؟** تجلب بيانات السوق الحالية من المستوى الثاني (دفتر الأوامر) لرمز محدد.
* **لماذا تحتاج إليها؟** لتحليل عمق السوق وسيولة العرض والطلب وتدفق الأوامر.
* **يلزم الاشتراك أولًا:** يجب استدعاء `market_book_add` قبلها.

---

## 🎯 الغرض

استخدمها من أجل:

* جلب لقطة DOM الحالية
* تحليل مستويات سيولة العرض والطلب
* متابعة عمق دفتر الأوامر
* تحديد مناطق الدعم والمقاومة
* حساب الحجم عند مستويات الأسعار
* اكتشاف الأوامر الكبيرة (أوامر الجبل الجليدي)
* تحليل البنية الدقيقة للسوق

---

## 📚 الشرح

للاطلاع على شرح تفصيلي خطوة بخطوة مع أمثلة، راجع:
**[MarketBookGet - How it works](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_get_HOW.md)**

---

## 🧩 ملاحظات ونصائح

* **إعادة الاتصال التلقائي:** تتضمن جميع طرق `MT5Account` حماية مدمجة من أخطاء gRPC المؤقتة، مع إعادة الاتصال تلقائيًا عبر `execute_with_reconnect`.
* **يلزم الاشتراك أولًا:** يجب استدعاء `market_book_add` قبل هذه الطريقة.
* **بيانات فارغة:** تعيد الطريقة قائمة فارغة عند عدم توفر بيانات DOM.
* **دعم الوسيط:** لا يوفر جميع الوسطاء بيانات DOM.
* **لقطة آنية:** تعيد الحالة الحالية وقت الطلب.
* **حقول الحجم:** استخدم `volume_real` (double) بدلًا من `volume` (int64).
* **مستوى السعرs:** Sorted by price (best bid/ask first).

---

## 🔗 أمثلة الاستخدام

### 1) جلب بيانات DOM الحالية

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        # أولًا، اشترك في DOM
        await account.market_book_add("EURUSD")

        # جلب بيانات DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD عمق السوق:")
        print(f"إجمالي المستويات: {len(dom_data.mql_book_infos)}\n")

        print(f"{'النوع':<10} {'السعر':<15} {'الحجم':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # عرض أول 10 مستويات
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) تحليل فرق سعر العرض والطلب

```python
import asyncio
from MetaRpcMT5 import MT5Account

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

        if not dom_data.mql_book_infos:
            print(f"[تحذير] لا تتوفر بيانات DOM للرمز {symbol}")
            return

        # فصل أوامر الشراء عن أوامر البيع
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[تحليل فرق السعر] {symbol}")
            print(f"  أفضل سعر شراء: {best_bid.price:.5f} (الحجم: {best_bid.volume_real:.2f})")
            print(f"  أفضل سعر بيع: {best_ask.price:.5f} (الحجم: {best_ask.volume_real:.2f})")
            print(f"  فرق السعر: {spread:.5f} ({spread_pips:.1f} نقاط)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) حساب إجمالي السيولة

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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

        # حساب إجمالي الحجم لكل جهة
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[السيولة] {symbol}")
        print(f"  إجمالي مستويات DOM: {len(dom_data.mql_book_infos)}")
        print(f"  حجم جانب الشراء: {buy_volume:.2f} lots")
        print(f"  حجم جانب البيع: {sell_volume:.2f} lots")
        print(f"  إجمالي الحجم: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  الشراء: {buy_percent:.1f}% | البيع: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [إشارة] سيولة قوية في جانب الشراء")
            elif sell_percent > 60:
                print("  [إشارة] سيولة قوية في جانب البيع")
            else:
                print("  [إشارة] سيولة متوازنة")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) تحديد مستويات الدعم والمقاومة

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[المستويات الرئيسية] {symbol} - المستويات ذات الحجم الأعلى:\n")
        print(f"{'الترتيب':<6} {'النوع':<10} {'السعر':<15} {'الحجم':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[ملاحظة] قد تعمل تجمعات الحجم الكبيرة كمستويات دعم أو مقاومة")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) متابعة اختلال DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """متابعة اختلال DOM للمدة المحددة"""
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
        print(f"[المتابعة] {symbol} اختلال DOM لمدة {duration} ثانية\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # حساب الاختلال
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # مسح الشاشة
                print("\033[2J\033[H")

                print(f"=== اختلال DOM للرمز {symbol} ===\n")
                print(f"الشراء:  {buy_volume:>8.2f} lots")
                print(f"البيع: {sell_volume:>8.2f} lots")
                print(f"\nالاختلال: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[إشارة] ضغط شراء قوي")
                elif imbalance < -20:
                    print("\n[إشارة] ضغط بيع قوي")
                else:
                    print("\n[إشارة] سوق متوازن")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[توقف] انتهت المتابعة")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) تحليل الحجم حسب السعر (VAP)

```python
import asyncio
from MetaRpcMT5 import MT5Account
from collections import defaultdict

async def volume_at_price():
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

        # تجميع الحجم في نطاقات سعرية (مثل نطاقات من 5 نقاط)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # تقريب السعر إلى أقرب نطاق
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # الترتيب حسب السعر
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[الحجم حسب السعر] {symbol} ({pip_range} نطاقات نقاط)\n")
        print(f"{'نطاق السعر':<20} {'الحجم':<15} {'الشريط':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # عرض أعلى 15 نطاقًا
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lots  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 راجع أيضًا

* [MarketBookAdd](./market_book_add.md) — الاشتراك في تحديثات DOM
* [MarketBookRelease](./market_book_release.md) — إلغاء الاشتراك في DOM
* [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) — جلب أسعار tick الحالية





















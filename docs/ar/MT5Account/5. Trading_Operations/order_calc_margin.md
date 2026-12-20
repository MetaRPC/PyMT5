# حساب الهامش المطلوب

> **الطلب:** حساب الهامش اللازم لعملية تداول مخططة.

**معلومات API:**

* **واجهة Python:** `MT5Account.order_calc_margin(...)` (المعرّف في `package/MetaRpcMT5/mt5_account.py`)
* **خدمة gRPC:** `mt5_term_api.TradeFunctions`
* **تعريف Proto:** `OrderCalcMargin` (المعرّف في `mt5-term-api-trade-functions.proto`)
* **التعدادات المستخدمة في هذه الطريقة:** تعداد واحد يضم 9 ثوابت (مدخل واحد)

### RPC

* **الخدمة:** `mt5_term_api.TradeFunctions`
* **الطريقة:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **عميل المستوى المنخفض (المولّد):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 الخلاصة

* **ما هي؟** تحسب الهامش المطلوب للصفقة من دون تنفيذها.
* **لماذا تحتاج إليها؟** لتخطيط حجم المركز وإدارة المخاطر.
* **عملة الحساب:** تعيد الهامش بعملة حسابك (USD أو EUR وما إلى ذلك).

---

## 🎯 الغرض

استخدمها من أجل:

* حساب متطلبات الهامش قبل التداول
* تحديد أقصى حجم للمركز وفق الهامش المتاح
* تخطيط عدة مراكز
* إجراء حسابات إدارة المخاطر
* تحليل هامش المحفظة
* مقارنة متطلبات الهامش بين الرموز

---

## 📚 الشرح

للاطلاع على شرح تفصيلي خطوة بخطوة مع أمثلة، راجع:
**[OrderCalcMargin - آلية العمل](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_margin(
        self,
        request: trade_pb2.OrderCalcMarginRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcMarginData:
        """
        تحسب الهامش المطلوب لعملية تداول مخططة.

        تُرجع:
            OrderCalcMarginData: الهامش المطلوب بعملة الحساب.
        """
```

**رسالة الطلب:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // اسم الرمز
  ENUM_ORDER_TYPE_TF order_type = 2;  // نوع الأمر
  double volume = 3;            // حجم التداول باللوت
  double open_price = 4;        // سعر فتح الأمر
}
```

---

## 🔽 المدخلات

| المعلمة | النوع | الوصف |
| --- | --- | --- |
| `request`            | `OrderCalcMarginRequest`       | طلب حساب الهامش                    |
| `deadline`           | `Optional[datetime]`           | الموعد النهائي للعملية (اختياري)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | حدث لإلغاء الطلب (اختياري)        |

**حقول OrderCalcMarginRequest:**

| الحقل | النوع | الوصف |
| --- | --- | --- |
| `symbol`     | `string`                | اسم الرمز (مثل "EURUSD")         |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | نوع الأمر (تعداد)                    |
| `volume`     | `double`                | حجم التداول باللوت                 |
| `open_price` | `double`                | سعر فتح الأمر                     |

---

## ⬆️ المخرجات

تعيد الطريقة كائن `OrderCalcMarginData` الذي يحتوي على نتيجة حساب الهامش.

**حقول OrderCalcMarginData:**

| الحقل | النوع | الوصف |
| --- | --- | --- |
| `margin` | `double` | الهامش المطلوب بعملة الحساب  |

---

## 🧱 التعدادات ذات الصلة (من Proto)

### `ENUM_ORDER_TYPE_TF`

يُستخدم في `OrderCalcMarginRequest` لتحديد نوع الأمر عند حساب الهامش.

| اسم الثابت | القيمة | الوصف |
| --- | --- | --- |
| `ORDER_TYPE_TF_BUY`           | 0     | أمر شراء سوقي                     |
| `ORDER_TYPE_TF_SELL`          | 1     | أمر بيع سوقي                    |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | أمر شراء معلق من نوع Limit              |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | أمر بيع معلق من نوع Limit             |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | أمر شراء معلق من نوع Stop               |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | أمر بيع معلق من نوع Stop              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | أمر شراء معلق من نوع Stop Limit         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | أمر بيع معلق من نوع Stop Limit        |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | إغلاق مقابل مركز معاكس           |

**الاستخدام:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# الوصول إلى قيم التعداد
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 ملاحظات ونصائح

* **إعادة الاتصال التلقائي:** تتضمن جميع طرق `MT5Account` حماية مدمجة من أخطاء gRPC المؤقتة، مع إعادة الاتصال تلقائيًا عبر `execute_with_reconnect`.
* **لا تنفذ الأوامر:** تحسب هذه الطريقة الهامش فقط ولا تنفذ أي أمر.
* **بنية الطلب نفسها:** تستخدم بنية الطلب ذاتها التي تستخدمها `order_send`.
* **تأثير الرافعة المالية:** تعتمد النتيجة على رافعة الرمز وإعدادات الحساب.
* **حساب آني:** تستخدم أسعار السوق الحالية في الحساب.
* **تختلف عن order_check:** تعيد هذه الطريقة الهامش فقط، بينما تتحقق `order_check` من الأمر كاملًا.

---

## 🔗 أمثلة الاستخدام

### 1) حساب هامش صفقة واحدة

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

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
        # حساب الهامش لحجم 0.10 lots على EURUSD
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[نجاح] حساب الهامش:")
        print(f"  الرمز: EURUSD")
        print(f"  الحجم: 0.10 lots")
        print(f"  الهامش المطلوب: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) مقارنة الهامش بين الرموز

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.10

    try:
        print(f"متطلبات الهامش لحجم {volume} lots:\n")
        print(f"{'الرمز':<10} {'الهامش':<15}")
        print("-" * 30)

        for symbol in symbols:
            # يعتمد الهامش على السعر الفعلي ومواصفات الرمز:
            # استخدم السعر الحالي، لا سعرًا ثابتًا.
            tick = await account.symbol_info_tick(symbol)

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)
            print(f"{symbol:<10} ${result.margin:>12,.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_margin())
```

### 3) حساب أقصى حجم للمركز

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """حساب أقصى حجم للمركز باستخدام نسبة X% من الهامش الحر"""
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
        # الحصول على الهامش المتاح
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"حساب أقصى حجم للمركز على {symbol}:")
        print(f"  الهامش الحر: ${summary.account_margin_free:,.2f}")
        print(f"  استخدام {margin_percent}% = ${available_margin:,.2f}\n")

        # يعتمد الهامش على السعر الفعلي للرمز؛ استخدم السعر الحالي.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # البحث الثنائي عن الحد الأقصى للحجم
        min_vol = 0.01
        max_vol = 100.0
        best_volume = 0.01

        while max_vol - min_vol > 0.01:
            test_volume = (min_vol + max_vol) / 2

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=test_volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            if result.margin <= available_margin:
                best_volume = test_volume
                min_vol = test_volume
            else:
                max_vol = test_volume

        print(f"[النتيجة] الحد الأقصى لحجم المركز: {best_volume:.2f} lots")

        # التحقق من الحساب النهائي
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  الهامش المطلوب: ${final_result.margin:,.2f}")
        print(f"  نسبة استخدام الهامش: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) حساب هامش المحفظة

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def portfolio_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # المحفظة المخططة
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # الحصول على الحالة الحالية للحساب
        summary = await account.account_summary()

        print(f"تحليل هامش المحفظة\n")
        print(f"الحالة الحالية:")
        print(f"  الرصيد: ${summary.account_balance:,.2f}")
        print(f"  الهامش الحر: ${summary.account_margin_free:,.2f}\n")

        print(f"الصفقات المخططة:")
        print(f"{'الرمز':<10} {'الحجم':<10} {'الهامش':<15}")
        print("-" * 40)

        total_margin = 0.0

        for symbol, volume in trades:
            tick = await account.symbol_info_tick(symbol)
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)

            print(f"{symbol:<10} {volume:<10.2f} ${result.margin:>12,.2f}")
            total_margin += result.margin

        print("-" * 40)
        print(f"{'الإجمالي':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # التحقق مما إذا كان الهامش يكفي للمحفظة
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[مقبول] الهامش يكفي للمحفظة!")
            print(f"  نسبة استخدام الهامش: {usage_percent:.1f}%")
            print(f"  الهامش الحر المتبقي: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[تحذير] الهامش غير كافٍ!")
            print(f"  المطلوب: ${total_margin:,.2f}")
            print(f"  المتاح: ${summary.account_margin_free:,.2f}")
            print(f"  العجز: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) تحديد حجم المركز حسب استخدام الهامش

> **ملاحظة:** الهامش المطلوب **ليس** أقصى خسارة ممكنة للصفقة. يحدد هذا المثال سقف **استخدام الهامش** كنسبة من الرصيد؛ أما لتحديد الحجم وفق المخاطر الفعلية (الخسارة المحتملة حتى وقف الخسارة)، فاستخدم `order_calc_profit` مع سعر وقف الخسارة.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """تحديد حجم المركز بوضع حد لاستخدام الهامش كنسبة X% من الرصيد"""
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
        # الحصول على رصيد الحساب
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # يعتمد الهامش على السعر الفعلي للرمز؛ استخدم السعر الحالي.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"حساب حجم المركز حسب استخدام الهامش للرمز {symbol}:")
        print(f"  رصيد الحساب: ${summary.account_balance:,.2f}")
        print(f"  الحد الأقصى لاستخدام الهامش: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # اختبار أحجام مختلفة
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'الحجم':<10} {'الهامش':<15} {'النسبة من الرصيد':<15}")
        print("-" * 45)

        for volume in volumes:
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            margin_percent = (result.margin / summary.account_balance) * 100

            status = "[مقبول]" if margin_percent <= max_margin_percent else "[تجاوز]"

            print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")

    finally:
        await account.channel.close()

asyncio.run(margin_based_sizing("EURUSD", max_margin_percent=20.0))
```

### 6) فئة مساعدة لحساب الهامش

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # تخزين نتائج الحساب مؤقتًا

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """حساب الهامش مع تخزين النتائج مؤقتًا"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # يعتمد الهامش على السعر الفعلي للرمز؛ استخدم السعر الحالي.
        tick = await self.account.symbol_info_tick(symbol)

        request = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=order_type,
            volume=volume,
            open_price=tick.ask
        )

        result = await self.account.order_calc_margin(request)

        self.cache[cache_key] = result.margin
        return result.margin

    async def get_leverage_ratio(self, symbol: str, volume: float = 1.0,
                                 contract_size: float = 100000):
        """حساب الرافعة المالية الفعلية للرمز.

        contract_size هو حجم عقد الرمز (100000 للأزواج القياسية فقط
        من أزواج العملات)؛ للأدوات الأخرى مرّر حجم العقد الفعلي للرمز.
        """
        # السعر الحالي (تعيد symbol_info_tick بيانات tick مباشرة)
        tick = await self.account.symbol_info_tick(symbol)

        # حساب الهامش للحجم المحدد
        margin = await self.get_margin(symbol, volume)

        # قيمة العقد = السعر * contract_size * الحجم
        contract_value = tick.ask * contract_size * volume

        leverage = contract_value / margin if margin > 0 else 0

        return leverage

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

    calc = MarginCalculator(account)

    try:
        # حساب الهامش
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"الهامش لحجم 0.10 lots على EURUSD: ${margin:,.2f}")

        # حساب الرافعة المالية
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"الرافعة المالية الفعلية: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 راجع أيضًا

* [OrderCheck](./order_check.md) — التحقق الكامل من الأمر (يشمل الهامش)
* [OrderCalcProfit](./order_calc_profit.md) — حساب الربح أو الخسارة المحتملة
* [OrderSend](./order_send.md) — تنفيذ الأوامر
* [AccountSummary](../1.%20Account_Information/account_summary.md) — جلب معلومات هامش الحساب


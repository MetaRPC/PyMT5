# الحصول على معدلات هامش الرمز (`symbol_info_margin_rate`)

> **الطلب:** استرجاع معدلات الهامش لرمز ونوع أمر محددين.

**معلومات API:**

- **واجهة المستوى المنخفض:** `MT5Account.symbol_info_margin_rate(...)` (معرّفة في `package/MetaRpcMT5/mt5_account.py`)
- **خدمة gRPC:** `mt5_term_api.MarketInfo`
- **تعريف Proto:** `SymbolInfoMarginRate` (في `mt5-term-api-market-info.proto`)

### RPC

- **الخدمة:** `mt5_term_api.MarketInfo`
- **الطريقة:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
- **عميل المستوى المنخفض (مولّد):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## الأساسيات

- **ما هي؟** تسترجع معدلي الهامش الأولي وهامش الصيانة لرمز ونوع أمر محددين.
- **لماذا تُستخدم؟** لحساب متطلبات الهامش قبل إرسال الأوامر وفهم تأثير الرافعة المالية.
- **متى تُستخدم؟** قبل التداول لتقدير الهامش المطلوب، خاصة عند اختلاف نوع الأمر (شراء أو بيع).

---

## الغرض

استخدمها للاستعلام عن متطلبات الهامش:

- حساب الهامش المطلوب قبل فتح المراكز.
- فهم اختلاف الهامش بين أوامر الشراء والبيع.
- تقدير تأثير الرافعة المالية على الهامش.
- التحقق من الهامش المتاح قبل التداول.
- مقارنة متطلبات الهامش بين الرموز.
- تخطيط حجم المركز وفقًا للهامش المتاح.

---

## شرح تفصيلي

لشرح خطوة بخطوة مع أمثلة، راجع:
**[symbol_info_margin_rate — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## توقيع الطريقة

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**رسالة الطلب:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**رسالة الرد:**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## معاملات الإدخال

| المعامل | النوع | الوصف |
|---|---|---|
| `symbol` | `str` (مطلوب) | اسم الرمز |
| `order_type` | `ENUM_ORDER_TYPE` (تعداد) | نوع الأمر، مثل BUY أو SELL |
| `deadline` | `datetime` (اختياري) | الموعد النهائي لاستدعاء gRPC، بتوقيت UTC |
| `cancellation_event` | `asyncio.Event` (اختياري) | حدث لإلغاء العملية |

---

## المخرجات

| الحقل | النوع | نوع Python | الوصف |
|---|---|---|---|
| `initial_margin_rate` | `double` | `float` | معدل الهامش الأولي |
| `maintenance_margin_rate` | `double` | `float` | معدل هامش الصيانة |

**القيمة المعادة:** كائن `SymbolInfoMarginRateData` يتضمن حقلي معدلي الهامش.

---

## التعدادات ذات الصلة (من Proto)

> استخدم في Python مسار التعداد الكامل من وحدة `market_info`.

### `ENUM_ORDER_TYPE`

مُعرّف في `mt5-term-api-market-info.proto`.

| الثابت | القيمة | الوصف |
|---|---:|---|
| `ORDER_TYPE_BUY` | 0 | أمر شراء سوقي |
| `ORDER_TYPE_SELL` | 1 | أمر بيع سوقي |
| `ORDER_TYPE_BUY_LIMIT` | 2 | أمر شراء معلق من نوع Limit |
| `ORDER_TYPE_SELL_LIMIT` | 3 | أمر بيع معلق من نوع Limit |
| `ORDER_TYPE_BUY_STOP` | 4 | أمر شراء معلق من نوع Stop |
| `ORDER_TYPE_SELL_STOP` | 5 | أمر بيع معلق من نوع Stop |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | أمر شراء معلق من نوع Stop Limit |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | أمر بيع معلق من نوع Stop Limit |
| `ORDER_TYPE_CLOSE_BY` | 8 | إغلاق مقابل أمر معاكس |

**الاستخدام في Python:**

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# جلب معدلات الهامش for BUY orders
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"معدل الهامش الأولي: {rates.initial_margin_rate}")
print(f"معدل هامش الصيانة: {rates.maintenance_margin_rate}")
```

---

## ملاحظات ونصائح

- **إعادة الاتصال تلقائيًا:** تتضمن الطريقة حماية من أخطاء gRPC العابرة وإعادة الاتصال عبر `execute_with_reconnect`.
- **المهلة الافتراضية:** إذا كانت `deadline` تساوي `None`، فستنتظر الطريقة إلى أجل غير محدد أو حتى انتهاء مهلة الخادم.
- **معنى معدلات الهامش:**
  - **معدل الهامش الأولي:** المعدل المستخدم عند فتح مركز، ويُضرب في قيمة العقد.
  - **معدل هامش الصيانة:** المعدل المستخدم للاحتفاظ بمركز مفتوح.
- **اختلاف المعدلات:** قد تختلف معدلات هامش أوامر الشراء والبيع للرمز نفسه.
- **حسابات التحوط:** تكون معدلات الهامش عادةً متماثلة للشراء والبيع في حسابات التحوط.
- **حسابات المقاصة:** قد تختلف حسابات الهامش حسب اتجاه المركز في حسابات المقاصة.
- **الحساب:** الهامش المطلوب = (حجم العقد × الحجم × السعر) × معدل الهامش.
- **معرّف UUID:** ينشئ الخادم UUID لمثيل المحطة تلقائيًا إذا لم تُمرر قيمة. للتحكم الصريح، مثل سيناريوهات البث، مرّر `id_=uuid4()` إلى المُنشئ.

---

## أمثلة الاستخدام

### 1) الحصول على معدلات هامش أمر شراء

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# جلب معدلات الهامش for BUY order
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"معدلات هامش أمر BUY:")
print(f"  الأولي: {rates.initial_margin_rate}")
print(f"  الصيانة: {rates.maintenance_margin_rate}")
```

### 2) مقارنة معدلات هامش الشراء والبيع

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# جلب معدلات الهامش لأوامر BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# جلب معدلات الهامش لأوامر SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"معدلات هامش XAUUSD:")
print(f"  BUY  - الأولي: {buy_rates.initial_margin_rate}، الصيانة: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - الأولي: {sell_rates.initial_margin_rate}، الصيانة: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  معدلات هامش متساوية للاتجاهين (حساب تحوط)")
else:
    print("  معدلات هامش مختلفة (تحقق من نوع الحساب)")
```

### 3) حساب الهامش المطلوب قبل التداول

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """حساب الهامش المطلوب لفتح مركز"""

    # جلب معدلات الهامش
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # جلب حجم العقد
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # جلب السعر الحالي (ASK للشراء وBID للبيع)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # حساب الهامش
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# مثال الاستخدام
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"الهامش المطلوب لـ 1.0 lots EURUSD BUY: ${margin:.2f}")
```

### 4) التحقق من كفاية الهامش المتاح

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """التحقق من امتلاك الحساب هامشًا كافيًا لفتح المركز"""

    # حساب الهامش المطلوب (وفق المثال السابق)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # جلب الهامش الحر
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # التحقق من كفاية الهامش
    if free_margin >= required_margin:
        print(f"[OK] هامش كافٍ:")
        print(f"  المطلوب: ${required_margin:.2f}")
        print(f"  المتاح: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] هامش غير كافٍ:")
        print(f"  المطلوب: ${required_margin:.2f}")
        print(f"  المتاح: ${free_margin:.2f}")
        print(f"  العجز: ${required_margin - free_margin:.2f}")
        return False

# مثال الاستخدام
if await can_open_position(account, "EURUSD", 2.0):
    print("يملك الحساب هامشًا حرًا كافيًا لفتح مركز 2.0 lots (وفقًا لهذا التقدير)")
```

### 5) الحصول على معدلات الهامش مع تحديد مهلة

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# تحديد الموعد النهائي
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"تم جلب معدلات الهامش: {rates.initial_margin_rate}")
except Exception as e:
    print(f"انتهت المهلة أو حدث خطأ: {e}")
```

### 6) مقارنة متطلبات الهامش بين الرموز

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """مقارنة متطلبات الهامش لعدة رموز"""

    print(f"{'Symbol':<10} {'Initial Rate':<15} {'Maintenance Rate':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} خطأ: {e}")

# مثال الاستخدام
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## انظر أيضًا

- [symbol_info_double](./symbol_info_double.md) — خصائص الرمز الرقمية، مثل حجم العقد والأسعار
- [order_calc_margin](../5.%20Trading_Operations/order_calc_margin.md) — حساب الهامش لمعلمات أمر محدد
- [account_info_double](../1.%20Account_Information/account_info_double.md) — معلومات هامش الحساب


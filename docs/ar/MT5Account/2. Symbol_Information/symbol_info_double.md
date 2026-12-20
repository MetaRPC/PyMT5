# الحصول على خاصية رقمية للرمز (`symbol_info_double`)

> **الطلب:** استرجاع قيمة خاصية من نوع `double` لرمز معين.

**معلومات API:**

- **واجهة المستوى المنخفض:** `MT5Account.symbol_info_double(...)` (معرّفة في `package/MetaRpcMT5/mt5_account.py`)
- **خدمة gRPC:** `mt5_term_api.MarketInfo`
- **تعريف Proto:** `SymbolInfoDouble` (في `mt5-term-api-market-info.proto`)

### RPC

- **الخدمة:** `mt5_term_api.MarketInfo`
- **الطريقة:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
- **عميل المستوى المنخفض (مولّد):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## الأساسيات

- **ما هي؟** تسترجع قيمة خاصية رقمية واحدة للرمز، مثل BID أو ASK أو VOLUME.
- **لماذا تُستخدم؟** لجلب خصائص رقمية محددة دون استرجاع جميع بيانات الرمز.
- **متى تُستخدم؟** استخدم `symbol_params_many()` لعدة خصائص، وهذه الطريقة لخاصية واحدة.

---

## الغرض

تُستخدم للاستعلام عن خصائص الرمز الرقمية، مثل:

- الحصول على سعري BID وASK الحاليين.
- التحقق من أحجام التداول.
- استرجاع متطلبات الهامش.
- الحصول على معدلات رسوم التبييت (swap).
- الاستعلام عن قيم tick وأحجام العقود.
- مراقبة أسعار الجلسة وحدودها.

---

## شرح تفصيلي

لشرح خطوة بخطوة مع أمثلة، راجع:
**[symbol_info_double — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## توقيع الطريقة

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**رسالة الطلب:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**رسالة الرد:**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## معاملات الإدخال

| المعامل | النوع | الوصف |
|---|---|---|
| `symbol` | `str` (مطلوب) | اسم الرمز |
| `property` | `SymbolInfoDoubleProperty` (تعداد) | الخاصية المطلوب استرجاعها، مثل BID أو ASK |
| `deadline` | `datetime` (اختياري) | الموعد النهائي لاستدعاء gRPC، بتوقيت UTC |
| `cancellation_event` | `asyncio.Event` (اختياري) | حدث لإلغاء العملية |

---

## المخرجات — `SymbolInfoDoubleData`

| الحقل | النوع | نوع Python | الوصف |
|---|---|---|---|
| `value` | `double` | `float` | قيمة الخاصية المطلوبة |

**القيمة المعادة:** تعيد الطريقة كائن `SymbolInfoDoubleData`. للوصول إلى القيمة الرقمية، استخدم الخاصية `.value`.

---

## التعدادات ذات الصلة (من Proto)

> استخدم في Python مسار التعداد الكامل من وحدة `market_info`.

### `SymbolInfoDoubleProperty`

مُعرّف في `mt5-term-api-market-info.proto`.

#### خصائص الأسعار

| الثابت | القيمة | الوصف |
|---|---:|---|
| `SYMBOL_BID` | 0 | سعر Bid الحالي |
| `SYMBOL_BIDHIGH` | 1 | أعلى سعر Bid خلال اليوم |
| `SYMBOL_BIDLOW` | 2 | أدنى سعر Bid خلال اليوم |
| `SYMBOL_ASK` | 3 | سعر Ask الحالي |
| `SYMBOL_ASKHIGH` | 4 | أعلى سعر Ask خلال اليوم |
| `SYMBOL_ASKLOW` | 5 | أدنى سعر Ask خلال اليوم |
| `SYMBOL_LAST` | 6 | سعر آخر صفقة |
| `SYMBOL_LASTHIGH` | 7 | أعلى سعر لآخر صفقة خلال اليوم |
| `SYMBOL_LASTLOW` | 8 | أدنى سعر لآخر صفقة خلال اليوم |

#### خصائص الحجم

| الثابت | القيمة | الوصف |
|---|---:|---|
| `SYMBOL_VOLUME_REAL` | 9 | الحجم الفعلي لليوم |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | أعلى حجم فعلي لليوم |
| `SYMBOL_VOLUMELOW_REAL` | 11 | أدنى حجم فعلي لليوم |
| `SYMBOL_VOLUME_MIN` | 22 | أقل حجم للصفقة |
| `SYMBOL_VOLUME_MAX` | 23 | أكبر حجم للصفقة |
| `SYMBOL_VOLUME_STEP` | 24 | أصغر خطوة لتغيير الحجم |
| `SYMBOL_VOLUME_LIMIT` | 25 | الحد الأقصى للحجم الإجمالي المسموح به |

#### خصائص التداول

| الثابت | القيمة | الوصف |
|---|---:|---|
| `SYMBOL_POINT` | 13 | قيمة النقطة للرمز |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | قيمة tick المحسوبة للمركز |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | قيمة tick المحسوبة للربح |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | قيمة tick المحسوبة للخسارة |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | أقل تغير في السعر |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | حجم عقد التداول |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | الفائدة المستحقة |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | القيمة الاسمية |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | معدل السيولة |

#### معدلات رسوم التبييت

| الثابت | القيمة | الوصف |
|---|---:|---|
| `SYMBOL_SWAP_LONG` | 26 | قيمة رسوم التبييت لمركز شراء |
| `SYMBOL_SWAP_SHORT` | 27 | قيمة رسوم التبييت لمركز بيع |
| `SYMBOL_SWAP_SUNDAY` | 28 | قيمة رسوم التبييت ليوم الأحد |
| `SYMBOL_SWAP_MONDAY` | 29 | قيمة رسوم التبييت ليوم الاثنين |
| `SYMBOL_SWAP_TUESDAY` | 30 | قيمة رسوم التبييت ليوم الثلاثاء |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | قيمة رسوم التبييت ليوم الأربعاء |
| `SYMBOL_SWAP_THURSDAY` | 32 | قيمة رسوم التبييت ليوم الخميس |
| `SYMBOL_SWAP_FRIDAY` | 33 | قيمة رسوم التبييت ليوم الجمعة |
| `SYMBOL_SWAP_SATURDAY` | 34 | قيمة رسوم التبييت ليوم السبت |

#### متطلبات الهامش

| الثابت | القيمة | الوصف |
|---|---:|---|
| `SYMBOL_MARGIN_INITIAL` | 35 | الهامش الأولي |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | هامش الصيانة |
| `SYMBOL_MARGIN_HEDGED` | 48 | هامش المركز المحوّط |

#### خصائص الجلسة

| الثابت | القيمة | الوصف |
|---|---:|---|
| `SYMBOL_SESSION_VOLUME` | 37 | إجمالي حجم الجلسة الحالية |
| `SYMBOL_SESSION_TURNOVER` | 38 | إجمالي قيمة التداول للجلسة الحالية |
| `SYMBOL_SESSION_INTEREST` | 39 | إجمالي الفائدة المفتوحة |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | الحجم الحالي لأوامر الشراء |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | الحجم الحالي لأوامر البيع |
| `SYMBOL_SESSION_OPEN` | 42 | سعر افتتاح الجلسة الحالية |
| `SYMBOL_SESSION_CLOSE` | 43 | سعر إغلاق الجلسة الحالية |
| `SYMBOL_SESSION_AW` | 44 | متوسط السعر المرجح |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | سعر التسوية للجلسة الحالية |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | أدنى سعر للجلسة الحالية |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | أعلى سعر للجلسة الحالية |

#### تحليل الأسعار والخيارات

| الثابت | القيمة | الوصف |
|---|---:|---|
| `SYMBOL_OPTION_STRIKE` | 12 | سعر تنفيذ الخيار |
| `SYMBOL_PRICE_CHANGE` | 49 | تغير السعر بالنسبة المئوية |
| `SYMBOL_PRICE_VOLATILITY` | 50 | تقلب السعر بالنسبة المئوية |
| `SYMBOL_PRICE_THEORETICAL` | 51 | السعر النظري للخيار |
| `SYMBOL_PRICE_DELTA` | 52 | دلتا الخيار أو الضمان |
| `SYMBOL_PRICE_THETA` | 53 | ثيتا الخيار أو الضمان |
| `SYMBOL_PRICE_GAMMA` | 54 | غاما الخيار أو الضمان |
| `SYMBOL_PRICE_VEGA` | 55 | فيغا الخيار أو الضمان |
| `SYMBOL_PRICE_RHO` | 56 | رو للخيار أو الضمان |
| `SYMBOL_PRICE_OMEGA` | 57 | أوميغا الخيار أو الضمان |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | حساسية الخيار أو الضمان |
| `SYMBOL_COUNT` | 59 | العدد الإجمالي للخصائص |

**الاستخدام في Python:**

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# الوصول إلى ثوابت الأسعار
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# استخدام الثابت في استدعاء الطريقة
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## ملاحظات ونصائح

- **إعادة الاتصال تلقائيًا:** تتضمن الطريقة حماية من أخطاء gRPC العابرة وإعادة الاتصال عبر `execute_with_reconnect`.
- **المهلة الافتراضية:** إذا كانت `deadline` تساوي `None`، فستنتظر الطريقة إلى أجل غير محدد أو حتى انتهاء مهلة الخادم.
- **توفر الخصائص:** ليست كل الخصائص متاحة لجميع الرموز؛ راجع وثائق الوسيط لمعرفة خصائص كل رمز.
- **قيم tick:** استخدم خصائص `SYMBOL_TRADE_TICK_VALUE` لحساب الأرباح والخسائر بدقة.
- **حدود الحجم:** تحقق دائمًا من `SYMBOL_VOLUME_MIN` و`SYMBOL_VOLUME_MAX` و`SYMBOL_VOLUME_STEP` قبل إرسال الأوامر.

---

## أمثلة الاستخدام

### 1) الحصول على سعري BID وASK

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# جلب سعر BID (الصيغة المختصرة موصى بها)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# جلب سعر ASK
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# حساب السبريد
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) الحصول على حدود حجم التداول

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """الحصول على قيود حجم التداول للرمز"""

    # جلب الحد الأدنى للحجم
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # جلب الحد الأقصى للحجم
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # جلب خطوة الحجم
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"حدود الحجم لـ {symbol}:")
    print(f"  الحد الأدنى: {min_vol_data.value:.2f} lots")
    print(f"  الحد الأقصى: {max_vol_data.value:.2f} lots")
    print(f"  الخطوة: {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# مثال الاستخدام:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) الحصول على معدلات رسوم التبييت

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """الحصول على معدلات رسوم التبييت لمركزي الشراء والبيع"""

    # جلب رسوم التبييت لمركز الشراء
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # جلب رسوم التبييت لمركز البيع
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"السواب لـ {symbol}:")
    print(f"  طويل: {long_swap_data.value:.2f}")
    print(f"  قصير: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# مثال الاستخدام:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) الحصول على حجم tick وحجم العقد

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """الحصول على حجم tick وحجم العقد لإجراء حسابات دقيقة"""

    # جلب حجم tick (أقل تغير في السعر)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # جلب حجم العقد
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # جلب قيمة النقطة
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"مواصفات التداول لـ {symbol}:")
    print(f"  حجم التيك: {tick_size_data.value}")
    print(f"  حجم العقد: {contract_size_data.value}")
    print(f"  قيمة point: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# مثال الاستخدام:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) التحقق من وقوع السعر ضمن حدود الجلسة

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """التحقق من وقوع السعر ضمن حدود الجلسة الحالية"""

    # جلب حدود سعر الجلسة
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] السعر {price} ضمن الحدود [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] السعر {price} خارج الحدود [{min_price}, {max_price}]")
        return False

# مثال الاستخدام:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## أنماط شائعة

### التحقق من الحجم قبل إرسال الأمر

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """التحقق من استيفاء الحجم لمتطلبات الرمز"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # التحقق من وقوع الحجم ضمن النطاق
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] الحجم {volume} خارج النطاق [{min_vol}, {max_vol}]")
        return False

    # التحقق من توافق الحجم مع الخطوة
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] الحجم {volume} لا يطابق الخطوة {step}")
        return False

    return True
```

### الحصول على سعر السوق الحالي

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """الحصول على سعر السوق الحالي للشراء أو البيع"""

    if side.upper() == "BUY":
        # في أوامر الشراء، استخدم سعر ASK
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # في أوامر البيع، استخدم سعر BID
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## انظر أيضًا

- [symbol_info_integer](./symbol_info_integer.md) — الحصول على الخصائص الصحيحة
- [symbol_info_string](./symbol_info_string.md) — الحصول على الخصائص النصية
- [symbol_params_many](./symbol_params_many.md) — الحصول على جميع معلمات الرمز دفعة واحدة


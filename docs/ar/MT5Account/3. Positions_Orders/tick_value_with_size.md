# جلب قيمة النقطة وحجم العقد للرموز

> **الطلب:** الحصول على قيمة النقطة ومعلومات حجم العقد لعدة رموز.

**معلومات API:**

* **Low-level API:** `MT5Account.tick_value_with_size(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.AccountHelper`
* **Proto definition:** `TickValueWithSize` (defined in `mt5-term-api-account-helper.proto`)
* **التعدادات المستخدمة في هذه الطريقة:** لا توجد (بنية بيانات بسيطة)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **Low-level client (generated):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 الخلاصة

* **ما هي؟** تجلب قيم النقطة وأحجام العقود لعدة رموز في استدعاء واحد.
* **لماذا تستخدمها؟** لحساب قيمة المركز ومتطلبات الهامش والربح أو الخسارة بعملة الحساب.
* **متى تستخدمها؟** استخدمها قبل التداول لمعرفة قيمة النقطة وحجم العقد وحساب المخاطر.

---

## 🎯 الغرض

استخدمها للحصول على معلمات التداول الأساسية:

* جلب قيمة النقطة (قيمة حركة سعرية واحدة)
* جلب حجم النقطة (أدنى تغير في السعر)
* جلب حجم العقد (حجم اللوت)
* حساب الربح أو الخسارة لكل نقطة
* معرفة متطلبات الهامش
* الاستعلام بكفاءة عن عدة رموز دفعة واحدة

---

## 📚 الشرح

للاطلاع على شرح تفصيلي خطوة بخطوة مع أمثلة، راجع:
**-> [tick_value_with_size - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## توقيع الطريقة

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**رسالة الطلب:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**رسالة الاستجابة:**

```protobuf
message TickValueWithSizeReply {
  TickValueWithSizeData data = 1;
  Error error = 2;
}

message TickValueWithSizeData {
  repeated TickSizeSymbol symbol_tick_size_infos = 1;
}
```

---

## 🔽 المدخلات

| المعلمة | النوع | الوصف |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (required)  | قائمة بأسماء الرموز المطلوب الاستعلام عنها                           |
| `deadline`    | `datetime` (optional)   | الموعد النهائي لاستدعاء gRPC (وقت UTC)              |
| `cancellation_event` | `asyncio.Event` (optional) | حدث لإلغاء العملية                    |

**الاستخدام:**

```python
from datetime import datetime, timedelta, timezone

# الاستعلام عن عدة رموز
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ المخرجات — `TickValueWithSizeData`

| الحقل | النوع | نوع Python | الوصف |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | قائمة بمعلومات قيمة النقطة وحجمها لكل رمز |

**يحتوي كل كائن TickSizeSymbol على:**

| الحقل | النوع | نوع Python | الوصف |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | الفهرس ضمن مجموعة النتائج                              |
| `Name`                 | `string` | `str`       | اسم الرمز                                          |
| `TradeTickValue`       | `double` | `float`     | قيمة النقطة عند حساب الربح أو الخسارة                |
| `TradeTickValueProfit` | `double` | `float`     | قيمة النقطة لحساب الربح                    |
| `TradeTickValueLoss`   | `double` | `float`     | قيمة النقطة لحساب الخسارة                      |
| `TradeTickSize`        | `double` | `float`     | أدنى تغير في السعر (حجم النقطة)                     |
| `TradeContractSize`    | `double` | `float`     | حجم العقد (حجم اللوت، مثل 100000 للرمز EURUSD)    |

---

## 🧩 ملاحظات ونصائح

* **الاستعلام الدفعي:** استعلم عن عدة رموز في استدعاء واحد لتحسين الكفاءة.
* **قيمة النقطة:** قيمتها بعملة الحساب عند حدوث حركة سعرية بمقدار نقطة واحدة.
* **حجم العقد:** حجم اللوت القياسي الواحد (مثل 100000 وحدة للرمز EURUSD).
* **حساب الربح والخسارة:** استخدم قيمة النقطة وحجمها لحساب الربح أو الخسارة لكل نقطة سعرية أو نقطة تداول.
* **إعادة الاتصال التلقائي:** توجد حماية مدمجة من أخطاء gRPC المؤقتة.
* **يلزم الاتصال أولًا:** استدعِ `connect_by_host_port()` أو `connect_by_server_name()` قبل استخدام الطريقة.
* **سلامة التزامن:** يمكن استدعاء الطريقة بالتوازي من عدة مهام `asyncio` بأمان.

---

## 🔗 أمثلة الاستخدام

### 1) جلب قيم النقطة لعدة رموز

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.tick_value_with_size(
            symbols=symbols,
            deadline=deadline
        )

        for info in data.symbol_tick_size_infos:
            print(f"\n{info.Name}:")
            print(f"  قيمة التيك: ${info.TradeTickValue:.2f}")
            print(f"  حجم التيك: {info.TradeTickSize}")
            print(f"  حجم العقد: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) حساب الربح لكل نقطة

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """حساب الربح لكل نقطة للرمز والحجم المحددين"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # حساب الربح لكل نقطة (على افتراض أن النقطة تساوي 10 حركات سعرية في معظم الأزواج)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  الحجم: {lots} lots")
    print(f"  الربح لكل pip: ${profit_per_pip:.2f}")

    return profit_per_pip

# مثال الاستخدام:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) حساب متطلبات الهامش

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """حساب متطلبات الهامش للمركز"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # الهامش = (حجم العقد × عدد الlotsات × السعر) / الرافعة المالية
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"حساب الهامش لـ {symbol}:")
    print(f"  الحجم: {lots} lots")
    print(f"  السعر: {price}")
    print(f"  الرافعة: 1:{leverage}")
    print(f"  حجم العقد: {info.TradeContractSize:.0f}")
    print(f"  الهامش المطلوب: ${margin:.2f}")

    return margin

# مثال الاستخدام:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) جلب معلومات النقطة لأزواج العملات الرئيسية

```python
async def get_major_pairs_info(account: MT5Account):
    """جلب معلومات قيمة النقطة لأزواج العملات الرئيسية"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nمعلومات تيك الأزواج الرئيسية:")
    print(f"{'Symbol':<10} {'Tick Value':<12} {'Tick Size':<12} {'Contract Size':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# مثال الاستخدام:
await get_major_pairs_info(account)
```

### 5) حساب قيمة المركز

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """حساب القيمة الإجمالية للمركز"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # قيمة المركز = حجم العقد × عدد الlotsات × السعر
    position_value = info.TradeContractSize * lots * price

    result = {
        "symbol": symbol,
        "lots": lots,
        "price": price,
        "contract_size": info.TradeContractSize,
        "position_value": position_value,
        "tick_value": info.TradeTickValue,
        "tick_size": info.TradeTickSize
    }

    print(f"\nحساب قيمة المركز:")
    print(f"  الرمز: {symbol}")
    print(f"  الحجم: {lots} lots")
    print(f"  السعر: {price}")
    print(f"  حجم العقد: {info.TradeContractSize:.0f}")
    print(f"  قيمة المركز: ${position_value:,.2f}")

    return result

# مثال الاستخدام:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) مقارنة قيم النقطة بين الرموز

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """مقارنة قيم النقطة بين عدة رموز"""
    data = await account.tick_value_with_size(symbols=symbols)

    # الترتيب حسب قيمة النقطة
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nالرموز مرتبة حسب قيمة التيك:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} لكل تيك")

    return sorted_infos

# مثال الاستخدام:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) حساب مسافة وقف الخسارة

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """حساب أقصى مسافة لوقف الخسارة وفق الحد الأقصى للخسارة"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # حساب عدد النقاط المسموح بها
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nحساب وقف الخسارة لـ {symbol}:")
    print(f"  الحجم: {lots} lots")
    print(f"  أقصى خسارة: ${max_loss:.2f}")
    print(f"  الربح لكل pip: ${profit_per_pip:.2f}")
    print(f"  أقصى مسافة SL: {max_pips:.1f} pips")

    return max_pips

# مثال الاستخدام:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) التحقق من وجود الرموز

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """التحقق من صلاحية الرموز وتوفرها"""
    data = await account.tick_value_with_size(symbols=symbols)

    returned_symbols = {info.Name for info in data.symbol_tick_size_infos}
    requested_symbols = set(symbols)

    valid = list(returned_symbols)
    invalid = list(requested_symbols - returned_symbols)

    result = {
        "valid": valid,
        "invalid": invalid,
        "valid_count": len(valid),
        "invalid_count": len(invalid)
    }

    print(f"\nالتحقق من الرمز:")
    print(f"  رموز صالحة: {valid}")
    if invalid:
        print(f"  رموز غير صالحة: {invalid}")

    return result

# مثال الاستخدام:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## أنماط شائعة

### جلب قيمة النقطة لرمز واحد

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """جلب قيمة النقطة لرمز واحد"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### حساب المخاطر لكل مركز

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """حساب مقدار المخاطرة للمركز مع وقف الخسارة"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 راجع أيضًا

* [opened_orders](./opened_orders.md) — جلب المراكز المفتوحة حاليًا
* [positions_total](./positions_total.md) — جلب عدد المراكز المفتوحة



# التحقق من وجود رمز (`symbol_exist`)

> **الطلب:** التحقق مما إذا كان رمز بالاسم المحدد موجودًا على منصة التداول.

**معلومات API:**

- **واجهة المستوى المنخفض:** `MT5Account.symbol_exist(...)` (معرّفة في `package/MetaRpcMT5/mt5_account.py`)
- **خدمة gRPC:** `mt5_term_api.MarketInfo`
- **تعريف Proto:** `SymbolExist` (في `mt5-term-api-market-info.proto`)

### RPC

- **الخدمة:** `mt5_term_api.MarketInfo`
- **الطريقة:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
- **عميل المستوى المنخفض (مولّد):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## الأساسيات

- **ما هي؟** تتحقق من وجود الرمز وما إذا كان قياسيًا أم مخصصًا.
- **لماذا تُستخدم؟** للتحقق من أسماء الرموز قبل التداول أو طلب البيانات.
- **متى تُستخدم؟** استدعِها قبل التداول أو الاشتراك في بيانات الرمز.

---

## الغرض

استخدم هذه الطريقة للتحقق من الرموز:

- التحقق من وجود الرمز على المنصة.
- التمييز بين الرموز القياسية والمخصصة.
- التحقق من صحة إدخال المستخدم.
- تجنب الأخطاء عند طلب بيانات رمز غير موجود.
- التحقق من الرمز قبل التداول.

---

## شرح تفصيلي

لشرح خطوة بخطوة مع أمثلة، راجع:
**[symbol_exist — آلية العمل](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_exist_HOW.md)**

---

## توقيع الطريقة

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**رسالة الطلب:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**رسالة الرد:**

```protobuf
message SymbolExistReply {
  oneof response {
    SymbolExistData data = 1;
    Error error = 2;
  }
}

message SymbolExistData {
  bool exists = 1;
  bool is_custom = 2;
}
```

---

## معاملات الإدخال

| المعامل | النوع | الوصف |
|---|---|---|
| `symbol` | `str` (مطلوب) | اسم الرمز المطلوب التحقق منه |
| `deadline` | `datetime` (اختياري) | الموعد النهائي لاستدعاء gRPC، بتوقيت UTC |
| `cancellation_event` | `asyncio.Event` (اختياري) | حدث لإلغاء العملية |

---

## المخرجات — `SymbolExistData`

| الحقل | النوع | نوع Python | الوصف |
|---|---|---|---|
| `exists` | `bool` | `bool` | `True` إذا كان الرمز موجودًا |
| `is_custom` | `bool` | `bool` | `True` إذا كان الرمز مخصصًا وليس قياسيًا |

---

## ملاحظات ونصائح

- **إعادة الاتصال تلقائيًا:** تتضمن الطريقة حماية من أخطاء gRPC العابرة.
- **حساسية حالة الأحرف:** أسماء الرموز حساسة لحالة الأحرف.

---

## أمثلة الاستخدام

### 1) التحقق من وجود رمز

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD موجود ({symbol_type})")
    else:
        print("[ERROR] EURUSD غير موجود")
```

### 2) التحقق من الرمز قبل التداول

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """التحقق من وجود الرمز قبل التداول"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] الرمز {symbol} غير موجود")
        return False

    print(f"[OK] تم التحقق من الرمز {symbol}")
    return True

# مثال الاستخدام:
if await validate_symbol(account, "EURUSD"):
    # إرسال صفقة
    pass
```

### 3) التحقق من عدة رموز

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """التحقق من الرموز الموجودة"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # طباعة النتائج
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'exists' if exists else 'not found'}")

    return results

# مثال الاستخدام:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) تصفية الرموز الصالحة

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """استبعاد الرموز غير الموجودة"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(valid_symbols)} من {len(symbols)} رمز صالحة")
    return valid_symbols

# مثال الاستخدام:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) تحديد ما إذا كان الرمز مخصصًا

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """الحصول على نوع الرمز (قياسي أو مخصص أو غير موجود)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# مثال الاستخدام:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"نوع EURUSD: {symbol_type}")
```

---

## أنماط شائعة

### فحص سريع لوجود الرمز

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """فحص سريع للتحقق من وجود الرمز"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## انظر أيضًا

- [symbols_total](./symbols_total.md) — معرفة العدد الإجمالي للرموز
- [symbol_name](./symbol_name.md) — الحصول على اسم الرمز حسب الفهرس
- [symbol_select](./symbol_select.md) — إضافة رمز إلى Market Watch أو إزالته منها


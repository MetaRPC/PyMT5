# جلب الفارق السعري (`get_spread`)

> **طريقة MT5Sugar:** تعيد الفارق السعري الحالي (ASK - BID) بوحدات السعر.

**معلومات API:**

* **الطريقة:** `sugar.get_spread(symbol)`
* **القيمة المُعادة:** الفارق السعري من النوع `float` (بوحدات السعر، وليس بالنقاط pip)
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ الإدخال / الإخراج

| الإدخال | النوع | الوصف |
|-------|------|-------------|
| `symbol` | `Optional[str]` | رمز التداول (مثل "EURUSD"). يُستخدم default_symbol إذا لم تحدد قيمة |

| الإخراج | النوع | الوصف |
|--------|------|-------------|
| `spread` | `float` | الفارق السعري الحالي (ASK - BID) بوحدات السعر |

---

## 🏛️ الأساسيات

* **ما هو:** الفارق السعري = ASK - BID، وهو تكلفة الوسيط على كل صفقة.
* **لماذا تحتاج إليها:** لتقييم تكاليف التداول واختيار أوقات انخفاض الفارق السعري.
* **المعادلة:** الفارق بالنقاط = (ASK - BID) × 10000 (لزوج EURUSD).

---

## ⚡ آلية العمل الداخلية

```
MT5Sugar.get_spread(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**الحساب:** تحسب طبقة Sugar `tick.ask - tick.bid`

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## متى تستخدمها

**تحليل التكلفة** - افهم تكاليف التداول

**اختيار توقيت الصفقات** - اختر الفترات ذات الفارق السعري المنخفض

**مقارنة الوسطاء** - قارن تكاليف التنفيذ

**التداول السريع** - مهم للاستراتيجيات قصيرة الأجل

**حساب المخاطر** - احتسب الفارق السعري ضمن الربح/الخسارة

---

## 🔗 أمثلة الاستخدام

### 1) التحقق من الفارق السعري الحالي

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Convert to pips

print(f"EURUSD الفارق السعري: {spread:.5f}")
print(f"الفارق السعري (نقاط): {spread_pips:.1f}")
# الإخراج: الفارق السعري (pips): 1.2
```

---

### 2) انتظار انخفاض الفارق السعري قبل التداول

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"الفارق السعري مناسب: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"الفارق السعري مرتفع جدًا: {spread_pips:.1f} pips - جارٍ الانتظار")
```

---

### 3) حساب سعر التعادل

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# بعد الشراء بسعر ASK، يجب أن يرتفع السعر بمقدار الفارق للوصول إلى التعادل
breakeven = ask + spread

print(f"الدخول (ASK):  {ask:.5f}")
print(f"الفارق السعري:       {spread:.5f}")
print(f"التعادل:   {breakeven:.5f}")
print(f"الحركة المطلوبة:    {spread * 10000:.1f} pips لتحقيق الربح")
```

---

## الطرائق ذات الصلة

**طرائق الأسعار:**

* `get_bid()` - سعر BID
* `get_ask()` - سعر ASK
* `get_price_info()` - بيانات الأسعار كاملةً، بما فيها الفارق السعري
* `get_symbol_info()` - معلمات الرمز، بما فيها الفارق السعري المعتاد

**حساب يدوي:**

```python
# الطريقة returns this automatically:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# أو استخدم get_spread() مباشرةً:
spread = await sugar.get_spread("EURUSD")
```

---

## أخطاء شائعة

### 1) الخلط بين وحدات السعر ونقاط pip

```python
# خطأ:  spread is in وحدات السعر, not pips
spread = await sugar.get_spread("EURUSD")
print(f"الفارق السعري: {spread} pips")  # Wrong! Shows 0.00012, not 1.2

# صحيح:  convert to pips
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"الفارق السعري: {spread_pips:.1f} pips")
```

### 2) عدم احتساب الفارق السعري في حسابات الربح

```python
# خطأ:  ignoring spread
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Doesn't account for spread!

# صحيح:  spread already factored in
# عند الشراء بسعر ASK والبيع بسعر BID، تكون تكلفة الفارق محسوبة تلقائيًا
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Includes spread cost
```

---

## نصائح مفيدة

1. **يتغير حسب الوقت** — يزداد Spread عندما تنخفض السيولة، مثل أوقات صدور الأخبار أو عند افتتاح السوق وإغلاقه.

2. **كلما انخفض كان أفضل** — يتراوح Spread المعتاد لزوج EURUSD بين 0.5 و2 pip.

3. **تكلفة غير ظاهرة** — تدفع Spread عند فتح كل صفقة وإغلاقها.

4. **عائق أمام التداول السريع** — قد يجعل Spread المرتفع التداول قصير الأجل غير مربح.

5. **استخدم `get_price_info()`** — لجلب BID وASK والـSpread في استدعاء واحد

---

## 📚 انظر أيضًا

- [get_bid](get_bid.md) - جلب سعر BID
- [get_ask](get_ask.md) - جلب سعر ASK
- [get_price_info](get_price_info.md) - جلب BID وASK والفارق السعري معًا

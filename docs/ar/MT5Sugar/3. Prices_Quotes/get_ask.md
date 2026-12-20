# جلب سعر ASK (`get_ask`)

> **طريقة MT5Sugar:** تعيد سعر ASK الحالي لرمز التداول.

**معلومات API:**

* **الطريقة:** `sugar.get_ask(symbol)`
* **القيمة المُعادة:** سعر ASK من النوع `float`
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ الإدخال / الإخراج

| الإدخال | النوع | الوصف |
|-------|------|-------------|
| `symbol` | `Optional[str]` | رمز التداول (مثل "EURUSD"). يُستخدم default_symbol إذا لم تحدد قيمة |

| الإخراج | النوع | الوصف |
|--------|------|-------------|
| `ask` | `float` | سعر ASK الحالي |

---

## 🏛️ الأساسيات

* **ما هو:** سعر ASK هو السعر الذي تشتري به (لفتح صفقة شراء أو إغلاق صفقة بيع).
* **لماذا تحتاج إليها:** لفتح صفقات شراء وإغلاق صفقات بيع والتحقق من سعر التنفيذ.
* **تذكّر:** يكون ASK أكبر من BID دائمًا (وتتحمل تكلفة الفارق السعري).

---

## ⚡ آلية العمل الداخلية

```
MT5Sugar.get_ask(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## متى تستخدمها

**فتح صفقات شراء** - اشترِ بسعر ASK

**إغلاق صفقات البيع** - سعر الخروج من صفقات البيع

**حساب تكلفة الدخول** - ASK + الفارق السعري

**مراقبة الفارق السعري** - ASK - BID

**التحقق من الأمر** - تحقق من ملاءمة السعر

---

## 🔗 أمثلة الاستخدام

### 1) فتح صفقة شراء بسعر ASK الحالي

```python
ask = await sugar.get_ask("EURUSD")
print(f"فتح صفقة شراء بسعر ASK: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# تُفتح الصفقة بسعر ASK
```

---

### 2) حساب إجمالي تكلفة الدخول مع الفارق السعري

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"الفارق السعري: {spread:.5f}")
print(f"التكلفة:   ASK + الفارق السعري = {ask:.5f}")
```

---

### 3) انتظار سعر ASK مناسب

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"سعر مناسب! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## الطرائق ذات الصلة

**طرائق الأسعار:**

* `get_bid()` - سعر BID (سعر البيع)
* `get_spread()` - Spread in points
* `get_price_info()` - بيانات الأسعار كاملةً
* `wait_for_price()` - انتظار تحديث السعر

**العلاقات بين الأسعار:**
```python
# ASK هو السعر الذي تشتري به
ask = await sugar.get_ask("EURUSD")

# BID هو السعر الذي تبيع به
bid = await sugar.get_bid("EURUSD")

# صحيح دائمًا:
assert ask > bid
```

---

## أخطاء شائعة

### 1) استخدام ASK عندما تحتاج إلى BID

```python
# خطأ:  using ASK to close long
ask = await sugar.get_ask("EURUSD")
# تُغلق صفقات الشراء بسعر BID وليس ASK!

# صحيح:  close longs at BID
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) نسيان تكلفة الفارق السعري

```python
# خطأ:  not accounting for spread
ask = await sugar.get_ask("EURUSD")
# للتعادل، يجب أن يتحرك السعر بمقدار الفارق السعري!

# صحيح:  factor in spread
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"يلزم {spread_pips:.1f} pips لمجرد الوصول إلى التعادل")
```

---

## نصائح مفيدة

1. **يُستخدم ASK لفتح مراكز الشراء** — يكون الشراء بسعر ASK.

2. **استخدم ASK لإغلاق صفقات البيع** - الخروج من صفقة بيع بسعر ASK

3. **أعلى من BID دائمًا** - ASK = BID + spread

4. **الفارق السعري هو تكلفتك** - يجب تجاوز الفارق السعري لتحقيق الربح

5. **استخدم `get_price_info()`** — لجلب BID وASK معًا

---

## 📚 انظر أيضًا

- [get_bid](get_bid.md) - جلب سعر BID
- [get_spread](get_spread.md) - جلب الفارق بين سعري BID وASK
- [get_price_info](get_price_info.md) - جلب BID وASK والفارق السعري معًا

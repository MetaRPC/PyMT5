# جلب سعر BID (`get_bid`)

> **طريقة MT5Sugar:** تعيد سعر BID الحالي لرمز التداول.

**معلومات API:**

* **الطريقة:** `sugar.get_bid(symbol)`
* **القيمة المُعادة:** سعر BID من النوع `float`
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ الإدخال / الإخراج

| الإدخال | النوع | الوصف |
|-------|------|-------------|
| `symbol` | `Optional[str]` | رمز التداول (مثل "EURUSD"). يُستخدم default_symbol إذا لم تحدد قيمة |

| الإخراج | النوع | الوصف |
|--------|------|-------------|
| `bid` | `float` | سعر BID الحالي |

---

## 🏛️ الأساسيات

* **ما هو:** سعر BID هو السعر الذي تبيع به (لإغلاق صفقة شراء أو فتح صفقة بيع).
* **لماذا تحتاج إليها:** للتحقق من سعر السوق الحالي وحساب نقاط الدخول والخروج.
* **تذكّر:** يكون BID أقل من ASK دائمًا (الفارق السعري = ASK - BID).

---

## ⚡ آلية العمل الداخلية

```
MT5Sugar.get_bid(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**ما الذي يحدث:**

1. **Sugar الطبقة:** تتحقق من الرمز وتستخرج حقل bid من tick
2. **طبقة Service:** تعيد dataclass من النوع SymbolTick
3. **طبقة Account:** تجري استدعاء gRPC لجلب آخر tick
4. **النتيجة:** سعر BID الحالي

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## متى تستخدمها

**إغلاق صفقات الشراء** - بِع بسعر BID

**فتح صفقات بيع** - سعر دخول صفقات البيع

**مراقبة الأسعار** - تابع سعر السوق الحالي

**حساب الفارق السعري** - قارن BID بسعر ASK

**التحقق من الأمر** - تحقق من ملاءمة السعر

---

## 🔗 أمثلة الاستخدام

### 1) جلب سعر BID الحالي

```python
bid = await sugar.get_bid("EURUSD")
print(f"سعر BID لزوج EURUSD: {bid:.5f}")
# الإخراج: سعر BID لزوج EURUSD: 1.08530
```

---

### 2) التحقق من ملاءمة السعر قبل إغلاق صفقة شراء

```python
# لديك صفقة شراء بسعر 1.08000
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"تم بلوغ الهدف! الربح: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"بانتظار الهدف... الربح الحالي: {profit_pips:.1f} pips")
```

---

### 3) حساب الفارق السعري

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Convert to pips

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"الفارق السعري: {spread:.1f} pips")
```

---

## الطرائق ذات الصلة

**طرائق الأسعار:**

* `get_ask()` - سعر ASK (سعر الشراء)
* `get_spread()` - Spread in points
* `get_price_info()` - بيانات الأسعار كاملةً (BID, ASK, spread, time)
* `wait_for_price()` - انتظار تحديث السعر

**BID مقارنةً بـ ASK:**

```python
# BID هو السعر الذي تبيع به (لإغلاق مركز long أو فتح مركز short)
bid = await sugar.get_bid("EURUSD")

# ASK هو السعر الذي تشتري به (لفتح مركز long أو إغلاق مركز short)
ask = await sugar.get_ask("EURUSD")

# الفارق السعري = broker's commission
spread = ask - bid
```

---

## أخطاء شائعة

### 1) استخدام BID عندما تحتاج إلى ASK

```python
# خطأ:  using BID to مفتوح long position
bid = await sugar.get_bid("EURUSD")
# تُفتح صفقات الشراء بسعر ASK وليس BID!

# صحيح:  use ASK for مفتوحing longs
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) عدم تحديد الرمز

```python
# خطأ:  no default symbol set
sugar = MT5Sugar(service)  # No default_symbol
bid = await sugar.get_bid()  # ValueError!

# صحيح:  specify symbol or set default
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Works
# OR
bid = await sugar.get_bid("EURUSD")  # Always works
```

---

## نصائح مفيدة

1. **استخدم BID لإغلاق صفقات الشراء** - تبيع بسعر BID

2. **استخدم BID لفتح مراكز البيع** — يكون الدخول في صفقة بيع بسعر BID.

3. **أقل من ASK دائمًا** - BID + spread = ASK

4. **استخدم `get_price_info()`** — لجلب BID وASK وSpread دفعةً واحدة

5. **يتحدث في الوقت الفعلي** - يتغير السعر مع كل tick

---

## 📚 انظر أيضًا

- [get_ask](get_ask.md) - جلب سعر ASK
- [get_spread](get_spread.md) - جلب الفارق بين سعري BID وASK
- [get_price_info](get_price_info.md) - جلب BID وASK والفارق السعري معًا

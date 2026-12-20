# جلب الربح حسب الرمز (`get_profit_by_symbol`)

> **طريقة Sugar:** تعيد إجمالي الربح أو الخسارة غير المحققة لرمز محدد.

**معلومات API:**

* **الطريقة:** `sugar.get_profit_by_symbol(symbol)`
* **القيمة المعادة:** إجمالي الربح والخسارة العائمين للرمز بصيغة float
* **الطبقة:** HIGH (MT5Sugar)

---

## توقيع الطريقة

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

---

## 🔽 معاملات الإدخال

| المعامل | النوع | مطلوب | القيمة الافتراضية | الوصف |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | نعم | - | رمز التداول (مثل "EURUSD") |

---

## القيمة المعادة

| النوع | الوصف |
|------|-------------|
| `float` | إجمالي الربح والخسارة العائمين للرمز بعملة الحساب (الموجب ربح والسالب خسارة) |

---

## 🏛️ الأساسيات

**ما الذي تفعله:**

- تجمع الربح أو الخسارة لجميع مراكز الرمز المحدد
- تعيد إجمالي الربح والخسارة غير المحققين لذلك الرمز
- تعيد 0.0 إذا لم تكن هناك مراكز للرمز
- تُحسب بعملة الحساب

**السلوكيات الأساسية:**

- مطابقة الرمز حساسة لحالة الأحرف
- تشمل مراكز BUY وSELL
- تعيد 0.0 إذا لم توجد مراكز مطابقة
- تعيد الربح والخسارة العائمين (غير المحققين) فقط

---

## ⚡ ما يحدث داخليًا

```
MT5Sugar.get_ربح_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters by symbol
    ↓ sums pos.ربح where pos.symbol == symbol
    ↓ returns total
```

**تسلسل الاستدعاءات:**

1. تستدعي Sugar الطريقة Service.get_opened_orders()
2. تصفّي Sugar عناصر position_infos حسب الرمز
3. تجمع pos.ربح للمراكز المطابقة
4. تعيد المجموع الكلي (0.0 إذا لم توجد نتائج مطابقة)

**الملفات ذات الصلة:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## متى تستخدمها

**استخدم `get_profit_by_symbol()` في الحالات التالية:**

- تريد مراقبة أداء رمز محدد
- تريد إدارة المخاطر حسب الرمز
- تريد مقارنة الربحية بين الرموز
- تطبق استراتيجيات تركز على رمز معين

**لا تستخدمها في الحالات التالية:**

- تحتاج إلى إجمالي الربح لجميع الرموز (استخدم `get_total_profit()`)
- تحتاج إلى ربح مركز محدد (استخدم position.ربح)
- تحتاج إلى الربح المحقق (استخدم طرق السجل)

---

## 🔗 أمثلة

### المثال 1: حساب الربح والخسارة الأساسي حسب الرمز

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # احسب الربح لرمز EURUSD
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"ربح EURUSD: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"خسارة EURUSD: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD عند نقطة التعادل أو لا توجد مراكز")
```

### المثال 2: مقارنة أداء الرموز

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("أداء الرموز:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "ربح" if profit > 0 else "خسارة"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: لا توجد مراكز")
```

### المثال 3: حد خسارة خاص بالرمز

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # Close EURUSD if خسارة exceeds $50

    # افتح مراكز EURUSD
    await sugar.buy_market(symbol, volume=0.1)

    print(f"تجري مراقبة {symbol} للحد الأقصى للخسارة ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"الربح والخسارة لـ {symbol}: ${profit:.2f}")

        if profit <= max_loss:
            print(f"تم بلوغ الحد الأقصى للخسارة، جارٍ إغلاق جميع مراكز {symbol}")

            # أغلق جميع مراكز الرمز
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"أُغلق {closed} مركزًا على {symbol}")
            break

        await asyncio.sleep(5)
```

---

## الأخطاء الشائعة

**الخطأ 1: حساسية حالة الأحرف في الرمز**
```python
# خطأ: حالة الأحرف في الرمز مهمة
profit = await sugar.get_profit_by_symbol("eurusd")
# تعيد 0.0 إذا كان الرمز في المراكز هو "EURUSD"
```

**الحل:** استخدم الرموز بأحرف كبيرة
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**الخطأ 2: توقع None بدلًا من 0**
```python
# تعيد 0.0 عند عدم وجود مراكز، وليس None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # تُقيّم 0.0 على أنها False
    print("Have ربح/خسارة")
```

**الحل:** قارن القيمة صراحةً
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"الربح والخسارة لـ EURUSD: ${profit:.2f}")
else:
    print("EURUSD flat or لا توجد مراكز")
```

**الخطأ 3: عدم التحقق من وجود مراكز**
```python
# حساب ربح رمز لا توجد له مراكز
profit = await sugar.get_profit_by_symbol("XAUUSD")
# تعيد 0.0، ولا يمكن التمييز بين الحالتين التاليتين:
# 1. لا توجد مراكز
# 2. مراكز عند نقطة التعادل
```

**الحل:** تحقق من عدد المراكز أولًا
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"عدد مراكز XAUUSD ({count}): ${profit:.2f}")
else:
    print("لا توجد مراكز XAUUSD")
```

---

## نصائح احترافية

**النصيحة 1: اعثر على أفضل وأسوأ الرموز أداءً**
```python
# اجلب جميع رموز التداول
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# اعثر على أفضل رمز أداءً
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"الأفضل: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"الأسوأ: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**النصيحة 2: احسب التعرض والربح والخسارة للرمز**
```python
async def symbol_exposure(sugar, symbol):
    """اجمع معلومات كاملة عن التعرض للرمز."""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "ربح": profit
    }

# طريقة الاستخدام
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: عدد المراكز {exposure['count']}، "
      f"حجمها {exposure['volume']} lots، ${exposure['ربح']:.2f}")
```

**النصيحة 3: أغلق مراكز الرمز إذا كانت خاسرة**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Close positions for symbols with خسارة > threshold."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"أُغلق {closed} مركزًا على {symbol} (خسارة: ${profit:.2f})")
```

---

## 📚 انظر أيضًا

- [get_total_profit](get_total_profit.md) - إجمالي الربح لجميع الرموز
- [get_positions_by_symbol](get_positions_by_symbol.md) - جلب مراكز الرمز
- [count_open_positions](count_open_positions.md) - حساب عدد المراكز حسب الرمز
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - إغلاق جميع مراكز الرمز

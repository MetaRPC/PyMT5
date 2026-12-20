# כל הסמלים (`get_all_symbols`)

> **מתודת Sugar:** מחזירה רשימה מלאה של כל סמלי המסחר הזמינים.

**מידע על ה-API:**

* **מתודה:** `sugar.get_all_symbols()`
* **מחזירה:** רשימת שמות סמלים (מחרוזות)
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 פרמטרי קלט

אין פרמטרים.

---

## ערך מוחזר

| סוג | תיאור |
|------|-------------|
| `List[str]` | כל שמות הסמלים (למשל `["EURUSD", "GBPUSD", ...]`) |

---

## 🏛️ עיקרי הדברים

**מה היא עושה:**

- מביאה את כל הסמלים הזמינים אצל הברוקר
- שליפה באצווה עם עימוד (pagination)
- 100 סמלים לעמוד
- יעילה יותר משאילתות בודדות

**התנהגויות עיקריות:**

- מטפלת בעימוד אוטומטית
- כל הסמלים (לא רק «גלויים»)
- 100 סמלים לבקשה
- עלולה להחזיר מאות סמלים
- רק שמות — לא מידע מלא

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.get_all_symbols()
    ↓ לולאת עימוד (100 לעמוד)
    ↓ קוראת ל-
MT5Service.get_symbol_params_many(name_filter=None)
    ↓
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ מסוף MT5
```

**שרשרת הקריאות:**

1. Sugar מתחילה עימוד (עמוד=1, גודל=100)
2. Sugar קוראת ל-get_symbol_params_many ללא מסנן
3. מחלצת name מכל SymbolParams
4. ממשיכה עד שכל הסמלים נשלפו
5. מחזירה רשימה מלאה

---

## מתי להשתמש

**השתמשו ב-`get_all_symbols()` כש:**

- בונים בחירת סמל ב-UI
- סורקים את כל הסמלים להזדמנויות
- מאמתים רשימות סמלים
- גילוי מכשירים
- השלמה אוטומטית לשמות סמלים

**אל תשתמשו כש:**

- צריכים רק סמלים ידועים מראש
- מידע מלא על סמל (השתמשו ב-`get_symbol_info()`)
- בדיקה לסמל בודד (השתמשו ב-`is_symbol_available()`)

---

## 🔗 דוגמאות

### דוגמה 1: רשימת סמלים

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = await sugar.get_all_symbols()

    print(f"סה״כ סמלים: {len(symbols)}")
    print(f"10 ראשונים: {symbols[:10]}")
```

### דוגמה 2: זוגות מט״ח בלבד

```python
async def find_forex_pairs():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    all_symbols = await sugar.get_all_symbols()
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"זוגות מט״ח: {len(forex_pairs)}")
    print(forex_pairs)
```

### דוגמה 3: חיפוש סמלים

```python
async def search_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    all_symbols = await sugar.get_all_symbols()

    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"זהב: {gold_symbols}")

    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"זוגות EUR ({len(eur_pairs)}): {eur_pairs}")

    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"קריפטו: {crypto}")
```

---

## מלכודות נפוצות

**מלכודת 1: לא ממוין**
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**מלכודת 2: שליפה חוזרת בלי מטמון**
```python
for i in range(10):
    symbols = await sugar.get_all_symbols()
```

**פתרון:**
```python
symbols_cache = await sugar.get_all_symbols()
```

**מלכודת 3: לא כל הסמלים נסחרים**
```python
for symbol in symbols:
    is_available = await sugar.is_symbol_available(symbol)
    if is_available:
        pass
```

---

## טיפים למקצוענים

**טיפ 1: מטמון סמלים עם TTL**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**טיפ 2: קיבוץ לפי סוג**
```python
from collections import defaultdict

async def group_symbols_by_type():
    symbols = await sugar.get_all_symbols()
    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['מתכות'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['קריפטו'].append(symbol)
        elif len(symbol) == 6:
            groups['מט״ח'].append(symbol)
        else:
            groups['אחר'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} סמלים")
```

**טיפ 3: השלמה אוטומטית**
```python
async def autocomplete_symbol(prefix: str):
    all_symbols = await sugar.get_all_symbols()
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]
    return matches[:10]

matches = await autocomplete_symbol("EUR")
print(matches)
```

---

## 📚 ראו גם

- [get_symbol_info](get_symbol_info.md) — פרמטרים מלאים לסמל
- [is_symbol_available](is_symbol_available.md) — בדיקת קיום
- [get_symbol_digits](get_symbol_digits.md) — ספרות עשרוניות
# Отримання всіх символів (`get_all_symbols`)

> **Метод Sugar:** повертає повний список усіх доступних торгових символів.

**Інформація про API:**

* **Метод:** `sugar.get_all_symbols()`
* **Повертає:** список імен символів (рядки)
* **Шар:** HIGH (MT5Sugar)

---

## Сигнатура методу

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 Вхідні параметри

Параметри не потрібні.

---

## Значення, що повертається

| Тип | Опис |
|------|-------------|
| `List[str]` | Список імен усіх доступних символів (наприклад, ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ Основне

**Що робить:**

- Отримує повний список усіх символів, доступних у брокера
- Використовує оптимізоване пакетне отримання з пагінацією
- Повертає 100 символів на сторінку
- Ефективніше, ніж окремі запити символів

**Ключова поведінка:**

- Автоматично обробляє пагінацію
- Повертає ВСІ символи (не лише видимі)
- Отримує 100 символів за запит
- Може повертати сотні символів
- Повертає лише імена символів (не повну інформацію)

---

## ⚡ Під капотом

```
MT5Sugar.get_all_symbols()
    ↓ loops with pagination (100 per page)
    ↓ calls
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ calls
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts symbol names from SymbolParams
```

**Ланцюжок викликів:**

1. Sugar запускає цикл пагінації (page=1, size=100)
2. Sugar викликає Service.get_symbol_params_many() без фільтра
3. Service передає виклик до Account.symbol_params_many()
4. Account надсилає gRPC-запит до термінала
5. Sugar витягує name з кожного SymbolParams
6. Продовжує пагінацію, доки не отримає всі символи
7. Повертає повний список імен символів

**Пов'язані файли:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Коли використовувати

**Використовуйте `get_all_symbols()`, коли:**

- Будуєте UI вибору символів
- Скануєте всі символи в пошуках можливостей
- Перевіряєте списки символів
- Досліджуєте доступні інструменти
- Реалізуєте автозаповнення символів

**Не використовуйте, коли:**

- Потрібні лише конкретні символи (задайте їх жорстко)
- Потрібні лише forex-пари (використовуйте фільтрований підхід)
- Потрібна повна інформація про символ (використовуйте `get_symbol_info()`)
- Перевіряєте, чи існує один символ (використовуйте `is_symbol_available()`)

---

## 🔗 Приклади

### Приклад 1: список усіх доступних символів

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

    # Отримуємо всі символи
    symbols = await sugar.get_all_symbols()

    print(f"Усього доступних символів: {len(symbols)}")
    print(f"Перші 10 символів: {symbols[:10]}")

# Вивід:
# Усього доступних символів: 358
# Перші 10 символів: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### Приклад 2: пошук лише forex-пар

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

    # Отримуємо всі символи
    all_symbols = await sugar.get_all_symbols()

    # Поширені коди валют forex
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # Фільтруємо forex-пари (обидві валюти у поширеному списку)
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"Forex-пари: {len(forex_pairs)}")
    print(forex_pairs)

# Вивід:
# Forex-пари: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### Приклад 3: пошук конкретних символів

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

    # Отримуємо всі символи
    all_symbols = await sugar.get_all_symbols()

    # Знаходимо символи золота
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"Символи золота: {gold_symbols}")

    # Знаходимо пари EUR
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"Пари EUR ({len(eur_pairs)}): {eur_pairs}")

    # Знаходимо крипто
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"Крипто: {crypto}")
```

---

## Типові помилки

**Помилка 1: очікування відсортованих результатів**
```python
# Символи можуть бути не в алфавітному порядку
symbols = await sugar.get_all_symbols()
# Порядок залежить від відповіді брокера
```

**Рішення:** сортуйте вручну за потреби
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**Помилка 2: не кешувати результати**
```python
# Повторне отримання всіх символів повільне
for i in range(10):
    symbols = await sugar.get_all_symbols()  # Повільно!
    # Робимо щось із символами
```

**Рішення:** кешуйте список
```python
# Отримуємо один раз
symbols_cache = await sugar.get_all_symbols()

# Використовуємо кешований список
for i in range(10):
    # Використовуємо symbols_cache
    pass
```

**Помилка 3: припущення, що всі символи торгові**
```python
# Не всі символи можуть бути доступні для торгівлі зараз
symbols = await sugar.get_all_symbols()

# Деякі можуть бути вимкнені або обмежені
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # Може не вдатися!
```

**Рішення:** спочатку перевіряйте, чи символ доступний для торгівлі
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # Перевіряємо доступність
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # Тепер торгувати безпечно
        pass
```

---

## Корисні поради

**Порада 1: кешуйте символи з TTL**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """Отримує символи з кешем на 1 годину."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# Використання
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**Порада 2: групуйте символи за типом**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """Групує символи за категоріями."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Metals'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Crypto'].append(symbol)
        elif len(symbol) == 6:  # Імовірно forex
            groups['Forex'].append(symbol)
        else:
            groups['Other'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} символів")
```

**Порада 3: створіть автозаповнення символів**
```python
async def autocomplete_symbol(prefix: str):
    """Автозаповнення імен символів."""
    all_symbols = await sugar.get_all_symbols()

    # Знаходимо збіги
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # Повертаємо 10 найкращих збігів

# Використання
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 Дивіться також

- [get_symbol_info](get_symbol_info.md) - отримати повні параметри символу
- [is_symbol_available](is_symbol_available.md) - перевірити, чи існує символ
- [get_symbol_digits](get_symbol_digits.md) - отримати кількість десяткових знаків для символу

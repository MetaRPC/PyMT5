# Довідник кодів повернення MT5 (RetCodes) — Python

## 🛡️ Що таке RetCode?

**RetCode** (код повернення) — це код стану, який термінал MT5 повертає після виконання торгової операції. Код вказує на успіх або причину невдачі.

RetCodes **з'являються лише в торгових методах**, оскільки лише торгові операції проходять через брокера та можуть бути відхилені з різних причин (недостатня маржа, недійсна ціна, закритий ринок тощо).

### Швидкий приклад: правильна обробка RetCode

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# Розмістити ордер
result = await service.place_order(request)

# ✅ ЗАВЖДИ перевіряйте returned_code явно
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ Угоду успішно виконано! Order #{result.order}")
else:
    print(f"✗ Угода не вдалася: {get_retcode_message(result.returned_code)}")
    # Приклад: "Insufficient funds" (10019) або "Market closed" (10018)
```

**Ключовий момент:** відсутність винятку = API спрацював, але **перевірте RetCode**, щоб дізнатися, чи **вдалася угода**.

---

## Джерело RetCode

RetCodes — це **стандартні коди MQL5**, визначені в офіційній документації MetaQuotes:

**Документація MQL5**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

Ці коди:

- **Уніфіковані для всіх мов** (C#, Python, Java, Node.js, Go, PHP)
- **Уніфіковані з терміналом MT5** — повертаються безпосередньо з торгового сервера
- **Визначені в protobuf** — повертаються як поле `uint32` `returned_code` у структурах торгових результатів
- **Доступні як константи Python** — визначені в `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 Де RetCode використовується в API?

RetCode повертається в **усіх торгових операціях**, що змінюють позиції або ордери:

### 1. OrderSend (відкриття ордерів)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Використання Sugar API
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] Ордер відкрито: #{ticket}")
except ApiError as e:
    # Перевірити, чи це торгова помилка з RetCode
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"Опис: {e.mql_error_trade_description()}")

# Використання Service API (середній рівень)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Ордер відкрито! Ticket: {result.order}")
else:
    print(f"[X] Ордер не вдався: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (зміна SL/TP)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Використання Sugar API
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP успішно змінено")
except ApiError as e:
    print(f"[X] Зміна не вдалася: {e.mql_error_trade_description()}")

# Використання Service API
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP успішно змінено")
else:
    print(f"[X] Зміна не вдалася: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (закриття позицій)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Використання Sugar API
try:
    await sugar.close_position(ticket)
    print("[OK] Позицію закрито")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Позицію вже закрито")
    else:
        print(f"[X] Закриття не вдалося: {e}")

# Використання Service API
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] Позицію закрито")
```

---

## 👁️ Чому RetCode лише в торгових методах?

**Інформаційні методи** (отримання цін, символів, балансу) **НЕ повертають RetCode**, тому що:

- Вони не проходять через брокера
- Їх не можна «відхилити» — або дані існують, або виникає gRPC-помилка
- Вони працюють з локальними даними терміналу

**Торгові методи** повертають RetCode, тому що:

- Запит надсилається брокеру через торговий сервер
- Брокер перевіряє: маржу, правила символу, торгові години, ліміти
- Брокер може відхилити запит з десятків причин
- Кожна причина має власний унікальний код

---

## Повний список RetCode

### Коди успіху

| Код | Константа Python | Опис | Коли повертається |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **Запит успішно завершено** | Ринковий ордер відкрито/закрито |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **Часткове виконання** | Виконано лише частину обсягу |
| **10008** | `TRADE_RETCODE_PLACED` | **Відкладений ордер розміщено** | Розміщено Limit/Stop-ордер |

### Коди requote (рекомендовано повторити)

| Код | Константа Python | Опис | Дія |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | Ціна змінилася, повторіть запит |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **Ціна змінилася** | Схоже на requote, повторіть |

**Допоміжна функція:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Повторити з оновленою ціною
    pass
```

### ⚠️ Помилки валідації запиту

| Код | Константа Python | Опис | Поширена причина |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **Недійсний запит** | Некоректні параметри |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **Недійсний обсяг** | Volume < MinVolume або > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **Недійсна ціна** | Ціна не відповідає правилам символу |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **Недійсні stops** | SL/TP занадто близько до ціни (перевірте StopLevel) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **Недійсний термін дії** | Некоректний час закінчення |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **Недійсний тип виконання ордера** | Тип виконання не дозволено |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **Недійсний тип ордера** | Тип ордера заборонено для символу |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **Недійсний обсяг закриття** | Обсяг закриття перевищує обсяг позиції |

### 🚫 Торгові обмеження

| Код | Константа Python | Опис | Причина |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **Торгівлю вимкнено** | Торгівлю для символу вимкнено |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **Ринок закрито** | Поза торговими годинами |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **Автоторгівлю вимкнено сервером** | Сервер вимкнув автоторгівлю |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **Автоторгівлю вимкнено клієнтом** | Термінал вимкнув автоторгівлю |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **Лише реальні рахунки** | Дія недоступна на demo |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **Дозволено лише довгі позиції** | Короткі позиції заборонено |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **Дозволено лише короткі позиції** | Довгі позиції заборонено |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **Дозволено лише закриття позицій** | Відкриття нових позицій заборонено |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **Закриття позиції лише за правилом FIFO** | Застосовується правило FIFO |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **Протилежні позиції заборонено** | Хеджування вимкнено |

### 💰 Ліміти ресурсів

| Код | Константа Python | Опис | Рішення |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **Недостатньо коштів** | Перевірте вільну маржу |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **Ліміт відкладених ордерів** | Закрийте деякі відкладені ордери |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Ліміт обсягу** | Зменшіть обсяг позиції |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **Ліміт позицій** | Закрийте деякі позиції |

### 🔄 Технічні проблеми (можна повторити)

| Код | Константа Python | Опис | Можна повторити |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **Помилка обробки** | Ні |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **Тайм-аут запиту** | Так |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **Немає котирувань** | Так |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **Обмеження частоти** | Так (із затримкою) |
| **10028** | `TRADE_RETCODE_LOCKED` | **Запит заблоковано для обробки** | Так |
| **10029** | `TRADE_RETCODE_FROZEN` | **Ордер або позицію заморожено** | Так |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **Немає з'єднання** | Так |

**Допоміжна функція:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # Безпечно повторювати з експоненційною затримкою
    await asyncio.sleep(2)
    # Повторити операцію...
```

### Керування станом

| Код | Константа Python | Опис | Значення |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **Стан ордера змінився** | Ордер уже змінено/закрито |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **Немає змін** | Нові параметри = поточні параметри |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **Позицію закрито** | Позиція не існує |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **Існує ордер на закриття** | Не можна закрити більше, ніж обсяг позиції |

### ❌ Коди відхилення

| Код | Константа Python | Опис | Причина |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **Запит відхилено** | Брокер відхилив |
| **10007** | `TRADE_RETCODE_CANCEL` | **Запит скасовано** | Скасовано трейдером |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **Активацію відкладеного ордера відхилено** | Активацію відхилено та скасовано |

---

## Централізований обробник помилок (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5 надає централізований модуль обробки помилок**, що спрощує роботу з RetCodes.

Замість того, щоб вручну перевіряти коди повернення та писати власні повідомлення про помилки, ви можете використовувати вбудовані допоміжні функції з `package/MetaRpcMT5/helpers/errors.py`:

### Що всередині

Модуль містить:

- **Усі константи RetCode** (напр., `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- **Допоміжні функції** для перевірки кодів повернення (`is_retcode_success`, `is_retcode_requote` тощо)

- **Зрозумілі людині повідомлення про помилки** для всіх RetCodes

- **Готову логіку обробки помилок** для поширених сценаріїв

### Навіщо його використовувати?

✅ **Жодних магічних чисел** — використовуйте іменовані константи замість `10009`, `10019`

✅ **Автоматичні описи помилок** — отримуйте зрозумілі людині повідомлення для будь-якого RetCode

✅ **Розумна категоризація** — легко визначайте requotes, помилки, які можна повторити, тощо

✅ **Узгоджена обробка помилок** — використовуйте ту саму логіку в усьому проєкті

### Коли явно перевіряти RetCode

**КРИТИЧНО:** ви **МАЄТЕ явно перевіряти** `returned_code` після кожної торгової операції:

```python
# ❌ НЕПРАВИЛЬНО — ловити лише винятки НЕДОСТАТНЬО!
try:
    result = await service.place_order(request)
    print(f"Ордер розміщено: {result.order}")  # ← Це не означає успіх!
except ApiError as e:
    print(f"Помилка: {e}")

# ✅ ПРАВИЛЬНО — завжди перевіряйте returned_code
try:
    result = await service.place_order(request)

    # ОБОВ'ЯЗКОВО перевіряйте RetCode явно
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Ордер розміщено: {result.order}")
    else:
        print(f"✗ Ордер не вдався: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"Помилка API: {e}")
```

**Чому?** Тому що:

- Відсутність винятку означає, що **виклик API вдався** (з'єднання в нормі, термінал відповів)

- Але це **НЕ** означає, що **угода вдалася** (брокер міг її відхилити)

- Потрібно перевірити `returned_code`, щоб дізнатися **фактичний результат угоди**

---

## Допоміжні функції Python

Модуль `package/MetaRpcMT5/helpers/errors.py` надає допоміжні функції для роботи з RetCodes:

### is_retcode_success()

Перевіряє, чи RetCode вказує на успішне виконання угоди.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# Використання
if is_retcode_success(result.returned_code):
    print("Угоду успішно виконано!")

# Повертає True лише для retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

Перевіряє, чи RetCode вказує на зміну ціни (requote) — безпечно повторити одразу.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# Використання
if is_retcode_requote(result.returned_code):
    print("Ціна змінилася, повторюю...")
    # Повторити з оновленою ціною

# Повертає True для 10004 або 10020
```

### is_retcode_retryable()

Перевіряє, чи RetCode вказує на тимчасову помилку — безпечно повторити із затримкою.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# Використання
if is_retcode_retryable(result.returned_code):
    # Ці помилки тимчасові, повторіть із затримкою
    await asyncio.sleep(2)
    # Повторити операцію

# Повертає True для: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

Повертає зрозумілий людині опис для будь-якого RetCode.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# Використання
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Помилка: {get_retcode_message(result.returned_code)}")

# Повертає зрозумілий людині опис для будь-якого RetCode
```

### check_retcode()

Друкує відформатоване повідомлення з підказками та повертає `True` у разі успіху.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# Використання
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"Ticket ордера: {result.order}")

# Друкує відформатоване повідомлення та корисні підказки для поширених помилок
```

---

## Приклади використання

### Приклад 1: базове розміщення ордера з перевіркою RetCode

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

async def main():
    # Створити екземпляр MT5Account
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # Підключитися до сервера MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Створити service і sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Розмістити ринковий ордер на купівлю
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Ринковий ордер
        )

        result = await service.place_order(request)

        # Перевірити RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Ордер успішно відкрито!")
            print(f"   Ticket: #{result.order}")
            print(f"   Обсяг: {result.volume:.2f} lots")
            print(f"   Ціна: {result.price:.5f}")
        else:
            print(f"[X] Ордер не вдався!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   Опис: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### Приклад 2: обробка поширених помилок (інструкція if/elif)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_NO_MONEY,
    TRADE_RETCODE_MARKET_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    TRADE_RETCODE_INVALID_VOLUME,
    TRADE_RETCODE_REQUOTE,
    TRADE_RETCODE_PRICE_CHANGED
)
import asyncio

try:
    ticket = await sugar.buy_market("GBPUSD", 0.5)
    print(f"[OK] Ордер #{ticket} відкрито")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] Недостатньо коштів!")
        print("   Рішення: зменшіть обсяг або додайте маржу")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] Ринок закрито")
        print("   Рішення: спробуйте в торгові години")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP занадто близько до ринкової ціни")
        print("   Рішення: збільшіть відстань (перевірте StopLevel)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] Недійсний обсяг")
        # Отримати ліміти символу
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Мін: {symbol_info.volume_min:.2f}, "
              f"Макс: {symbol_info.volume_max:.2f}, "
              f"Крок: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] Ціна змінилася, повторюю...")
        await asyncio.sleep(0.1)
        # Повторити ордер

    else:
        print(f"[X] Помилка: {e.mql_error_trade_description()}")
```

### Приклад 3: логіка повтору для тимчасових помилок

```python
import asyncio
from MetaRpcMT5.helpers.errors import (
    ApiError,
    is_retcode_requote,
    is_retcode_retryable
)

async def place_order_with_retry(
    sugar,
    symbol: str,
    volume: float,
    max_retries: int = 3
):
    """Розмістити ордер з автоматичною логікою повтору."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # Успіх
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote — повторити одразу
            if is_retcode_requote(retcode):
                print(f"Requote на спробі {attempt}, повторюю...")
                await asyncio.sleep(0.1)
                continue

            # Помилка, яку можна повторити — експоненційна затримка
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1с, 2с, 3с
                print(f"Тимчасова помилка на спробі {attempt}, "
                      f"очікування {wait_time}с...")
                await asyncio.sleep(wait_time)
                continue

            # Постійна помилка — припинити повтори
            raise RuntimeError(
                f"Постійна помилка: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # Інша помилка (мережа тощо)
            raise

    raise RuntimeError(f"Не вдалося після {max_retries} спроб")

# Використання
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Ордер розміщено: #{ticket}")
except Exception as e:
    print(f"Не вдалося розмістити ордер: {e}")
```

### Приклад 4: використання check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode друкує відформатоване повідомлення та повертає True у разі успіху
if check_retcode(result.returned_code, "Order placement"):
    print(f"Ticket ордера: {result.order}")

# Вивід у разі успіху:
#   [OK] Order placement successful (RetCode: 10009)

# Вивід у разі невдачі (напр., ринок закрито):
#   [FAIL] Order placement failed (RetCode: 10018)
#      Market is closed
#      Hint: Market is closed - check trading hours
```

### Приклад 5: зміна SL/TP з валідацією

```python
from MetaRpcMT5.helpers.errors import (
    TRADE_RETCODE_DONE,
    TRADE_RETCODE_NO_CHANGES,
    TRADE_RETCODE_POSITION_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    get_retcode_message
)

try:
    await sugar.modify_position_sltp(123456, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP успішно оновлено")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] Нові SL/TP збігаються з поточними — дію не виконано")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Позицію вже закрито через SL/TP або вручну")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] Недійсна відстань SL/TP")
        # Отримати рівень стопів символу
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   Мінімальна відстань: {symbol_info.spread} points")

    else:
        print(f"[X] Зміна не вдалася: {get_retcode_message(retcode)}")
```

---

## Найкращі практики

### РОБІТЬ:

1. **Завжди перевіряйте returned_code** після торгових операцій
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # Успіх
       pass
   ```

2. **Використовуйте допоміжні функції** для чистішого коду
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **Повторюйте requotes** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # Повторити з оновленою ціною
       pass
   ```

4. **Перевіряйте маржу перед торгівлею**, щоб уникнути 10019
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Недостатня маржа!")
   ```

### ❌ НЕ РОБІТЬ:

1. **Не ігноруйте returned_code** — ловити лише винятки НЕДОСТАТНЬО!
   ```python
   # ❌ НЕПРАВИЛЬНО — небезпечно! Це виглядає як успіх, але угода могла не вдатися!
   try:
       result = await service.place_order(request)
       print(f"Order: {result.order}")  # ← НІ! Це може бути 0, якщо угода не вдалася
       # Відсутність перевірки RetCode = тихі збої!
   except ApiError:
       pass

   # ✅ ПРАВИЛЬНО — завжди перевіряйте returned_code
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # Тепер ми ЗНАЄМО, що угода вдалася
           print(f"Order: {result.order}")
       else:
           # Угода не вдалася — обробіть помилку
           print(f"Не вдалося: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # Обробити помилку API/з'єднання
       print(f"Помилка API: {e}")
   ```

2. **Не використовуйте магічні числа** — використовуйте константи
   ```python
   # НЕПРАВИЛЬНО:
   if retcode == 10009: ...

   # ПРАВИЛЬНО:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **Не повторюйте постійні помилки** (недостатня маржа, ринок закрито)
   ```python
   # Використовуйте is_retcode_retryable() для перевірки
   if is_retcode_retryable(retcode):
       # Безпечно повторити
       pass
   ```

4. **Не припускайте, що відсутність винятку = успіх**
   ```python
   # Потрібно перевіряти і виняток, І RetCode
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Угода не вдалася: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # Обробити помилку
       pass
   ```

---

## ℹ️ Таблиця швидкого довідника

| Категорія | RetCodes | Дія |
|----------|----------|--------|
| **Успіх** | 10008, 10009, 10010 | Продовжуйте як зазвичай |
| **Requote** | 10004, 10020 | Повторіть одразу |
| **Тимчасові** | 10012, 10021, 10024, 10028, 10029, 10031 | Повторіть із затримкою |
| **Валідація** | 10013-10016, 10022, 10030, 10035, 10038 | Виправте параметри |
| **Обмеження** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | Перевірте торгові умови |
| **Ліміти** | 10019, 10033, 10034, 10040 | Зменшіть обсяг/позиції |
| **Стан** | 10023, 10025, 10036, 10039 | Перевірте поточний стан |
| **Відхилення** | 10006, 10007, 10041 | Перевірте запит |
| **Технічні** | 10011 | Зверніться до підтримки |

---

## Довідник констант

Усі константи RetCode визначені в `package/MetaRpcMT5/helpers/errors.py`:

```python
# Коди успіху
TRADE_RETCODE_SUCCESS = 0           # Успіх (загальний, рідко використовується — краще DONE)
TRADE_RETCODE_DONE = 10009          # Запит успішно завершено
TRADE_RETCODE_DONE_PARTIAL = 10010  # Виконано лише частину запиту
TRADE_RETCODE_PLACED = 10008        # Ордер розміщено (відкладений ордер активовано)

# Коди requote
TRADE_RETCODE_REQUOTE = 10004       # Requote (ціна змінилася, потрібно повторити)
TRADE_RETCODE_PRICE_CHANGED = 10020 # Ціни змінилися (те саме, що requote)

# Коди відхилення запиту
TRADE_RETCODE_REJECT = 10006        # Запит відхилено сервером
TRADE_RETCODE_CANCEL = 10007        # Запит скасовано трейдером
TRADE_RETCODE_INVALID_REQUEST = 10013       # Недійсний запит
TRADE_RETCODE_INVALID_VOLUME = 10014        # Недійсний обсяг у запиті
TRADE_RETCODE_INVALID_PRICE = 10015         # Недійсна ціна у запиті
TRADE_RETCODE_INVALID_STOPS = 10016         # Недійсні stops (SL/TP занадто близько до ціни)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # Недійсна дата закінчення ордера
TRADE_RETCODE_INVALID_FILL = 10030          # Недійсний тип виконання ордера
TRADE_RETCODE_INVALID_ORDER = 10035         # Некоректний або заборонений тип ордера
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # Недійсний обсяг закриття

# Псевдонім для зворотної сумісності
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# Коди торгових обмежень
TRADE_RETCODE_TRADE_DISABLED = 10017    # Торгівлю вимкнено
TRADE_RETCODE_MARKET_CLOSED = 10018     # Ринок закрито
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # Автоторгівлю вимкнено сервером
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # Автоторгівлю вимкнено клієнтським терміналом
TRADE_RETCODE_ONLY_REAL = 10032         # Операція дозволена лише для реальних рахунків
TRADE_RETCODE_LONG_ONLY = 10042         # Дозволено лише довгі позиції
TRADE_RETCODE_SHORT_ONLY = 10043        # Дозволено лише короткі позиції
TRADE_RETCODE_CLOSE_ONLY = 10044        # Дозволено лише операції закриття позицій
TRADE_RETCODE_FIFO_CLOSE = 10045        # Закриття позиції лише за правилом FIFO
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # Протилежні позиції заборонено (хеджування вимкнено)

# Коди лімітів ресурсів
TRADE_RETCODE_NO_MONEY = 10019          # Недостатньо коштів (недостатня маржа)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # Кількість відкладених ордерів досягла ліміту
TRADE_RETCODE_LIMIT_VOLUME = 10034      # Обсяг ордерів і позицій досяг ліміту
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # Кількість відкритих позицій досягла ліміту

# Коди технічних проблем
TRADE_RETCODE_ERROR = 10011             # Помилка обробки запиту
TRADE_RETCODE_TIMEOUT = 10012           # Запит скасовано через тайм-аут
TRADE_RETCODE_NO_QUOTES = 10021         # Немає котирувань для обробки запиту
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # Занадто часті запити
TRADE_RETCODE_LOCKED = 10028            # Запит заблоковано для обробки
TRADE_RETCODE_FROZEN = 10029            # Ордер або позицію заморожено
TRADE_RETCODE_NO_CONNECTION = 10031     # Немає з'єднання з торговим сервером

# Псевдоніми для зворотної сумісності
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# Коди керування станом
TRADE_RETCODE_ORDER_CHANGED = 10023     # Стан ордера змінився під час запиту
TRADE_RETCODE_NO_CHANGES = 10025        # Немає змін у запиті
TRADE_RETCODE_POSITION_CLOSED = 10036   # Позицію із зазначеним ID уже закрито
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # Для позиції вже існує ордер на закриття
TRADE_RETCODE_REJECT_CANCEL = 10041     # Активацію відкладеного ордера відхилено та скасовано
```


## Невідомий результат угоди (збій транспорту)

Торговий виклик — `order_send`, `order_modify`, `order_close` — може зазнати невдачі на рівні **транспорту** (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` або `INTERNAL`) **після того, як запит, можливо, вже досяг терміналу**. Повторне надсилання могло б розмістити **дубльовану** угоду, тому SDK **не** повторює його автоматично — натомість він викидає `TradeOutcomeUnknownError`. Неторгові (тільки для читання) виклики все одно повторюються/перепідключаються прозоро.

`TradeOutcomeUnknownError` є водночас `ApiError` (його `error_code` — `"TRADE_OUTCOME_UNKNOWN"`) і `grpc.aio.AioRpcError`, чиї `code()` / `details()` несуть початковий транспортний статус, тому його перехоплюють і `except ApiError`, і `except grpc.RpcError`. Його атрибут `operation` називає виклик, що зазнав невдачі.

**Не надсилайте повторно наосліп.** Ордер міг виконатися, а міг і ні. Спершу звірте з реальним станом (`order_history`, `opened_orders`) і надсилайте повторно, лише якщо підтвердите, що угода не пройшла.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Транспорт зазнав збою ПІСЛЯ того, як запит, можливо, досяг терміналу — НЕ надсилайте повторно.
    # Звірте з order_history / opened_orders перед будь-яким повтором.
    print(f"Невідомий результат для {e.operation}: {e.code()} {e.details()}")
```

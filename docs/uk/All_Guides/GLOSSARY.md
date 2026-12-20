# Глосарій PyMT5

> Специфічні для проєкту терміни та концепції. Цей глосарій охоплює архітектуру PyMT5, її компоненти та термінологію автоматизації торгівлі, що вживається в усій кодовій базі.

---

## 🏗️ Архітектурні терміни

### Трирівнева архітектура

Основний патерн проєктування PyMT5 із трьома рівнями абстракції:

- **Рівень 1 (MT5Account):** низькорівнева gRPC-комунікація з терміналом MT5
- **Рівень 2 (MT5Service):** методи-wrappers із dataclasses і типами Python
- **Рівень 3 (MT5Sugar):** високорівневі зручні методи з готовими патернами

---

### MT5Account

**🔹 Рівень 1 — низькорівневий API**

Базовий шар, що надає прямий доступ до терміналу MT5 через протокол gRPC.

**Ключові характеристики:**

- Прямі gRPC-виклики до терміналу MT5
- Вбудована стійкість з'єднання з автоматичним перепідключенням
- Працює з protobuf-об'єктами Request/Response
- Повний контроль, максимальна складність
- **43 асинхронні методи**, що охоплюють усі операції MT5
- Повертає protobuf-об'єкти Data
- Автоматичне перепідключення з експоненційною затримкою
- Керування сесією з відстеженням за UUID

**Коли використовувати:** досвідчені користувачі, яким потрібен детальний контроль, власні інтеграції, створення власних wrappers.

**Розташування:** `package/MetaRpcMT5/mt5_account.py` (~1900 рядків) — клас, що експортується `MetaRpcMT5`

**Документація:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 Рівень 2 — API wrappers**

Проміжний шар, що надає спрощені сигнатури методів без складності proto.

**Ключові характеристики:**

- Повертає чисті типи Python (float, int, str, datetime)
- Автоматично розпаковує protobuf-wrappers .data
- Конвертує Timestamp в об'єкти datetime
- Конвертація типів (proto у примітиви/dataclasses Python)
- Спрощені імена методів
- Без автонормалізації (точність контролюєте ви)
- **37 методів** для типових сценаріїв
- Головне призначення: архітектурний проміжний шар для MT5Sugar

**Розподіл цінності:**

- ✅ **11 методів ВИСОКОЇ/ДУЖЕ ВИСОКОЇ цінності** — агрегують кілька RPC-викликів, складне розпакування protobuf, конвертації datetime

- ⚪ **25 методів ЖОДНОЇ/НИЗЬКОЇ цінності** — прямий прохід або просте витягання одного поля

**Коли використовувати:** побудова власних стратегій, яким потрібно більше контролю, ніж у Sugar, але менше складності, ніж у MT5Account.

**Розташування:** `src/pymt5/mt5_service.py` (1200+ рядків)

**Документація:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 Рівень 3 — API зручності**

Високорівневий API для типових торгових операцій.

**Ключові характеристики:**

- Властивості для миттєвого доступу (`await sugar.balance`)
- Підтримка контекстного менеджера (`async with MT5Sugar(service) as sugar`)
- Enums замість магічних чисел (`Period.TODAY`, `OrderType.BUY`)
- Уніфіковані методи з розумними значеннями за замовчуванням
- Операції в один рядок
- Підказки типів усюди
- Найпростіший API, обробляє граничні випадки
- **Найкраща відправна точка** для 95% сценаріїв
- **62 методи + 7 властивостей = 69 загалом**

**Ключові можливості:**

- `buy_market(symbol, volume)` — один рядок для відкриття позиції
- `calculate_position_size(symbol, risk_percent, sl_pips)` — автоматичний розрахунок обсягу за ризиком
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` — відкриття з SL/TP у pips
- `get_balance()`, `get_equity()` — асинхронні методи для інформації про рахунок
- `close_all_positions()` — аварійний вихід

**Коли використовувати:** швидка розробка, прототипування, прості стратегії, швидкі скрипти.

**Розташування:** `src/pymt5/mt5_sugar.py` (2100+ рядків)

**Документація:** [Огляд MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Специфічні для Python концепції

### Патерн async/await
Вбудована модель асинхронного програмування Python.

**Усі методи в PyMT5 асинхронні:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Створення та підключення
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # Для всіх асинхронних операцій обов'язково використовуйте 'await'
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# Запуск асинхронної функції
asyncio.run(main())
```

**Чому async?**

- Неблокувальний ввід-вивід для gRPC-викликів
- Краща продуктивність для кількох операцій
- Може ефективно обробляти потокові дані
- Стандартний патерн Python для мережевих операцій

**Документація:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclasses
Структуровані контейнери даних Python.

**MT5Service використовує dataclasses для чистих структур даних:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # Номер логіна рахунку
    balance: float                                  # Баланс рахунку
    equity: float                                   # Equity (balance + плаваючий P&L)
    user_name: str                                  # Ім'я клієнта
    leverage: int                                   # Кредитне плече рахунку (напр., 100)
    trade_mode: Any                                 # Режим торгівлі (demo/real/contest)
    company_name: str                               # Назва компанії-брокера
    currency: str                                   # Валюта депозиту
    server_time: Optional[datetime]                 # Час сервера
    utc_timezone_shift_minutes: int                 # Зсув часового поясу UTC
    credit: float                                   # Кредитні кошти
    margin: float                                   # Використана маржа
    free_margin: float                              # Вільна маржа
    margin_level: float                             # Рівень маржі %
    profit: float                                   # Плаваючий P&L

# Використання
summary = await service.get_account_summary()
print(f"Баланс: {summary.balance}")  # Чистий доступ через атрибут
print(f"Час: {summary.server_time}")  # Вже об'єкт datetime
```

**Переваги:**

- Підказки типів для автодоповнення в IDE
- Чистий доступ через атрибути (без ключів dict)
- Автоматичні __repr__ та __eq__
- Незмінність із frozen=True

---

### Асинхронні генератори
Спосіб Python для асинхронної потокової передачі даних.

**Методи стримінгу повертають асинхронні генератори:**
```python
# Стримінг повертає асинхронний генератор
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"Час: {tick.time}")

    # Можна перервати будь-коли
    if some_condition:
        break

# Автоматичне очищення при виході з циклу
```

**Критичні правила:**

- Використовуйте `async for` для споживання даних
- Генератор автоматично зупиняється при break
- Ручне очищення не потрібне
- Можна використовувати `async with` для стримінгу в межах області

**Приклад із тайм-аутом:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("Тайм-аут обробки")
```

---

### ➕ Властивості
Обчислювані атрибути Python, що виглядають як прості поля.

**MT5Sugar використовує властивості для миттєвого доступу:**

```python
# Властивості — дужки не потрібні!
balance = await sugar.balance       # Не sugar.get_balance()
equity = await sugar.equity         # Не sugar.get_equity()
margin = await sugar.margin         # Не sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# Усі вони — асинхронні властивості
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**Переваги:**

- Чистіший синтаксис
- Виглядає як доступ до атрибута
- Під капотом усе одно async
- Краще для швидких скриптів

---

### Контекстні менеджери
Патерн Python для автоматичного очищення ресурсів.

**MT5Sugar підтримує async with:**
```python
# Створення повного стека
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# Використання sugar з контекстним менеджером
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# Очищення після завершення
await account.disconnect()
```

**Чому контекстні менеджери?**

- Чистіша структура коду
- Стандартний патерн Python
- Використання ресурсів у межах області

**Важливо: потрібне ручне очищення**

Викликайте `await account.disconnect()` після завершення. Це закриває постійне gRPC-з'єднання (`account.channel`) і звільняє ресурси:

- Закриває постійне gRPC-з'єднання
- Звільняє мережеві ресурси
- Запобігає витокам з'єднань
- Уникає помилок DEADLINE_EXCEEDED при виході

Без `disconnect()` з'єднання залишається відкритим і може спричинити витоки ресурсів або помилки при завершенні програми.

**Рекомендований патерн із належним очищенням:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Робота тут
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # Завжди очищайте
```

---

## 📦 Технічні концепції

### Автонормалізація
Автоматичне коригування торгових параметрів відповідно до вимог брокера.

**Що нормалізується:**

- **Обсяги:** округлюються до кроку обсягу брокера (напр., 0.01 lot)
- **Ціни:** округлюються до tick size/розрядності символу (напр., 5 десяткових знаків для EURUSD)
- **Stop Loss / Take Profit:** коригуються до точності символу

**Де:** нормалізацію виконує сам термінал MT5 (це на користь і MT5Service, і MT5Sugar)

**Приклад:**
```python
# Ви передаєте: volume=0.0234
# Термінал нормалізує до: volume=0.02 (якщо крок брокера 0.01)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**Ручна нормалізація за потреби:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Отримати крок обсягу
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Округлити до кроку
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Результат: 0.02

# Отримати розрядність символу для нормалізації ціни
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# Округлити ціну до розрядності
price = 1.09876543
normalized_price = round(price, digits)
# Результат: 1.09877 (для 5-значного брокера)
```

---

### Розрахунок обсягу на основі ризику

Розрахунок розміру позиції на основі ризику в доларах, а не фіксованого розміру lot.

**Формула:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Параметри:**

- `risk_amount` — сума в доларах, якою ви готові ризикнути (напр., $50)
- `stop_loss_pips` — відстань до SL у pips (напр., 20 pips)
- Результат: розмір lot, що ризикує рівно $50, якщо спрацює SL

**Методи (MT5Sugar):**

```python
# Розрахувати обсяг для заданого ризику
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 2% ризику з SL 50 pip

# Купівля з розрахунком на основі ризику
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**Сценарій використання:** узгоджене керування ризиком для всіх угод.

---

### Points проти Pips
**Point:** найменший рух ціни для символу (1 tick).

**Pip:** традиційна одиниця forex (0.0001 для більшості пар).

**Співвідношення:**

- **5-значні брокери:** 1 pip = 10 points (EURUSD: 1.10000 до 1.10010 = 1 pip)
- **3-значні брокери:** 1 pip = 1 point (USDJPY: 110.00 до 110.01 = 1 pip)

**У PyMT5:** усі API використовують **points** для узгодженості.

**Конвертація:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Отримати розмір point
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 для 5-значного брокера

# Конвертувати pips у points
pips = 20
points = pips * 10  # Для 5-значних пар
```

**Чому points?** Універсальні для всіх інструментів (forex, метали, індекси, crypto).

---

### Методи на основі pip
Зручні методи, що працюють із pips замість points для forex-трейдерів.

**Методи (MT5Sugar):**

```python
# Ринкові ордери з SL/TP у pips
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# Або використайте псевдонім:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# Або використайте псевдонім:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Відкладені ордери з SL/TP у pips (потрібна абсолютна ціна)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**Переваги:**

- SL/TP задаються у pips (звично для forex-трейдерів)
- Автоматична конвертація у ціни
- Менше помилок, ніж при ручних розрахунках

---

### Trailing Stop

Динамічний Stop Loss, що слідує за ціною в напрямку прибутку.

**Як це працює:**

1. Позиція відкривається з початковим SL
2. Коли прибуток досягає порогу (напр., +40 pips)
3. SL переміщується в беззбиток або краще
4. SL продовжує слідувати за ціною на фіксованій відстані
5. Фіксує прибуток у міру сприятливого руху ціни

**Приклад реалізації:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # Отримати позицію, щоб перевірити прибуток
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # долари
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # Для 5-значних

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # Переміщувати SL лише вгору (для позиції BUY)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**Сценарій використання:** фіксація прибутку на трендових ринках.

---

### Хеджування
Відкриття протилежної позиції для фіксації поточного рівня прибутку/збитку.

**Як це працює:**

1. Відкрита основна позиція (напр., BUY EURUSD 0.1 lot)
2. Ціна рухається проти вас (-50 pips)
3. Спрацьовує хедж: SELL EURUSD 0.1 lot
4. Чиста позиція = 0 (збиток зафіксовано на -50 pips)

**Призначення:**

- Зафіксувати збитки замість закриття за stop-loss
- Захистити позицію під час волатильності/новин
- Дочекатися кращої можливості для виходу

**Реалізація:**
```python
# Основна позиція
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... ціна рухається проти вас ...

# Хедж
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Чиста позиція = 0, збиток зафіксовано
```

**ПОПЕРЕДЖЕННЯ:** не всі брокери/регулятори дозволяють хеджування. Брокери США зазвичай не підтримують хеджування.

---

### Відкладений ордер
Ордер, що виконується автоматично, коли ціна досягає заданого рівня.

**Типи:**

- **BUY LIMIT:** купівля за ціною НИЖЧЕ поточної (очікується відкат, потім зростання)
- **SELL LIMIT:** продаж за ціною ВИЩЕ поточної (очікується зростання, потім спад)
- **BUY STOP:** купівля за ціною ВИЩЕ поточної (пробій угору)
- **SELL STOP:** продаж за ціною НИЖЧЕ поточної (пробій униз)

**Методи (MT5Sugar):**

```python
# Buy limit без SL/TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# Buy limit із SL/TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# Sell stop без SL/TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Sell stop із SL/TP (немає окремого методу, використайте sell_stop + modify)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 Терміни gRPC та протоколу

### gRPC

Високопродуктивний фреймворк RPC (Remote Procedure Call) на основі HTTP/2.

**У PyMT5:**

- Рівень MT5Account надсилає gRPC-запити до терміналу MT5
- Термінал запускає gRPC-сервер (налаштований через gateway)
- Патерн Request/Response для всіх операцій
- Async/await для неблокувальних викликів

**Налаштування підключення:**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**Документація:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers — мовно-нейтральний формат серіалізації даних від Google.

**У PyMT5:**

- Усі методи MT5Account використовують protobuf Request/Response
- Згенеровано з .proto-файлів
- Ефективна двійкова серіалізація
- Типобезпечні структури повідомлень

**Приклад:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Рівень MT5Account — вже розпаковує protobuf-відповідь всередині
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Повертає: float (напр., 10000.0)
# ПРИМІТКА: метод всередині витягує res.data.requested_value перед поверненням

# Рівень MT5Service — той самий результат, лише інша назва методу
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Повертає: float (напр., 10000.0)
```

**І MT5Account, і MT5Service повертають чисті типи Python (float, int, str), а не protobuf-об'єкти.**

---

### ℹ️ Коди повернення

Коди повернення protobuf, що вказують на успіх/невдачу операції.

**Поширені коди:**

- **10009** = Успіх (TRADE_RETCODE_DONE)
- **10008** = Відкладений ордер розміщено (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = Запит відхилено
- **10013** = Недійсний запит
- **10014** = Недійсний обсяг
- **10015** = Недійсна ціна
- **10016** = Недійсні stops
- **10018** = Ринок закрито
- **10019** = Недостатньо коштів
- **10031** = Немає з'єднання з торговим сервером

**Завжди перевіряйте returned_code у торгових операціях.**

**Приклад:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"Угоду успішно виконано! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("Недостатньо коштів")
else:
    print(f"Угода не вдалася: код {result.returned_code}")
```

**Документація:** [Довідник кодів повернення](RETURN_CODES_REFERENCE.md)

---

### 📡 Патерн стримінгу
Потоки даних у реальному часі за допомогою асинхронних генераторів.

**Методи стримінгу:**
```python
# Стрім тікових даних
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # Автоочищення

# Стрім торгових подій
async for trade_data in account.on_trade():
    print(f"Тип: {trade_data.type}")
    if trade_data.event_data:
        print(f"Нові ордери: {len(trade_data.event_data.new_orders)}")

# Стрім прибутку позицій (опитування кожні 500 мс)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**Критичні правила:**

- Використовуйте `async for` для споживання потоку
- Виконайте break, щоб зупинити потік (автоочищення)
- Ручне очищення не потрібне
- Можна використовувати asyncio.timeout для обмеження часу (Python 3.11+)

**З тайм-аутом:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # максимум 60 секунд
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 і раніше — натомість використовуйте asyncio.wait_for
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**Документація:** [Керування стримінгом gRPC](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ Торгові терміни

### Базові торгові терміни

Основні торгові концепції, які кожен трейдер має розуміти перед роботою з MT5.

| Термін | Опис | Приклад / Деталі |
|------|-------------|-------------------|
| **Bid** | Ціна, за якою брокер **купує** у вас (ви **продаєте** за Bid) | EURUSD Bid: 1.10000 |
| **Ask** | Ціна, за якою брокер **продає** вам (ви **купуєте** за Ask) | EURUSD Ask: 1.10002 |
| **Spread** | Різниця між Ask і Bid (комісія брокера) | Ask 1.10002 - Bid 1.10000 = 2 pips spread |
| **Long / Buy** | Відкриття позиції BUY (прибуток, коли ціна зростає) | Купівля EURUSD за 1.10000, закриття за 1.10050 = +50 pips прибутку |
| **Short / Sell** | Відкриття позиції SELL (прибуток, коли ціна падає) | Продаж EURUSD за 1.10000, закриття за 1.09950 = +50 pips прибутку |
| **Позиція** | Відкрита угода (BUY або SELL), що може дати прибуток або збиток | BUY 0.1 lot EURUSD за 1.10000 (наразі у прибутку +$50) |
| **Ордер** | Команда на відкриття позиції | Ринковий ордер (миттєво), відкладений ордер (за певною ціною) |
| **Ринковий ордер** | Ордер, що виконується миттєво за поточною ціною | BUY EURUSD за поточною ціною Ask |
| **Відкладений ордер** | Ордер, що спрацьовує автоматично, коли ціна досягає рівня | BUY LIMIT за 1.09950 (коли ціна падає до цього рівня) |
| **Lot / Обсяг** | Розмір позиції (1 lot = 100,000 одиниць базової валюти) | 0.01 lot = 1,000 одиниць (micro lot) |
| **Stop Loss (SL)** | Ціновий рівень для автоматичного виходу з обмеженням збитку | SL на 1.09950 обмежує збиток до 50 pips |
| **Take Profit (TP)** | Ціновий рівень для автоматичного виходу з фіксацією прибутку | TP на 1.10050 фіксує 50 pips прибутку |
| **Pip** | Стандартна одиниця руху ціни (0.0001 для більшості forex) | EURUSD: 1.10000 до 1.10001 = 1 pip |
| **Point** | Найменший рух ціни (1 tick) | Для 5-значного брокера: 1 pip = 10 points |
| **Кредитне плече** | Позиковий капітал від брокера (напр., 1:100) | За 1:100 ви керуєте $100,000 з $1,000 маржі |
| **Маржа** | Кошти, заблоковані як застава для відкритих позицій | Відкриття 1 lot EURUSD з плечем 1:100 = $1,000 маржі |
| **Вільна маржа** | Доступні кошти для відкриття нових позицій | Баланс $10,000 - Маржа $1,000 = Вільна маржа $9,000 |
| **Баланс** | Кошти рахунку без урахування відкритих позицій | Початковий депозит + прибуток/збиток закритих угод |
| **Equity** | Поточна вартість рахунку (Баланс +/- плаваючий прибуток/збиток) | Баланс $10,000 + плаваючий прибуток $500 = Equity $10,500 |
| **Плаваючий P/L** | Нереалізований прибуток/збиток відкритих позицій | Позиція наразі у прибутку +$50 (ще не закрита) |
| **Рівень маржі** | Відношення Equity до Маржі (%) | Equity $10,500 / Margin $1,000 = 1050% |
| **Margin Call** | Попередження, коли Рівень маржі падає нижче порогу | Брокер попереджає за Рівня маржі 100% |
| **Stop Out** | Примусове закриття позицій, коли Рівень маржі критично низький | Брокер закриває позиції за Рівня маржі 50% |
| **Drawdown** | Зниження від пікового balance/equity | Пік $11,000 до поточних $10,000 = $1,000 drawdown (9.09%) |
| **Slippage** | Різниця між очікуваною та виконаною ціною | Запитано 1.10000, виконано за 1.10003 = 3 pips slippage |

**Важливо для використання API:**

```python
# Отримати ціни
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Отримати стан рахунку
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Відкрити позиції
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Закрити позиції
await sugar.close_position(buy_ticket)

# Змінити SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Сума ризику
Сума в доларах, якою ви готові ризикнути, якщо спрацює Stop Loss.

**Приклад:** ризик $50 на угоду означає, що якщо спрацює SL, ви втратите рівно $50.

**Використовується в:**

```python
# Розрахувати обсяг для 2% ризику з SL 50 pip
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Відкрити з розрахунком на основі ризику
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Ризик рівно 2% від балансу
```

---

### Беззбиток
Переміщення Stop Loss на ціну входу для усунення ризику.

**Приклад:**

- Вхід: BUY за 1.10000
- Ціна зростає до 1.10050 (+50 pips прибутку)
- Перемістити SL з 1.09950 на 1.10000 (беззбиток)
- Тепер без ризику: найгірший випадок = беззбиток

**Реалізація:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### Grid Trading
Стратегія, що розміщує кілька відкладених ордерів через рівні інтервали вище та нижче поточної ціни.

**Як це працює:**

1. Розмістити ордери Buy Limit нижче поточної ціни (напр., кожні 20 pips)
2. Розмістити ордери Sell Limit вище поточної ціни (напр., кожні 20 pips)
3. У міру коливання ціни ордери спрацьовують і закриваються на TP
4. Найкраще працює на флетових ринках

**Приклад:**
```
Price: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**Реалізація:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # Конвертувати pips у points

    # Buy Limit нижче Ask
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Sell Limit вище Bid
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**ПОПЕРЕДЖЕННЯ:** висока волатильність може спричинити спрацювання багатьох ордерів, збільшуючи експозицію.

---

### Скальпінг
Швидка торгова стратегія з невеликим прибутком (5-25 pips) і щільними стопами (10-20 pips).

**Характеристики:**

- Дуже короткий час утримання (секунди-хвилини)
- Висока частка виграшів, невеликий прибуток на угоду
- Співвідношення ризик:винагорода зазвичай від 1:1 до 1:2
- Потребує низьких spreads

**Реалізація:**
```python
# Скальп із SL 10 pip, TP 15 pip
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### Торгівля на новинах
Розміщення ордерів з обох боків ціни перед важливими новинними подіями.

**Як це працює:**

1. Перед новинами: розмістити Buy Stop вище + Sell Stop нижче
2. Вихід новин: ціна пробиває в одному напрямку
3. Один ордер спрацьовує, інший скасовується
4. Захопити сплеск волатильності

**Приклад:**
```
Current price: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
News -> Price spikes to 1.10050 -> Buy Stop triggers -> Cancel Sell Stop
```

**Реалізація:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... очікування новин ...

# ПРИМІТКА: MT5Sugar не має методу delete_order
# Щоб скасувати відкладені ордери, використовуйте методи рівня MT5Service або MT5Account
```

**ПОПЕРЕДЖЕННЯ:** Slippage під час новин може спричинити спрацювання обох ордерів.

---

### Ліміти обсягу
Обмеження брокера на розмір позиції.

**Отримати через:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**Використовується для:** валідації обсягу.

**Валідація:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # Округлити до кроку
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Терміни конфігурації

### settings.json

Приклади читають свою конфігурацію з **`examples/0_common/settings.json`** — звичайного JSON, що завантажується `load_settings()` у `examples/0_common/demo_helpers.py`. У цьому проєкті немає шару `.env` / змінних середовища.

**Поля:**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **Обов'язкові** (перевіряються `load_settings()`): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **Необов'язкові:** `api_key` — за замовчуванням бере значення зі змінної середовища `MRPC_API_KEY`, потім `"TRIAL"`.
- `host`, `port` і `test_volume` зберігаються для довідки, але `load_settings()` / `create_and_connect_mt5()` їх **не** читають.

`grpc_server` — це адреса gateway MetaRPC; `mt_cluster` — це ім'я сервера MT5, що передається в `connect_by_server_name()`.

**Використання:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # читає settings.json
account = await create_and_connect_mt5(config)  # створює MT5Account, потім connect_by_server_name(server_name=config["mt_cluster"])
```

**ПОПЕРЕДЖЕННЯ:** `settings.json` містить реальні облікові дані — тримайте його поза git (додайте до `.gitignore`).

---

## Міжкомпонентні терміни

### Пакетні операції
Виконання дії одразу над кількома позиціями/ордерами.

**Методи (MT5Sugar):**
```python
# Закрити всі позиції
count = await sugar.close_all_positions()          # Усі позиції
count = await sugar.close_all_positions("EURUSD")  # Лише за символом
```

**Примітка:** щоб видалити відкладені ордери, використовуйте методи рівня MT5Service або MT5Account.

**Сценарій використання:** аварійні виходи, очищення наприкінці сесії, скидання стратегії.

---

### 📝 Запити історії
Отримання минулих ордерів і позицій для аналізу.

**Методи (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# Отримати історію ордерів
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Отримати історію позицій
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**Сценарій використання:** аналіз продуктивності, журнали угод, валідація стратегії.

---

### Навчальний проєкт

Приклади та помічники PyMT5 — це навчальні матеріали та демонстрації API, а НЕ торгові системи для продакшену.

**Наслідки:**

- Вивчати код і патерни (ТАК)
- Змінювати під свої потреби (ТАК)
- Тестувати на demo-рахунках (ТАК)
- Використовувати як шаблони для побудови своїх стратегій (ТАК)
- Не використовувати як є з реальними грошима (НІ)
- Не очікувати керування ризиком рівня продакшену (НІ)
- Не очікувати належної обробки помилок для всіх граничних випадків (НІ)

**Пам'ятайте:** це навчальні приклади, а не перевірені в бою продакшен-системи.

---

## Специфічні для Python патерни

### Обробка винятків
Механізм обробки помилок Python для errors API.

**Власні винятки:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"Не вдалося підключитися: {e}")
except ApiExceptionMT5 as e:
    print(f"Помилка API: {e}")
```

**Помилки торгових операцій:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Позицію відкрито: ticket {ticket}")
except RuntimeError as e:
    # MT5Sugar викидає RuntimeError, якщо returned_code != 10009
    print(f"Угода не вдалася: {e}")
except Exception as e:
    print(f"Неочікувана помилка: {e}")
```

---

### Підказки типів
Необов'язкова статична типізація Python для кращої підтримки IDE.

**Увесь код PyMT5 використовує підказки типів:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Отримати баланс рахунку."""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """Відкрити позицію BUY за ринковою ціною.

    Returns:
        int: Номер ticket
    """
    pass
```

**Переваги:**

- Автодоповнення в IDE
- Статична перевірка типів (mypy)
- Краща документація
- Виявлення помилок до виконання

---

### 🧱 Enums
Типи перелічень Python для іменованих констант.

**PyMT5 використовує enums замість магічних чисел:**
```python
# Enums MT5Sugar
from pymt5.mt5_sugar import OrderType, Period

# Enums protobuf
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Замість магічних чисел
order_type = OrderType.BUY  # Не 0
period = Period.TODAY       # Не 0

# Властивості символу
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # Не 1
)

# Властивості рахунку
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # Не 0
)
```

**Документація:** [Довідник з використання Enums](ENUMS_USAGE_REFERENCE.md)

---

## Див. також

- **[MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md)** — повний довідник низькорівневого API
- **[MT5Service API Overview](../MT5Service/MT5Service.Overview.md)** — API wrappers середнього рівня
- **[MT5Sugar API Reference](../MT5Sugar/MT5Sugar.Master.Overview.md)** — високорівневий API Sugar
- **[gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)** — посібник з підписок стримінгу
- **[Return Codes Reference](RETURN_CODES_REFERENCE.md)** — повний довідник кодів повернення
- **[User Code Sandbox Guide](USERCODE_SANDBOX_GUIDE.md)** — як писати власний код
- **[Your First Project](Your_First_Project.md)** — посібник з налаштування та швидкого старту
- **[Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)** — усі доступні enums
- **[Protobuf Inspector Guide](PROTOBUF_INSPECTOR_GUIDE.md)** — досліджуйте protobuf-типи

---

"Торгуйте безпечно, пишіть код чисто, і нехай ваші асинхронні функції завжди await'ять витончено."

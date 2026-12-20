# Ваш перший проєкт за 10 хвилин (Python)

> **Практичний швидкий старт** — створіть невеликий, але повноцінний скрипт PyMT5: підключення, читання котирування, торгівля з розрахунком обсягу за ризиком та звітність.

---

## Крок 0: Отримайте свій ключ API

Щоб підключитися до ендпоінтів MetaRPC (`mt5.mrpc.pro:443`), отримайте свій ключ API:

1. Зареєструйтеся безкоштовно на [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. Згенеруйте свій токен API в панелі керування за адресою [https://mrpc.pro/my](https://mrpc.pro/my).
3. Тримайте токен напоготові — передавайте його через змінну середовища `MRPC_API_KEY` (або передайте літеральне значення `TRIAL` для першого ознайомлення без ключа).

Встановіть змінну у вашому shell перед запуском скрипта:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

Вам також потрібен **демо**-рахунок MT5 (логін / пароль / сервер, напр. `MetaQuotes-Demo`) — дивіться [MT5 для початківців](MT5_For_Beginners.md), щоб створити його.

---

## Крок 1: Налаштуйте проєкт

Тришаровий SDK (`MT5Account` → `MT5Service` → `MT5Sugar`) постачається разом з репозиторієм, тож клонуйте його та встановіть низькорівневий клієнт:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

Створіть `main.py` у корені репозиторію. Кожен виклик асинхронний, тож увесь скрипт виконується всередині `asyncio.run(...)`.

---

## Крок 2: Підключення

PyMT5 організований у **три шари**, які можна вільно поєднувати — низькорівневий `MT5Account` (чистий gRPC), середньорівневий `MT5Service` (типізовані об'єкти) та високорівневий `MT5Sugar` (однорядкові помічники). Цей проєкт керує зручним шаром **Sugar**, який обгортає два інші:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # Будуємо низькорівневий клієнт (session id генерується та додається автоматично).
    account = MT5Account(
        user=591129415,                  # ваш логін MT5
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # адреса gateway MetaRPC
    )

    # Обгортаємо його в Service + Sugar, із символом за замовчуванням для кожного помічника.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # Підключаємося за назвою брокера/кластера (використовує облікові дані вище).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("підключено?", sugar.is_connected())
```

> Не бажаєте жорстко прописувати секрети? Читайте `user` / `password` зі змінних середовища, а ключ API передавайте через `MRPC_API_KEY` (або `TRIAL` для швидкого тесту без ключа). Дивіться [Початок роботи → Ключ API](GETTING_STARTED.md).

---

## Крок 3: Погляньте на ринок

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` повертає `PriceInfo` з `.bid`, `.ask`, `.spread` (ask − bid, в одиницях ціни) та `.time`.

---

## Крок 4: Торгуйте з розрахунком обсягу за ризиком

Дозвольте SDK розрахувати обсяг позиції за вас — ризикуйте 1% балансу на стопі в 20 pips, з ціллю в 40 pips:

```python
    # Розрахунок обсягу угоди: ризик 1% балансу на стопі в 20 pips.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # Попередня перевірка перед відправленням чого-небудь брокеру.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"Неможливо торгувати: {reason}")

    # Ринковий BUY зі SL/TP, вираженими в pips.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"відкрито #{ticket} обсягом {lots} lots")
```

`can_open_position()` повертає кортеж `(can_open, reason)`; `buy_market_with_pips()` повертає **ticket позиції**.

---

## Крок 5: Керування та звітність

```python
    print("відкриті позиції:", await sugar.count_open_positions())
    print("плаваючий P/L:", await sugar.get_total_profit())

    # Прибираємо після демо — закриваємо все, що відкрили.
    await sugar.close_all_positions()

    # Денний підсумок, прямо з історії позицій.
    stats = await sugar.get_daily_stats()
    print(f"сьогодні: {stats.deals_count} угод, нетто {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` повертає, скільки позицій було закрито; `get_daily_stats()` повертає `DailyStats` з `.deals_count`, `.profit`, `.volume`, `.commission` та `.swap`.

---

## Крок 6: Запустіть

```bash
python main.py
```

Ви маєте побачити прапорець підключення, котирування наживо, відкритий ticket та денний підсумок, напр.:

```
підключено? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
відкрито #123456789 обсягом 0.5 lots
відкриті позиції: 1
плаваючий P/L: -0.17
сьогодні: 1 угод, нетто -0.02
```

---

## 🚀 Куди рухатися далі

Вітаємо! Ви побудували повний цикл підключення → котирування → угода → звіт. Далі:

- Streaming цін наживо → **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)**.
- Цикли стратегій → **[Огляд Strategies](../Strategies/Strategies.Master.Overview.md)**.
- Кожен помічник → **[MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 методи + 7 властивостей).
- Повний API терміналу → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 методи).

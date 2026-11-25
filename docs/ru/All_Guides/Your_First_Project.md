# Ваш первый проект за 10 минут (Python)

> **Практический быстрый старт** — соберите небольшой, но законченный скрипт на PyMT5: подключение, чтение котировки, сделка с расчётом риска и отчёт.

---

## Шаг 0: Получите API-ключ

Чтобы подключиться к эндпоинтам MetaRPC (`mt5.mrpc.pro:443`), получите API-ключ:

1. Зарегистрируйтесь бесплатно на [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. Сгенерируйте API-токен в личном кабинете на [https://mrpc.pro/my](https://mrpc.pro/my).
3. Держите токен под рукой — передавайте его через переменную окружения `MRPC_API_KEY` (или укажите буквальное значение `TRIAL` для первого знакомства без ключа).

Задайте переменную в терминале перед запуском скрипта:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

Также понадобится **демо**-счёт MT5 (логин / пароль / сервер, например `MetaQuotes-Demo`) — как его создать, см. [MT5 для начинающих](MT5_For_Beginners.md).

---

## Шаг 1: Создайте проект

Трёхслойный SDK (`MT5Account` → `MT5Service` → `MT5Sugar`) поставляется вместе с репозиторием, поэтому клонируйте его и установите низкоуровневый клиент:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

Создайте `main.py` в корне репозитория. Все вызовы асинхронные, поэтому весь скрипт выполняется внутри `asyncio.run(...)`.

---

## Шаг 2: Подключение

PyMT5 построен на **трёх слоях**, которые можно свободно сочетать: низкоуровневый `MT5Account` (чистый gRPC), среднеуровневый `MT5Service` (типизированные объекты) и высокоуровневый `MT5Sugar` (однострочные помощники). Этот проект работает через удобный слой **Sugar**, который оборачивает два остальных:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # Создаём низкоуровневый клиент (идентификатор сессии генерируется и подставляется автоматически).
    account = MT5Account(
        user=591129415,                  # ваш логин MT5
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # адрес шлюза MetaRPC
    )

    # Оборачиваем в Service + Sugar, задав символ по умолчанию для всех помощников.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # Подключаемся по имени брокера/кластера (использует указанные выше учётные данные).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("подключено?", sugar.is_connected())
```

> Не хотите хранить секреты в коде? Читайте `user` / `password` из переменных окружения, а API-ключ передавайте через `MRPC_API_KEY` (или `TRIAL` для быстрого теста без ключа). См. [Начало работы → API-ключ](GETTING_STARTED.md).

---

## Шаг 3: Смотрим на рынок

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` возвращает `PriceInfo` с полями `.bid`, `.ask`, `.spread` (ask − bid, в единицах цены) и `.time`.

---

## Шаг 4: Сделка с расчётом риска

Пусть SDK сам подберёт размер позиции — рискуем 1% от баланса на стопе в 20 пунктов и целью в 40 пунктов:

```python
    # Подбираем объём сделки: риск 1% от баланса на стопе в 20 пунктов.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # Предварительная проверка перед отправкой чего-либо брокеру.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"Cannot trade: {reason}")

    # Рыночный BUY с SL/TP, заданными в пунктах.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"открыт #{ticket}, объём {lots} lots")
```

`can_open_position()` возвращает кортеж `(can_open, reason)`; `buy_market_with_pips()` возвращает **тикет позиции**.

---

## Шаг 5: Управление и отчёт

```python
    print("открытых позиций:", await sugar.count_open_positions())
    print("плавающий P/L:", await sugar.get_total_profit())

    # Прибираемся после демо — закрываем всё, что открыли.
    await sugar.close_all_positions()

    # Дневная сводка прямо из истории позиций.
    stats = await sugar.get_daily_stats()
    print(f"сегодня: {stats.deals_count} сделок, нетто {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` возвращает число закрытых позиций; `get_daily_stats()` возвращает `DailyStats` с полями `.deals_count`, `.profit`, `.volume`, `.commission` и `.swap`.

---

## Шаг 6: Запуск

```bash
python main.py
```

Вы увидите флаг подключения, живую котировку, тикет открытой позиции и дневную сводку, например:

```
connected? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
opened #123456789 with 0.5 lots
open positions: 1
floating P/L: -0.17
today: 1 deals, net -0.02
```

---

## 🚀 Что дальше

Поздравляем! Вы собрали полный цикл: подключение → котировка → сделка → отчёт. Дальше:

- Стриминг живых цен → **[gRPC-стриминг](GRPC_STREAM_MANAGEMENT.md)**.
- Циклы стратегий → **[Обзор стратегий](../Strategies/Strategies.Master.Overview.md)**.
- Все помощники → **[API MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 метода + 7 свойств).
- Полный API терминала → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 метода).

# Оркестратор Portfolio Rebalancer

> Утримує портфель із кількох символів на цільових вагах. Він визначає розмір позицій з equity рахунку, стежить за часткою кожного символу та торгує, щоб повернути розподіл назад щоразу, коли той відхиляється за поріг.

!!! warning "Лише демонстрація — не готово до промислового використання"
    Цей оркестратор показує ідею стратегії та API-виклики, що стоять за нею. Для реального розгортання потрібні належне визначення розміру позиції, контроль прослизання, журналювання, моніторинг і ретельне тестування. Запускайте його лише на **демо-рахунку**.

→ Код: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## Що він робить

Підтримує цільовий розподіл між кількома символами (напр. EURUSD 40% / GBPUSD 30% / USDJPY 30%). Він обчислює правильний обсяг для кожної цілі з поточного equity, відкриває позиції, а потім моніторить частку equity кожного символу. Коли символ відхиляється понад `rebalance_threshold`, він торгує, щоб відновити цілі.

## Як це працює

1. Зчитує equity рахунку та обчислює обсяги для кожного символу з цільових відсотків.
   *(напр. equity $9,600 → EURUSD 40% ≈ 0.64 lot, GBPUSD 30% ≈ 0.48 lot)*
2. Відкриває позиції портфеля (одну на кожну ціль).
3. Стрімить P&L через `stream_position_profits()` і перераховує поточну частку кожного символу.
4. Коли відхилення будь-якого символу перевищує `rebalance_threshold`, запускає ребалансування — зменшує символи з надмірною вагою, додає до тих, що з недостатньою.
5. Працює протягом `duration_minutes`, потім закриває всі позиції портфеля під час виходу.

## Параметри

| Параметр | Тип | За замовчуванням | Значення |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Стрімінг і котирування. |
| `sugar` | `MT5Sugar` | — | Інформація про рахунок, позиції, інформація про символ, відкриття/закриття. |
| `targets` | `list[PortfolioTarget]` | — | Цільовий розподіл (див. нижче). |
| `rebalance_threshold` | `float` | `5.0` | Мінімальне відхилення %, що запускає ребалансування. |
| `check_interval_ms` | `int` | `5000` | Як часто перевіряти розподіл (мс). |
| `dry_run` | `bool` | `False` | Журналювати ребалансування без виконання. |

Поля `PortfolioTarget`: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` або `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` запускає цикл.

## Приклад сценарію

Ціль EURUSD 40% / GBPUSD 30% / USDJPY 30%. Після руху ціни: EURUSD відхиляється до 50% (+10%), GBPUSD і USDJPY до 25% кожен (−5%). Ребалансування → зменшити EURUSD, додати до GBPUSD і USDJPY → назад до 40/30/30.

## Запуск

```bash
cd examples
python main.py rebalancer    # або: portfolio, або пункт меню [15]
```

## Мінімальне використання

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget знаходиться в модулі оркестратора (15_portfolio_rebalancer.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    targets = [
        PortfolioTarget("EURUSD", 40.0, "BUY"),
        PortfolioTarget("GBPUSD", 30.0, "BUY"),
        PortfolioTarget("USDJPY", 30.0, "BUY"),
    ]
    orch = PortfolioRebalancerOrchestrator(
        service, sugar,
        targets=targets,
        rebalance_threshold=5.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Використані методи API

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (закриття позицій через `OrderCloseRequest`).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## Примітки

- Обсяги обчислюються з equity та цільових відсотків, тож демо-позиції можуть бути доволі великими (часто 0.5–1.0 lot кожна); застосовується запобіжний ліміт 5.0 lots.
- Демонстрація **сумісна з DEMO**: вона використовує просту оцінку маржі (≈ $6,000 на lot) і пропускає `order_check()` / `order_calc_margin()`.
- Усі позиції портфеля закриваються автоматично, коли запуск завершується.

## Див. також

- [Стратегії — загальний огляд](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

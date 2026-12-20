# Оркестратор Grid Trading

> Розставляє мережу відкладених стоп-ордерів фіксованими ціновими кроками навколо поточної ціни, а потім відновлює рівень щоразу, коли його ордер спрацьовує та закривається — зберігаючи сітку цілою протягом усього запуску.

!!! warning "Лише демонстрація — не готово до промислового використання"
    Цей оркестратор показує ідею стратегії та API-виклики, що стоять за нею. Для реального розгортання потрібні належне визначення розміру позиції, контроль прослизання, журналювання, моніторинг і ретельне тестування. Запускайте його лише на **демо-рахунку**.

→ Код: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## Що він робить

Будує сітку відкладених ордерів із фіксованим кроком у pips вище та нижче центральної ціни, кожен із take-profit, виставленим на наступному рівні. Коли спрацьовані ордери закриваються за своїм TP, він розміщує новий ордер назад на тому рівні, тож сітка продовжує працювати — ідеально для флетових, коливних ринків.

## Як це працює

1. Зчитує поточну ціну та обчислює рівні сітки навколо неї (центр).
2. Розміщує відкладені ордери — `BUY_STOP` вище та `SELL_STOP` нижче для хеджувальної сітки.
3. Опитує tickets ордерів/позицій через `stream_opened_tickets()`.
4. Коли ордер рівня спрацьовує та закривається за TP, розміщує новий ордер назад на тому рівні.
5. Утримує структуру протягом `duration_minutes`, потім скасовує всі відкладені ордери під час завершення.

### Два режими

- **Hedging** (двонапрямний): `BUY_STOP` вище + `SELL_STOP` нижче — отримує прибуток із коливань у будь-який бік.
- **Directional** (однонапрямний): лише `BUY_STOP` або лише `SELL_STOP` — слідує за чітким трендом, нижча активність.

## Параметри

| Параметр | Тип | За замовчуванням | Значення |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Розміщення ордерів, стрім tickets, котирування. |
| `sugar` | `MT5Sugar` | — | `get_symbol_info()` для point/digits. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` або `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | Відстань між рівнями. |
| `levels_above` | `int` | `3` | Кількість рівнів над центром. |
| `levels_below` | `int` | `3` | Кількість рівнів під центром. |
| `volume_per_level` | `float` | `0.01` | Обсяг для кожного ордера. |
| `take_profit_pips` | `float \| None` | `None` | Відстань TP (`None` → використовує `grid_step_pips`). |
| `update_interval_ms` | `int` | `1000` | Інтервал опитування (мс). |
| `dry_run` | `bool` | `False` | Імітувати без розміщення реальних ордерів. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` запускає цикл.

## Приклад сітки

EURUSD, центр 1.2000, крок 20 pips, 3 вгору / 3 вниз (hedging):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → ЦЕНТР
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

Коли BUY на 1.2020 спрацьовує та закривається за своїм TP (1.2040), новий `BUY_STOP` розміщується назад на 1.2020.

## Запуск

```bash
cd examples
python main.py grid          # або: gridtrading, або пункт меню [13]
```

## Мінімальне використання

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType знаходиться в модулі оркестратора (13_grid_trader.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = GridTradingOrchestrator(
        service, sugar,
        grid_type=GridType.HEDGING,
        grid_step_pips=20.0,
        levels_above=3,
        levels_below=3,
        volume_per_level=0.01,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Використані методи API

- **MT5Service:** `stream_opened_tickets()` (основний, опитування), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## Примітки

- Найкраще працює на **флетових** ринках; сильний однонапрямний тренд постійно зачіпатиме стопи з хибного боку (тоді використовуйте `DIRECTIONAL`).
- Використовує `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` з `OrderSendRequest`; відкладені ордери скасовуються через `close_order()`.
- Відстеження tickets базується на **опитуванні** (`stream_opened_tickets()`), а не на подієвому `stream_trade_updates()`.
- Коректне завершення скасовує кожен відкладений ордер, створений сіткою.

## Див. також

- [Стратегії — загальний огляд](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)

# Оркестратор Trailing Stop

> Автоматизоване керування ковзним стоп-лосом з інтелектуальним автозакриттям. Відкриває тестові позиції, спостерігає за ними в реальному часі та підтягує стоп-лосс ближче до ціни, щоб зафіксувати прибуток — водночас закриваючи позиції, що застигають або втрачають.

!!! warning "Лише демонстрація — не готово до промислового використання"
    Цей оркестратор показує ідею стратегії та API-виклики, що стоять за нею. Для реального розгортання потрібні належне визначення розміру позиції, контроль прослизання, журналювання, моніторинг і ретельне тестування. Запускайте його лише на **демо-рахунку**.

→ Код: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## Що він робить

Утримує захисний стоп-лосс, що ковзає за прибутковою позицією, щоб після розвороту ціни ви зберегли більшу частину прибутку, а не віддали його весь назад. Він також застосовує два запобіжні виходи: жорсткий ліміт збитку та тайм-аут «не спрацювало вчасно».

Він керує **лише позиціями, які відкрив сам** (відстежуваними за ticket), тож решту вашого рахунку залишає недоторканою.

## Як це працює

1. Автоматично відкриває 2 тестові позиції (BUY + SELL, по `0.01` lot кожна).
2. Стрімить для них P&L у реальному часі через `stream_position_profits()` щосекунди.
3. **Перевірки автозакриття** (на кожне оновлення):
   - збиток перевищує `max_loss_pips` → негайно закрити;
   - прибуток не досяг `activation_profit_pips` упродовж `max_wait_minutes` → закрити.
4. **Активація трейлінгу** (прибуток ≥ `activation_profit_pips`):
   - стоп починає слідувати за ціною на відстані `trail_distance_pips` позаду неї;
   - стоп рухається лише у сприятливому напрямку (ніколи не послаблюється).
5. Щопівхвилини виводить докладний статус із таймерами зворотного відліку.
6. Працює протягом `duration_minutes`, а потім виводить підсумок із загальним P&L.

## Параметри

| Параметр | Тип | За замовчуванням | Значення |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Типізований фасад для стрімінгу, котирувань і `modify_order`. |
| `sugar` | `MT5Sugar` | — | Високорівневі помічники (`buy_market`, `close_position`, `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | Відстань, що утримується між ціною та стопом, коли трейлінг активний. |
| `activation_profit_pips` | `float` | `30.0` | Мінімальний прибуток, перш ніж увімкнеться трейлінг. |
| `update_interval_ms` | `int` | `1000` | Як часто стрім позицій звітує (мс). |
| `symbols` | `list \| None` | `None` | Обмежити цими символами (`None` = усі). |
| `dry_run` | `bool` | `False` | Журналювати заплановані дії без зміни ордерів. |
| `max_wait_minutes` | `float` | `2.0` | Автозакриття, якщо трейлінг так і не активується за цей час. |
| `max_loss_pips` | `float` | `50.0` | Автозакриття, щойно збиток перевищить це значення. |
| `managed_tickets` | `list \| None` | `None` | Керувати лише цими tickets (`None` = кожна позиція). |

`await start(duration_minutes=3.0, cancellation_event=None)` запускає цикл.

## Приклад сценарію

BUY EURUSD на 1.2000 — трейлінг 20 pips, активація 30 pips, максимальний збиток 50 pips, максимальне очікування 2 хв.

- **Прибутково:** ціна → 1.2040 (+40p) активує трейлінг, SL виставляється на 1.2020. Ціна → 1.2060 (+60p), SL → 1.2040. Ціна розвертається до 1.2038 → SL на 1.2040 спрацьовує = **зафіксовано +40 pips**.
- **Без активації:** ціна коливається ±10p протягом 2 хвилин (ніколи не досягає +30p) → автозакриття приблизно в нуль.
- **Великий збиток:** ціна падає до 1.1950 (−50p) → автозакриття на ліміті збитку.

## Запуск

```bash
cd examples
python main.py trailing      # або: trailingstop, або пункт меню [11]
```

## Мінімальне використання

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = TrailingStopOrchestrator(
        service, sugar,
        trail_distance_pips=20.0,
        activation_profit_pips=30.0,
        max_loss_pips=50.0,
        max_wait_minutes=2.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Використані методи API

- **MT5Service:** `stream_position_profits()` (основний), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## Примітки

- Рухає стоп **лише** у сприятливому напрямку — фіксує прибуток, ніколи не розширює ризик.
- Розмір pip обчислюється для кожного символу: на 3/5-значних символах 1 pip = 10 points.
- Стрімінг (1 с) тримає затримку низькою; `Ctrl+C` запускає коректне завершення через подію скасування.
- `dry_run=True` журналює кожну заплановану зміну/закриття, не торкаючись рахунку — використовуйте його, щоб безпечно спостерігати за логікою.

## Див. також

- [Стратегії — загальний огляд](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

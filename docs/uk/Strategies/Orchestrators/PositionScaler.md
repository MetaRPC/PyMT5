# Оркестратор Position Scaler

> Додає обсяг до наявної позиції на заздалегідь визначених цінових рівнях — або **пірамідінг** у прибуткову позицію, або **усереднення** в збиткову — дотримуючись жорсткого ліміту сукупного обсягу.

!!! warning "Лише демонстрація — не готово до промислового використання"
    Цей оркестратор показує ідею стратегії та API-виклики, що стоять за нею. Для реального розгортання потрібні належне визначення розміру позиції, контроль прослизання, журналювання, моніторинг і ретельне тестування. Запускайте його лише на **демо-рахунку**.

→ Код: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## Що він робить

Нарощує одну базову позицію кроками. Щоразу, коли ціна досягає наступного налаштованого рівня, він додає порцію обсягу та записує, що рівень спрацював (тож ніколи не подвоює на тому самому рівні). Сукупна експозиція завжди обмежується значенням `max_total_volume`.

## Як це працює

1. Обирає базову позицію (відкриває тестові позиції, якщо жодної не передано) і стрімить її P&L через `stream_position_profits()`.
2. На кожне оновлення вимірює прибуток/збиток у pips відносно налаштованих `scale_levels_pips`.
3. Коли рівень досягнуто, додає `scale_volume_percent` від базового обсягу — доти, доки новий сукупний обсяг лишається нижчим за `max_total_volume` і дозволяє маржа.
4. Кожен рівень спрацьовує **один раз**. Жива смуга прогресу та періодичний статус показують сукупний обсяг і кількість нарощувань.

### Два режими

- **Pyramiding** (слідування тренду): додає до **прибуткових** позицій на `+30/+60/+90` pips. Нижчий ризик, потрібен справжній тренд.
- **Averaging** (повернення до середнього): додає до **збиткових** позицій на `−30/−60/−90` pips. Вищий ризик — використовуйте суворі ліміти.

## Параметри

| Параметр | Тип | За замовчуванням | Значення |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Стрімінг, котирування, зведення рахунку. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, помічники маржі та символу, `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` або `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | Рівні в pips, на яких додавати обсяг. |
| `scale_volume_percent` | `float` | `50.0` | Відсоток базового обсягу, що додається на кожному рівні. |
| `max_total_volume` | `float` | `0.50` | Жорсткий ліміт сумарного обсягу (lots). |
| `update_interval_ms` | `int` | `1000` | Інтервал стріму позицій (мс). |
| `dry_run` | `bool` | `False` | Імітувати додавання без виконання. |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` запускає цикл. Якщо `base_ticket` пропущено, демонстрація відкриває власні тестові позиції.

## Приклад сценарію (пірамідінг)

BUY EURUSD на 1.2000, базовий обсяг `0.10`, рівні `+30/+60/+90`, додавати 50% (`0.05`) на рівень, ліміт `0.30`:

- ціна → 1.2030 (+30p) → додати 0.05 → разом 0.15
- ціна → 1.2060 (+60p) → додати 0.05 → разом 0.20
- ціна → 1.2090 (+90p) → додати 0.05 → разом 0.25

## Запуск

```bash
cd examples
python main.py scaler        # або: positionscaler, або пункт меню [12]
```

## Мінімальне використання

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType знаходиться в модулі оркестратора (12_position_scaler.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = PositionScalerOrchestrator(
        service, sugar,
        scale_type=ScaleType.PYRAMIDING,
        scale_levels_pips=[30.0, 60.0, 90.0],
        scale_volume_percent=50.0,
        max_total_volume=0.30,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Використані методи API

- **MT5Service:** `stream_position_profits()` (основний), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## Примітки

- Завжди дотримується `max_total_volume` і перевіряє вільну маржу перед додаванням.
- **Averaging** додає до збиткових позицій — це режим із вищим ризиком; тримайте `max_total_volume` щільним.
- Демонстрація відкриває 2 невеликі тестові позиції, використовує першу як базову, а другу як резервну, і під час виходу закриває **лише** власні тестові позиції.

## Див. також

- [Стратегії — загальний огляд](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

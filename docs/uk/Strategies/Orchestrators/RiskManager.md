# Оркестратор Risk Manager

> Захисник рахунку в реальному часі: стежить за станом рахунку та **закриває все** тієї ж миті, щойно порушено будь-який ліміт ризику — drawdown, денний збиток, рівень маржі або кількість позицій.

!!! warning "Лише демонстрація — не готово до промислового використання"
    Цей оркестратор показує ідею стратегії та API-виклики, що стоять за нею. Для реального розгортання потрібні всеосяжне керування ризиком, обробка error, журналювання, моніторинг і ретельне тестування. Запускайте його лише на **демо-рахунку**.

→ Код: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## Що він робить

Фіксує початковий баланс, а потім моніторить **усі** відкриті позиції в реальному часі. Якщо перетнуто будь-який налаштований поріг, він закриває кожну позицію одразу, щоб захистити рахунок від некерованого drawdown, маржин-колів і надмірного кредитного плеча. На відміну від інших оркестраторів, він дивиться на рахунок у цілому, а не керує однією стратегією.

## Як це працює

1. Відкриває 2 тестові позиції (BUY + SELL, `0.01` lot) для демонстрації.
2. Записує початковий баланс рахунку.
3. Стрімить P&L для всіх позицій через `stream_position_profits()`.
4. Приблизно щодесять секунд виводить: поточний drawdown, денний P&L %, рівень маржі, кількість відкритих позицій, загальний P&L.
5. **Автоматичний захист** — закриває всі позиції, якщо порушено будь-який ліміт:
   - drawdown > `max_drawdown_percent`;
   - денний збиток > `max_daily_loss_percent`;
   - рівень маржі < `min_margin_level`;
   - відкриті позиції > `max_positions`.
6. Журналює кожне порушення та закриття, потім виводить підсумковий звіт про ризик. Тестові позиції прибираються під час виходу.

## Параметри

Конструктор приймає `service` та необов'язковий `RiskLimits`:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

Поля `RiskLimits`:

| Поле | Тип | За замовчуванням | Значення |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | Закрити все, якщо equity впаде настільки від початкового балансу. |
| `max_daily_loss_percent` | `float` | `5.0` | Закрити все, якщо сьогоднішній збиток перевищить це. |
| `min_margin_level` | `float` | `150.0` | Закрити все, якщо рівень маржі впаде нижче цього (%). |
| `max_positions` | `int` | `10` | Закрити все, якщо відкриті позиції перевищать це. |
| `max_risk_per_trade_percent` | `float` | `2.0` | Зарезервовано для майбутнього визначення розміру на угоду. |

`await start(duration_minutes=3.0)` запускає монітор. (Пункт меню викликає обгортку `run_risk_manager_example()` модуля.)

## Приклади сценаріїв

- **Drawdown:** старт $10,000, ліміт 10%. Equity → $8,900 (−11%) → закрити всі 3 позиції.
- **Денний збиток:** ліміт 5% ($500). Сьогодні −$550 (−5,5%) → закрити все.
- **Запобігання маржин-колу:** рівень маржі 140% < 150% → закрити, щоб вивільнити маржу.
- **Ліміт позицій:** 12 відкритих > 10 → закрити все.

## Запуск

```bash
cd examples
python main.py risk          # або: riskmanager, або пункт меню [14]
```

## Мінімальне використання

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits знаходиться в модулі оркестратора (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # більше простору
        max_daily_loss_percent=3.0,  # суворіший денний ліміт
        min_margin_level=200.0,      # вищий буфер маржі
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Використані методи API

- **MT5Service:** `stream_position_profits()` (основний), `get_opened_orders()`, `get_account_summary()`, `close_order()` (масове закриття при порушенні, через `OrderCloseRequest`).
- **MT5Sugar:** `buy_market()` / `sell_market()` — використовуються лише демо-помічником, що відкриває тестові позиції (сам оркестратор приймає лише `service`).

## Примітки

- Це захист на рівні рахунку — він діє на **кожну** відкриту позицію, а не лише на ті, які відкрив сам (окрім демо-прибирання власних тестових угод).
- Пороги перевіряються на кожне оновлення стріму, тож порушення запускає майже негайне закриття.
- Поєднайте його з будь-яким іншим оркестратором у власному runner, щоб додати страхувальну сітку.

## Див. також

- [Стратегії — загальний огляд](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

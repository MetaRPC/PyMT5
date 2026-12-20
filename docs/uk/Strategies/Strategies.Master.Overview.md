# Стратегії — загальний огляд

> Одна сторінка для швидкого орієнтування: які оркестратори постачаються з PyMT5 SDK, як обрати потрібний, як його запустити та посилання на кожну специфікацію стратегії.

---

!!! warning "Лише для освітніх і демонстраційних цілей"
    Кожен оркестратор тут — це **демонстраційний приклад**, що показує PyMT5 API та слугує шаблоном для створення власних стратегій. Це **не** готові до промислового використання торгові системи: аналіз ринку спрощений, засоби контролю ризику мінімальні, а логіка виконання базова (без обробки прослизання, без виявлення несприятливих умов).

    **Використовуйте лише демо-рахунки.** Перш ніж працювати наживо: зрозумійте кожен рядок, проведіть бектестування, довго тестуйте на демо в реальному часі, додайте справжнє керування ризиком і додайте моніторинг та оповіщення. Торгівля пов'язана зі значним ризиком втрат; ви самі відповідаєте за власні рішення.

---

## Оркестратори

Усі п'ять розташовані в [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) і запускаються з інтерактивного меню (`examples/main.py`).

| # | Стратегія | Що робить | Найкраще для | Запуск |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | Веде стоп-лосс за прибутковою позицією; автоматично закриває застиглі/збиткові угоди. | Безпечного збереження прибутку | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | Додає обсяг на рівнях — пірамідінг або усереднення — у межах ліміту обсягу. | Нарощування під час руху | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | Сітка відкладених ордерів, що відновлює рівні в міру їх виконання. | Флетових / коливних ринків | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | Захисник усього рахунку; закриває все, коли перевищено ліміт. | Захисту рахунку | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | Утримує розподіл за кількома символами на цільових вагах. | Портфелів із кількох символів | `python main.py rebalancer` |

## Оберіть за метою

- **Захистити відкриту прибуткову позицію** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **Поступово нарощувати більшу позицію** → [Position Scaler](Orchestrators/PositionScaler.md)
- **Автоматично торгувати в боковому діапазоні** → [Grid Trader](Orchestrators/GridTrader.md)
- **Застосувати ліміти ризику на рівні рахунку** → [Risk Manager](Orchestrators/RiskManager.md)
- **Утримувати кілька символів із фіксованими вагами** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## Як оркестратор вписується в SDK

Оркестратори працюють поверх триشарового API — це звичайні класи Python, що керують `MT5Service` і `MT5Sugar`:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  асинхронний цикл, стрімить P&L позицій, вирішує, торгує
        ▼
MT5Sugar      високорівневі помічники  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    типізований фасад        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    низькорівневий gRPC
```

Кожен оркестратор є **асинхронним**, відстежує позиції через метод стрімінгу (переважно `stream_position_profits()`) і коректно завершує роботу за `Ctrl+C` через подію скасування. Див. [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) щодо моделі стрімінгу.

## Загальний патерн запуску

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) підключення
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) налаштувати + запустити оркестратор
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) відключення
    await account.disconnect()

asyncio.run(main())
```

Найшвидший спосіб спробувати будь-який із них — меню:

```bash
cd examples
python main.py              # інтерактивне меню
python main.py trailing     # або запустіть один напряму: trailing / scaler / grid / risk / rebalancer
```

## Спільна поведінка

- **Безпечно для демо:** кожна демонстрація відкриває власні невеликі тестові позиції і закриває **лише їх** під час виходу.
- **Pips проти points:** розмір pip обчислюється для кожного символу (на 3/5-значних символах 1 pip = 10 points).
- **Dry run:** більшість оркестраторів приймають `dry_run=True`, щоб журналювати заплановані угоди, не торкаючись рахунку.
- **Коректна зупинка:** `Ctrl+C` скасовує стрім і прибирає відкладені ордери/позиції.

---

## Пов'язана документація

- [MT5Account — загальний огляд](../MT5Account/MT5Account.Master.Overview.md) — низькорівневий gRPC API.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — методи типізованого wrapper.
- [MT5Sugar — загальний огляд](../MT5Sugar/MT5Sugar.Master.Overview.md) — високорівневі помічники.
- [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — підписки та скасування.
- [Sync vs Async](../All_Guides/SYNC_VS_ASYNC.md) — асинхронні патерни.
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — напишіть власну стратегію.

## Швидкий перехід

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

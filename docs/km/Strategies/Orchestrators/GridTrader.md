# ជួញដូរ Grid (Grid Trader)

> ដាក់ order stop រង់ចាំ ជាសំណុំ នៅជំហានតម្លៃថេរ ជុំវិញតម្លៃបច្ចុប្បន្ន រួចដាក់ order ថ្មីនៅកម្រិតនោះវិញ ពេល order របស់វាពេញ ហើយបិទ — ដើម្បីឲ្យ grid នៅគ្រប់ពេលរត់។

!!! warning "បង្ហាញតែប៉ុណ្ណោះ — មិនទាន់រួចសម្រាប់ប្រើពិត"
    orchestrator នេះបង្ហាញគំនិតយុទ្ធសាស្ត្រ និងការហៅ API ពីក្រោយវា។ ការដាក់ឲ្យប្រើពិត ត្រូវការទំហំទីតាំងត្រឹមត្រូវ ការគ្រប់គ្រង slippage កំណត់ហេតុ ការតាមដាន និងការសាកល្បងឲ្យបានច្រើន។ រត់វាលើ **គណនី demo** តែប៉ុណ្ណោះ។

→ ប្រភព៖ [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## វាធ្វើអ្វី

រៀប grid នៃ order រង់ចាំ នៅជំហាន pip ថេរ ខាងលើ និងខាងក្រោមតម្លៃកណ្តាល។ order នីមួយៗមាន TP នៅកម្រិតបន្ទាប់។ ពេល order ពេញ ហើយបិទនៅ TP វាដាក់ order ថ្មីត្រឡប់មកកម្រិតនោះ ដើម្បីឲ្យ grid បន្តធ្វើការ — សមនឹងទីផ្សារដែលវិលទៅមក។

## របៀបដំណើរការ

1. អានតម្លៃបច្ចុប្បន្ន ហើយគណនាកម្រិត grid ជុំវិញវា (តម្លៃកណ្តាល)។
2. ដាក់ order រង់ចាំ — `BUY_STOP` ខាងលើ និង `SELL_STOP` ខាងក្រោម សម្រាប់ grid hedging។
3. ពិនិត្យ ticket របស់ order និងទីតាំងម្តងៗ តាម `stream_opened_tickets()`។
4. ពេល order នៃកម្រិតមួយពេញ ហើយបិទដោយ TP វាដាក់ order ថ្មីត្រឡប់មកកម្រិតនោះ។
5. រក្សារចនាសម្ព័ន្ធអស់ `duration_minutes` រួចបោះបង់ order រង់ចាំទាំងអស់ពេលបញ្ឈប់។

### របៀបពីរ

- **Hedging** (ទិសពីរ)៖ `BUY_STOP` ខាងលើ + `SELL_STOP` ខាងក្រោម — ចំណេញពីការវិលទៅមកទាំងសងខាង។
- **Directional** (ទិសតែមួយ)៖ មានតែ `BUY_STOP` ឬមានតែ `SELL_STOP` — តាមទិសច្បាស់ សកម្មភាពតិចជាង។

## ប៉ារ៉ាម៉ែត្រ

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | លំនាំដើម | ការពិពណ៌នា |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | ដាក់ order, stream ticket, តម្លៃ។ |
| `sugar` | `MT5Sugar` | — | `get_symbol_info()` សម្រាប់ point និងខ្ទង់។ |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` ឬ `DIRECTIONAL`។ |
| `grid_step_pips` | `float` | `20.0` | ចម្ងាយរវាងកម្រិត។ |
| `levels_above` | `int` | `3` | ចំនួនកម្រិតលើតម្លៃកណ្តាល។ |
| `levels_below` | `int` | `3` | ចំនួនកម្រិតក្រោមតម្លៃកណ្តាល។ |
| `volume_per_level` | `float` | `0.01` | ទំហំសម្រាប់ order នីមួយៗ។ |
| `take_profit_pips` | `float \| None` | `None` | ចម្ងាយ TP (`None` → ប្រើ `grid_step_pips`)។ |
| `update_interval_ms` | `int` | `1000` | ចន្លោះពិនិត្យ (ms)។ |
| `dry_run` | `bool` | `False` | សាកដោយមិនដាក់ order ពិត។ |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` រត់រង្វិល។

## ឧទាហរណ៍ grid

EURUSD, តម្លៃកណ្តាល 1.2000, ជំហាន 20 pip, 3 ខាងលើ / 3 ខាងក្រោម (hedging)៖

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

ពេល BUY នៅ 1.2020 ពេញ ហើយបិទនៅ TP (1.2040) វាដាក់ `BUY_STOP` ថ្មីត្រឡប់មក 1.2020។

## របៀបរត់

```bash
cd examples
python main.py grid          # or: gridtrading, or menu item [13]
```

## ការប្រើខ្លី

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType lives in the orchestrator module (13_grid_trader.py)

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

## វិធី API ដែលប្រើ

- **MT5Service៖** `stream_opened_tickets()` (ស្នូល, ពិនិត្យម្តងៗ), `place_order()`, `close_order()`, `get_symbol_tick()`។
- **MT5Sugar៖** `get_symbol_info()`, `get_balance()`, `get_price_info()`។

## កំណត់សម្គាល់

- ធ្វើការល្អបំផុតក្នុងទីផ្សារ **វិលក្នុងរង្វង់**។ និន្នាការទិសតែមួយខ្លាំង នឹងបុក stop ខាងខុសជាប់ (ពេលនោះប្រើ `DIRECTIONAL`)។
- ប្រើ `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` ជាមួយ `OrderSendRequest`។ បោះបង់ order រង់ចាំ តាម `close_order()`។
- ការតាម ticket ធ្វើដោយ **ពិនិត្យម្តងៗ** (`stream_opened_tickets()`) មិនមែនតាម event របស់ `stream_trade_updates()` ទេ។
- ការបញ្ឈប់ឲ្យស្អាត បោះបង់ order រង់ចាំ គ្រប់មុខដែល grid បានបង្កើត។

## មើលផងដែរ

- [Strategies — ទិដ្ឋភាពទូទៅ](../Strategies.Master.Overview.md)
- [រំកិល SL (Trailing Stop)](TrailingStop.md) · [រៀបទម្ងន់ (Portfolio Rebalancer)](PortfolioRebalancer.md)
- [stream gRPC](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)

# រៀបទម្ងន់ Portfolio (Portfolio Rebalancer)

> រក្សា portfolio ច្រើន symbol ឲ្យនៅទម្ងន់គោលដៅ។ វាគណនាទំហំទីតាំងពី equity គណនី មើលចំណែករបស់ symbol នីមួយៗ ហើយដាក់ order ដើម្បីទាញការបែងចែកត្រឡប់មក ពេលពួកវារសាត់ហួសកម្រិតកំណត់។

!!! warning "បង្ហាញតែប៉ុណ្ណោះ — មិនទាន់រួចសម្រាប់ប្រើពិត"
    orchestrator នេះបង្ហាញគំនិតយុទ្ធសាស្ត្រ និងការហៅ API ពីក្រោយវា។ ការដាក់ឲ្យប្រើពិត ត្រូវការទំហំទីតាំងត្រឹមត្រូវ ការគ្រប់គ្រង slippage កំណត់ហេតុ ការតាមដាន និងការសាកល្បងឲ្យបានច្រើន។ រត់វាលើ **គណនី demo** តែប៉ុណ្ណោះ។

→ ប្រភព៖ [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## វាធ្វើអ្វី

រក្សាការបែងចែកគោលដៅលើច្រើន symbol (ឧទាហរណ៍ EURUSD 40% / GBPUSD 30% / USDJPY 30%)។ វាគណនាទំហំត្រឹមត្រូវសម្រាប់គោលដៅនីមួយៗពី equity បច្ចុប្បន្ន បើកទីតាំង រួចតាមដានចំណែក equity របស់ symbol នីមួយៗ។ ពេល symbol រសាត់ហួស `rebalance_threshold` វាដាក់ order ដើម្បីស្តារគោលដៅ។

## របៀបដំណើរការ

1. អាន equity គណនី ហើយគណនាទំហំតាម symbol ពីភាគរយគោលដៅ។
   *(ឧទាហរណ៍ equity $9,600 → EURUSD 40% ≈ 0.64 lot, GBPUSD 30% ≈ 0.48 lot)*
2. បើកទីតាំង portfolio (មួយក្នុងមួយគោលដៅ)។
3. stream ចំណេញ/ខាតអណ្តែតតាម `stream_position_profits()` ហើយគណនាចំណែកបច្ចុប្បន្នរបស់ symbol នីមួយៗឡើងវិញ។
4. ពេល symbol ណាមួយរសាត់លើស `rebalance_threshold` ចាប់ផ្តើមរៀបទម្ងន់ — បន្ថយ symbol ដែលទម្ងន់លើស បន្ថែម symbol ដែលទម្ងន់ខ្វះ។
5. រត់អស់ `duration_minutes` រួចបិទទីតាំង portfolio ទាំងអស់ពេលចេញ។

## ប៉ារ៉ាម៉ែត្រ

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | លំនាំដើម | ការពិពណ៌នា |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | stream និងតម្លៃ។ |
| `sugar` | `MT5Sugar` | — | ព័ត៌មានគណនី, ទីតាំង, ព័ត៌មាន symbol, បើក/បិទ។ |
| `targets` | `list[PortfolioTarget]` | — | ការបែងចែកគោលដៅ (មើលខាងក្រោម)។ |
| `rebalance_threshold` | `float` | `5.0` | ភាគរយរសាត់អប្បបរមា ដែលចាប់ផ្តើមរៀបទម្ងន់។ |
| `check_interval_ms` | `int` | `5000` | រំពេលពិនិត្យការបែងចែកឡើងវិញ (ms)។ |
| `dry_run` | `bool` | `False` | កត់ការរៀបទម្ងន់ ដោយមិនដាក់ order។ |

វាលរបស់ `PortfolioTarget`៖ `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` ឬ `"SELL"`)។

`await start(duration_minutes=3.0, cancellation_event=None)` រត់រង្វិល។

## ឧទាហរណ៍ស្ថានភាព

គោលដៅ EURUSD 40% / GBPUSD 30% / USDJPY 30%។ ក្រោយតម្លៃរើ៖ EURUSD រសាត់ទៅ 50% (+10%) GBPUSD និង USDJPY មក 25% ម្ដងៗ (−5%)។ រៀបទម្ងន់ឡើងវិញ → បន្ថយ EURUSD បន្ថែម GBPUSD និង USDJPY → ត្រឡប់ទៅ 40/30/30។

## របៀបរត់

```bash
cd examples
python main.py rebalancer    # or: portfolio, or menu item [15]
```

## ការប្រើខ្លី

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget lives in the orchestrator module (15_portfolio_rebalancer.py)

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

## វិធី API ដែលប្រើ

- **MT5Service៖** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (បិទទីតាំងតាម `OrderCloseRequest`)។
- **MT5Sugar៖** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`។

## កំណត់សម្គាល់

- ទំហំគណនាពី equity និងភាគរយគោលដៅ ដូច្នេះទីតាំង demo អាចធំល្មម (ញឹកញាប់ 0.5–1.0 lot មួយៗ)។ មានកំណត់សុវត្ថិភាព 5.0 lot។
- demo នេះ **ត្រូវគ្នាជាមួយ DEMO**៖ វាប្រើការប៉ាន់ margin សាមញ្ញ (≈ $6,000 ក្នុង 1 lot) ហើយរំលង `order_check()` / `order_calc_margin()`។
- ពេលការរត់ចប់ ទីតាំង portfolio ទាំងអស់បិទស្វ័យប្រវត្តិ។

## មើលផងដែរ

- [Strategies — ទិដ្ឋភាពទូទៅ](../Strategies.Master.Overview.md)
- [ជួញដូរ Grid (Grid Trader)](GridTrader.md) · [គ្រប់គ្រងហានិភ័យ (Risk Manager)](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar — ទិដ្ឋភាពទូទៅ](../../MT5Sugar/MT5Sugar.Master.Overview.md)

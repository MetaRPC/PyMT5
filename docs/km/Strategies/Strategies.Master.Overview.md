# Strategies — ទិដ្ឋភាពទូទៅ

> ទំព័រតែមួយសម្រាប់មើលឲ្យរហ័ស៖ orchestrator ណាខ្លះមកជាមួយ SDK PyMT5 របៀបជ្រើស របៀបរត់ និងតំណទៅឯកសារយុទ្ធសាស្ត្រនីមួយៗ។

---

!!! warning "សម្រាប់រៀន និងបង្ហាញតែប៉ុណ្ណោះ"
    orchestrator នៅទីនេះជា **ឧទាហរណ៍បង្ហាញ**។ វាបង្ហាញ API របស់ PyMT5 ហើយជាគំរូសម្រាប់សរសេរយុទ្ធសាស្ត្ររបស់អ្នក។ ពួកវា **មិនមែន** ប្រព័ន្ធជួញដូររួចសម្រាប់ប្រើពិតទេ៖ ការវិភាគទីផ្សារសាមញ្ញ ការគ្រប់គ្រងហានិភ័យតិច ហើយការដាក់ order នៅសាមញ្ញ (មិនដោះស្រាយ slippage មិនចាប់ស្ថានភាពទីផ្សារអាក្រក់)។

    **ប្រើតែគណនី demo។** មុនប្រើលើគណនីពិត៖ យល់គ្រប់បន្ទាត់ សាកជាមួយទិន្នន័យចាស់ សាកបន្តលើ demo យូរ បន្ថែមការគ្រប់គ្រងហានិភ័យពិត និងបន្ថែមការតាមដានជាមួយការជូនដំណឹង។ ការជួញដូរមានហានិភ័យខាតធំ។ អ្នកទទួលខុសត្រូវលើការសម្រេចរបស់អ្នក។

---

## orchestrator ទាំងប្រាំ

ទាំងប្រាំនៅក្នុង [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) ហើយរត់ពីម៉ឺនុយអន្តរកម្ម (`examples/main.py`)។

| # | យុទ្ធសាស្ត្រ | វាធ្វើអ្វី | សមបំផុតសម្រាប់ | រត់ |
| --- | --- | --- | --- | --- |
| 11 | **[រំកិល SL (Trailing Stop)](Orchestrators/TrailingStop.md)** | រំកិល SL តាមទីតាំងចំណេញ។ បិទស្វ័យប្រវត្តិពេលជាប់គាំង ឬខាត។ | ឲ្យចំណេញរត់បន្តដោយសុវត្ថិភាព | `python main.py trailing` |
| 12 | **[បន្ថែមទំហំ (Position Scaler)](Orchestrators/PositionScaler.md)** | បន្ថែមទំហំនៅកម្រិត — pyramiding ឬ averaging — ក្រោមកំណត់ទំហំ។ | បន្ថែមទីតាំងតាមចលនាតម្លៃ | `python main.py scaler` |
| 13 | **[ជួញដូរ Grid (Grid Trader)](Orchestrators/GridTrader.md)** | grid នៃ order រង់ចាំ ដាក់កម្រិតឡើងវិញពេល order ពេញ។ | ទីផ្សារវិលទៅមក | `python main.py grid` |
| 14 | **[គ្រប់គ្រងហានិភ័យ (Risk Manager)](Orchestrators/RiskManager.md)** | អ្នកយាមគណនីទាំងមូល។ បិទអស់ពេលដែនកំណត់ត្រូវល្មើស។ | ការពារគណនី | `python main.py risk` |
| 15 | **[រៀបទម្ងន់ (Portfolio Rebalancer)](Orchestrators/PortfolioRebalancer.md)** | រក្សាការបែងចែកច្រើន symbol តាមទម្ងន់គោលដៅ។ | portfolio ច្រើន symbol | `python main.py rebalancer` |

## ជ្រើសតាមគោលបំណង

- **ការពារទីតាំងចំណេញដែលកំពុងបើក** → [រំកិល SL (Trailing Stop)](Orchestrators/TrailingStop.md)
- **បង្កើតទីតាំងធំជាជំហានៗ** → [បន្ថែមទំហំ (Position Scaler)](Orchestrators/PositionScaler.md)
- **ជួញដូរក្នុងចន្លោះតម្លៃដោយស្វ័យប្រវត្តិ** → [ជួញដូរ Grid (Grid Trader)](Orchestrators/GridTrader.md)
- **រក្សាដែនកំណត់ហានិភ័យកម្រិតគណនី** → [គ្រប់គ្រងហានិភ័យ (Risk Manager)](Orchestrators/RiskManager.md)
- **កាន់ច្រើន symbol តាមទម្ងន់ថេរ** → [រៀបទម្ងន់ (Portfolio Rebalancer)](Orchestrators/PortfolioRebalancer.md)

---

## orchestrator នៅត្រង់ណាក្នុង SDK

orchestrator នៅលើ API បីស្រទាប់ — ពួកវាជា class Python ធម្មតា ដែលហៅ `MT5Service` និង `MT5Sugar`៖

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  async loop, streams position P&L, decides, trades
        ▼
MT5Sugar      high-level helpers  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    typed facade        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    low-level gRPC
```

orchestrator នីមួយៗជា **async**។ វាតាមដានទីតាំងតាមវិធី stream (ភាគច្រើន `stream_position_profits()`) ហើយបញ្ឈប់ឲ្យស្អាតពេលចុច `Ctrl+C` តាម event បោះបង់។ មើល [stream gRPC](../All_Guides/GRPC_STREAM_MANAGEMENT.md) សម្រាប់របៀប stream។

## របៀបរត់ដែលប្រើរួម

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) connect
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) configure + run an orchestrator
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) disconnect
    await account.disconnect()

asyncio.run(main())
```

វិធីលឿនបំផុតសម្រាប់សាក គឺម៉ឺនុយ៖

```bash
cd examples
python main.py              # interactive menu
python main.py trailing     # or run one directly: trailing / scaler / grid / risk / rebalancer
```

## ឥរិយាបថរួម

- **សុវត្ថិភាពលើ demo៖** demo នីមួយៗបើកទីតាំងសាកតូចៗផ្ទាល់ខ្លួន ហើយពេលចេញបិទ **តែទីតាំងទាំងនោះ**។
- **pip និង point៖** ទំហំ pip គណនាតាម symbol (លើ symbol ដែលមាន 3 ឬ 5 ខ្ទង់ 1 pip = 10 point)។
- **សាកមិនប៉ះគណនី៖** orchestrator ភាគច្រើនទទួល `dry_run=True` ដើម្បីកត់ order ដែលនឹងដាក់ ដោយមិនប៉ះគណនី។
- **បញ្ឈប់ឲ្យស្អាត៖** `Ctrl+C` បោះបង់ stream ហើយសម្អាត order រង់ចាំ និងទីតាំង។

---

## ឯកសារពាក់ព័ន្ធ

- [MT5Account — ទិដ្ឋភាពទូទៅ](../MT5Account/MT5Account.Master.Overview.md) — API gRPC ស្រទាប់ទាប។
- [MT5Service](../MT5Service/MT5Service.Overview.md) — facade ដែលមានប្រភេទ Python។
- [MT5Sugar — ទិដ្ឋភាពទូទៅ](../MT5Sugar/MT5Sugar.Master.Overview.md) — ជំនួយស្រទាប់ខ្ពស់។
- [stream gRPC](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — ការជាវ និងការបោះបង់។
- [Sync និង async](../All_Guides/SYNC_VS_ASYNC.md) — របៀប async។
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — សរសេរយុទ្ធសាស្ត្ររបស់អ្នក។

## ចូលមើលរហ័ស

- [រំកិល SL (Trailing Stop)](Orchestrators/TrailingStop.md)
- [បន្ថែមទំហំ (Position Scaler)](Orchestrators/PositionScaler.md)
- [ជួញដូរ Grid (Grid Trader)](Orchestrators/GridTrader.md)
- [គ្រប់គ្រងហានិភ័យ (Risk Manager)](Orchestrators/RiskManager.md)
- [រៀបទម្ងន់ (Portfolio Rebalancer)](Orchestrators/PortfolioRebalancer.md)

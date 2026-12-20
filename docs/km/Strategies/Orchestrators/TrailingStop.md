# រំកិល SL តាមតម្លៃ (Trailing Stop)

> គ្រប់គ្រង SL ឲ្យតាមតម្លៃដោយស្វ័យប្រវត្តិ ព្រមទាំងបិទស្វ័យប្រវត្តិតាមលក្ខខណ្ឌ។ បើកទីតាំងសាក មើលពួកវាតាមទិន្នន័យដែលមកដល់ភ្លាម ហើយរំកិល SL ឲ្យជិតតម្លៃ ដើម្បីរក្សាចំណេញ — ព្រមទាំងបិទទីតាំងដែលជាប់គាំង ឬកំពុងខាត។

!!! warning "បង្ហាញតែប៉ុណ្ណោះ — មិនទាន់រួចសម្រាប់ប្រើពិត"
    orchestrator នេះបង្ហាញគំនិតយុទ្ធសាស្ត្រ និងការហៅ API ពីក្រោយវា។ ការដាក់ឲ្យប្រើពិត ត្រូវការទំហំទីតាំងត្រឹមត្រូវ ការគ្រប់គ្រង slippage កំណត់ហេតុ ការតាមដាន និងការសាកល្បងឲ្យបានច្រើន។ រត់វាលើ **គណនី demo** តែប៉ុណ្ណោះ។

→ ប្រភព៖ [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## វាធ្វើអ្វី

រក្សា SL ការពារ ឲ្យតាមក្រោយទីតាំងចំណេញ ដើម្បីពេលតម្លៃបត់ អ្នកនៅរក្សាចំណេញភាគច្រើន មិនបាត់អស់។ វាក៏មានច្រកចេញសុវត្ថិភាពពីរ៖ កំណត់ខាតរឹង និង timeout បើមិនបានលទ្ធផលទាន់ពេល។

វាគ្រប់គ្រង **តែទីតាំងដែលវាបានបើក** (តាម ticket) ដូច្នេះផ្នែកដែលនៅសល់នៃគណនីអ្នកមិនត្រូវប៉ះ។

## របៀបដំណើរការ

1. បើកទីតាំងសាក 2 ដោយស្វ័យប្រវត្តិ (BUY + SELL, `0.01` lot មួយៗ)។
2. stream ចំណេញ/ខាតអណ្តែតដែលមកដល់ភ្លាម តាម `stream_position_profits()` រៀងរាល់វិនាទី។
3. **ពិនិត្យបិទស្វ័យប្រវត្តិ** (រាល់ពេលមានបច្ចុប្បន្នភាព)៖
   - ខាតលើស `max_loss_pips` → បិទភ្លាម
   - ចំណេញមិនទាន់ដល់ `activation_profit_pips` ក្នុង `max_wait_minutes` → បិទ
4. **បើក SL តាមតម្លៃ** (ចំណេញ ≥ `activation_profit_pips`)៖
   - SL ចាប់ផ្តើមតាមតម្លៃ នៅចម្ងាយ `trail_distance_pips` ពីក្រោយ
   - SL រំកិលតែទិសដែលមានប្រយោជន៍ (វាមិនបន្ធូរថយ)
5. បង្ហាញស្ថានភាពលម្អិត ព្រមទាំងពេលរាប់ថយក្រោយ រៀងរាល់ 30 វិនាទី។
6. រត់អស់ `duration_minutes` រួចបង្ហាញសង្ខេបជាមួយចំណេញ/ខាតសរុប។

## ប៉ារ៉ាម៉ែត្រ

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | លំនាំដើម | ការពិពណ៌នា |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | facade ដែលមានប្រភេទ Python សម្រាប់ stream, តម្លៃ និង `modify_order`។ |
| `sugar` | `MT5Sugar` | — | ជំនួយស្រទាប់ខ្ពស់ (`buy_market`, `close_position`, `get_symbol_info`)។ |
| `trail_distance_pips` | `float` | `20.0` | ចម្ងាយរវាងតម្លៃ និង SL ពេល SL តាមតម្លៃ ដំណើរការ។ |
| `activation_profit_pips` | `float` | `30.0` | ចំណេញអប្បបរមា មុនពេល SL តាមតម្លៃ បើក។ |
| `update_interval_ms` | `int` | `1000` | រំពេលដែល stream ទីតាំងរាយការណ៍ (ms)។ |
| `symbols` | `list \| None` | `None` | កំណត់ត្រឹម symbol ទាំងនេះ (`None` = ទាំងអស់)។ |
| `dry_run` | `bool` | `False` | កត់សកម្មភាពដែលចង់ធ្វើ ដោយមិនកែ order។ |
| `max_wait_minutes` | `float` | `2.0` | បិទស្វ័យប្រវត្តិ បើ SL តាមតម្លៃ មិនបានបើកក្នុងពេលនេះ។ |
| `max_loss_pips` | `float` | `50.0` | បិទស្វ័យប្រវត្តិ ពេលខាតលើសកម្រិតនេះ។ |
| `managed_tickets` | `list \| None` | `None` | គ្រប់គ្រងតែ ticket ទាំងនេះ (`None` = គ្រប់ទីតាំង)។ |

`await start(duration_minutes=3.0, cancellation_event=None)` រត់រង្វិល។

## ឧទាហរណ៍ស្ថានភាព

BUY EURUSD នៅ 1.2000 — ចម្ងាយតាម 20 pip, បើកនៅ 30 pip, ខាតអតិបរមា 50 pip, រង់ចាំអតិបរមា 2 នាទី។

- **ចំណេញ៖** តម្លៃ → 1.2040 (+40 pip) ចាប់ផ្តើមតាម រួចដាក់ SL នៅ 1.2020។ តម្លៃ → 1.2060 (+60 pip), SL → 1.2040។ តម្លៃបត់មក 1.2038 → SL នៅ 1.2040 ត្រូវ = **រក្សា +40 pip**។
- **មិនបានបើក៖** តម្លៃវិល ±10 pip អស់ 2 នាទី (មិនដល់ +30 pip) → បិទស្វ័យប្រវត្តិជិតចំណុចស្មើ។
- **ខាតធំ៖** តម្លៃធ្លាក់ដល់ 1.1950 (−50 pip) → បិទស្វ័យប្រវត្តិនៅកំណត់ខាត។

## របៀបរត់

```bash
cd examples
python main.py trailing      # or: trailingstop, or menu item [11]
```

## ការប្រើខ្លី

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

## វិធី API ដែលប្រើ

- **MT5Service៖** `stream_position_profits()` (ស្នូល), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`។
- **MT5Sugar៖** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`។

## កំណត់សម្គាល់

- រំកិល SL **តែ** ទិសដែលមានប្រយោជន៍ — វារក្សាចំណេញឲ្យជាប់ មិនពង្រីកហានិភ័យ។
- ទំហំ pip គណនាតាម symbol៖ លើ symbol ដែលមាន 3 ឬ 5 ខ្ទង់ 1 pip = 10 point។
- stream (1 វិនាទី) រក្សាការពន្យារពេលឲ្យទាប។ `Ctrl+C` បញ្ឈប់ឲ្យស្អាតតាម event បោះបង់។
- `dry_run=True` កត់រាល់ចេតនាកែ order ឬបិទ ដោយមិនប៉ះគណនី — ប្រើវាដើម្បីមើលការសម្រេចដោយសុវត្ថិភាព។

## មើលផងដែរ

- [Strategies — ទិដ្ឋភាពទូទៅ](../Strategies.Master.Overview.md)
- [បន្ថែមទំហំ (Position Scaler)](PositionScaler.md) · [គ្រប់គ្រងហានិភ័យ (Risk Manager)](RiskManager.md)
- [stream gRPC](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar — ទិដ្ឋភាពទូទៅ](../../MT5Sugar/MT5Sugar.Master.Overview.md)

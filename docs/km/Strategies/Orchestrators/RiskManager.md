# គ្រប់គ្រងហានិភ័យគណនី (Risk Manager)

> អ្នកយាមគណនី តាមទិន្នន័យដែលមកដល់ភ្លាម៖ វាមើលសភាពគណនី ហើយ **បិទអស់** ភ្លាមពេលដែនកំណត់ហានិភ័យណាមួយត្រូវល្មើស — drawdown, ខាតប្រចាំថ្ងៃ, កម្រិត margin ឬចំនួនទីតាំង។

!!! warning "បង្ហាញតែប៉ុណ្ណោះ — មិនទាន់រួចសម្រាប់ប្រើពិត"
    orchestrator នេះបង្ហាញគំនិតយុទ្ធសាស្ត្រ និងការហៅ API ពីក្រោយវា។ ការដាក់ឲ្យប្រើពិត ត្រូវការការគ្រប់គ្រងហានិភ័យគ្រប់ជ្រុង ការដោះស្រាយកំហុស កំណត់ហេតុ ការតាមដាន និងការសាកល្បងឲ្យបានច្រើន។ រត់វាលើ **គណនី demo** តែប៉ុណ្ណោះ។

→ ប្រភព៖ [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## វាធ្វើអ្វី

កត់ balance ដើម រួចតាមដានទីតាំងបើក **ទាំងអស់** តាមទិន្នន័យដែលមកដល់ភ្លាម។ បើកម្រិតដែលបានកំណត់ណាមួយត្រូវល្មើស វាបិទគ្រប់ទីតាំងម្ដង ដើម្បីការពារគណនីពី drawdown ដែលរត់បន្ត, margin call និងការបើកធំលើស។ ខុសពី orchestrator ផ្សេង វាមើលគណនីទាំងមូល មិនមែនគ្រប់គ្រងយុទ្ធសាស្ត្រតែមួយ។

## របៀបដំណើរការ

1. បើកទីតាំងសាក 2 (BUY + SELL, `0.01` lot) សម្រាប់ demo។
2. កត់ balance ដើមរបស់គណនី។
3. stream ចំណេញ/ខាតអណ្តែតរបស់គ្រប់ទីតាំងតាម `stream_position_profits()`។
4. រៀងរាល់ប្រហែល 10 វិនាទី បង្ហាញ៖ drawdown បច្ចុប្បន្ន, ចំណេញ/ខាតប្រចាំថ្ងៃជាភាគរយ, កម្រិត margin, ចំនួនទីតាំងបើក, ចំណេញ/ខាតសរុប។
5. **ការការពារស្វ័យប្រវត្តិ** — បិទគ្រប់ទីតាំង បើដែនកំណត់ណាមួយត្រូវល្មើស៖
   - drawdown > `max_drawdown_percent`
   - ខាតប្រចាំថ្ងៃ > `max_daily_loss_percent`
   - កម្រិត margin < `min_margin_level`
   - ទីតាំងបើក > `max_positions`
6. កត់ហេតុរាល់ការល្មើស និងការបិទ រួចបង្ហាញរបាយការណ៍ហានិភ័យចុងក្រោយ។ ទីតាំងសាកត្រូវសម្អាតពេលចេញ។

## ប៉ារ៉ាម៉ែត្រ

ពេលបង្កើត វាទទួល `service` និង `RiskLimits` ដែលអាចមិនដាក់៖

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

វាលរបស់ `RiskLimits`៖

| វាល | ប្រភេទ | លំនាំដើម | ការពិពណ៌នា |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | បិទអស់ បើ equity ធ្លាក់ពី balance ដើម ដល់កម្រិតនេះ។ |
| `max_daily_loss_percent` | `float` | `5.0` | បិទអស់ បើខាតថ្ងៃនេះលើសកម្រិតនេះ។ |
| `min_margin_level` | `float` | `150.0` | បិទអស់ បើកម្រិត margin ធ្លាក់ក្រោមនេះ (%)។ |
| `max_positions` | `int` | `10` | បិទអស់ បើទីតាំងបើកលើសចំនួននេះ។ |
| `max_risk_per_trade_percent` | `float` | `2.0` | ទុកសម្រាប់ពេលក្រោយ សម្រាប់គណនាទំហំក្នុងមួយការជួញដូរ។ |

`await start(duration_minutes=3.0)` រត់ការតាមដាន។ (ធាតុម៉ឺនុយហៅអនុគមន៍រុំ `run_risk_manager_example()` របស់ម៉ូឌុល។)

## ឧទាហរណ៍ស្ថានភាព

- **Drawdown៖** ចាប់ផ្តើម $10,000 កំណត់ 10%។ equity → $8,900 (−11%) → បិទទីតាំងទាំង 3។
- **ខាតប្រចាំថ្ងៃ៖** កំណត់ 5% ($500)។ ថ្ងៃនេះ −$550 (−5.5%) → បិទអស់។
- **ការពារ margin call៖** កម្រិត margin 140% < 150% → បិទ ដើម្បីឲ្យ margin នៅទំនេរ។
- **ដែនកំណត់ទីតាំង៖** បើក 12 > 10 → បិទអស់។

## របៀបរត់

```bash
cd examples
python main.py risk          # or: riskmanager, or menu item [14]
```

## ការប្រើខ្លី

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits lives in the orchestrator module (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # more room
        max_daily_loss_percent=3.0,  # stricter daily cap
        min_margin_level=200.0,      # higher margin buffer
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## វិធី API ដែលប្រើ

- **MT5Service៖** `stream_position_profits()` (ស្នូល), `get_opened_orders()`, `get_account_summary()`, `close_order()` (បិទច្រើនពេលល្មើស តាម `OrderCloseRequest`)។
- **MT5Sugar៖** `buy_market()` / `sell_market()` — ប្រើតែដោយជំនួយ demo ដែលបើកទីតាំងសាក (orchestrator ខ្លួនឯងទទួលតែ `service`)។

## កំណត់សម្គាល់

- នេះជាការការពារគណនីទាំងមូល — វាធ្វើលើទីតាំងបើក **គ្រប់មុខ** មិនត្រឹមទីតាំងដែលវាបើកទេ (លើកលែងពេល demo សម្អាត បិទតែទីតាំងសាករបស់វា)។
- រាល់ពេល stream មកបច្ចុប្បន្នភាព វាពិនិត្យកម្រិតកំណត់ ដូច្នេះពេលល្មើស វាបិទស្ទើរតែភ្លាម។
- ដាក់វាជាមួយ orchestrator ផ្សេង ក្នុងកូដរត់របស់អ្នក ដើម្បីមានសំណាញ់សុវត្ថិភាព។

## មើលផងដែរ

- [Strategies — ទិដ្ឋភាពទូទៅ](../Strategies.Master.Overview.md)
- [រំកិល SL (Trailing Stop)](TrailingStop.md) · [បន្ថែមទំហំ (Position Scaler)](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar — ទិដ្ឋភាពទូទៅ](../../MT5Sugar/MT5Sugar.Master.Overview.md)

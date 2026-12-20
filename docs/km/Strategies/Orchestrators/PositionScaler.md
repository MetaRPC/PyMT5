# បន្ថែមទំហំទីតាំងតាមកម្រិត (Position Scaler)

> បន្ថែមទំហំលើទីតាំងដែលមាន នៅកម្រិតតម្លៃដែលបានកំណត់ទុក — ទាំង **pyramiding** លើទីតាំងចំណេញ ឬ **averaging** លើទីតាំងខាត — ដោយនៅក្រោមកំណត់ទំហំសរុបរឹង។

!!! warning "បង្ហាញតែប៉ុណ្ណោះ — មិនទាន់រួចសម្រាប់ប្រើពិត"
    orchestrator នេះបង្ហាញគំនិតយុទ្ធសាស្ត្រ និងការហៅ API ពីក្រោយវា។ ការដាក់ឲ្យប្រើពិត ត្រូវការទំហំទីតាំងត្រឹមត្រូវ ការគ្រប់គ្រង slippage កំណត់ហេតុ ការតាមដាន និងការសាកល្បងឲ្យបានច្រើន។ រត់វាលើ **គណនី demo** តែប៉ុណ្ណោះ។

→ ប្រភព៖ [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## វាធ្វើអ្វី

បន្ថែមទំហំលើទីតាំងមូលដ្ឋានតែមួយ ជាជំហាន។ រាល់ពេលតម្លៃដល់កម្រិតបន្ទាប់ដែលបានកំណត់ វាបន្ថែមចំណែកទំហំ ហើយកត់ថាកម្រិតនោះបានដំណើរការហើយ (ដើម្បីមិនបន្ថែមស្ទួនកម្រិតដដែល)។ ទំហំសរុបតែងនៅក្រោម `max_total_volume`។

## របៀបដំណើរការ

1. រើសទីតាំងមូលដ្ឋាន (បើកទីតាំងសាក បើមិនបានដាក់ចូល) ហើយ stream ចំណេញ/ខាតអណ្តែតរបស់វាតាម `stream_position_profits()`។
2. រាល់បច្ចុប្បន្នភាព វាស់ចំណេញ/ខាតជា pip ធៀបនឹង `scale_levels_pips` ដែលបានកំណត់។
3. ពេលដល់កម្រិត បន្ថែម `scale_volume_percent` នៃទំហំមូលដ្ឋាន — ឲ្យតែទំហំសរុបថ្មីនៅក្រោម `max_total_volume` ហើយ margin គ្រប់។
4. កម្រិតនីមួយៗដំណើរការ **ម្ដង**។ របារដំណើរការផ្ទាល់ និងស្ថានភាពតាមពេល បង្ហាញទំហំសរុប និងចំនួនដងដែលបានបន្ថែម។

### របៀបពីរ

- **Pyramiding** (តាមនិន្នាការ)៖ បន្ថែមលើទីតាំង **ចំណេញ** នៅ `+30/+60/+90` pip។ ហានិភ័យទាបជាង ត្រូវការនិន្នាការពិត។
- **Averaging** (តម្លៃត្រឡប់មកមធ្យម)៖ បន្ថែមលើទីតាំង **ខាត** នៅ `-30/-60/-90` pip។ ហានិភ័យខ្ពស់ជាង — ប្រើដែនកំណត់តឹង។

## ប៉ារ៉ាម៉ែត្រ

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | លំនាំដើម | ការពិពណ៌នា |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | stream, តម្លៃ, សង្ខេបគណនី។ |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, ជំនួយ margin និង symbol, `close_position`។ |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` ឬ `AVERAGING`។ |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | កម្រិត pip ដែលត្រូវបន្ថែមទំហំ។ |
| `scale_volume_percent` | `float` | `50.0` | ភាគរយនៃទំហំមូលដ្ឋាន ដែលបន្ថែមក្នុងមួយកម្រិត។ |
| `max_total_volume` | `float` | `0.50` | កំណត់រឹងលើទំហំបូក (lot)។ |
| `update_interval_ms` | `int` | `1000` | ចន្លោះ stream ទីតាំង (ms)។ |
| `dry_run` | `bool` | `False` | សាកការបន្ថែម ដោយមិនដាក់ order។ |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` រត់រង្វិល។ បើមិនដាក់ `base_ticket` ចូល demo បើកទីតាំងសាកផ្ទាល់ខ្លួន។

## ឧទាហរណ៍ស្ថានភាព (pyramiding)

BUY EURUSD នៅ 1.2000, ទំហំមូលដ្ឋាន `0.10`, កម្រិត `+30/+60/+90`, បន្ថែម 50% (`0.05`) ក្នុងមួយកម្រិត, កំណត់ `0.30`៖

- តម្លៃ → 1.2030 (+30 pip) → បន្ថែម 0.05 → សរុប 0.15
- តម្លៃ → 1.2060 (+60 pip) → បន្ថែម 0.05 → សរុប 0.20
- តម្លៃ → 1.2090 (+90 pip) → បន្ថែម 0.05 → សរុប 0.25

## របៀបរត់

```bash
cd examples
python main.py scaler        # or: positionscaler, or menu item [12]
```

## ការប្រើខ្លី

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType lives in the orchestrator module (12_position_scaler.py)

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

## វិធី API ដែលប្រើ

- **MT5Service៖** `stream_position_profits()` (ស្នូល), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`។
- **MT5Sugar៖** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`។

## កំណត់សម្គាល់

- គោរព `max_total_volume` ជានិច្ច ហើយពិនិត្យ margin ទំនេរ មុនបន្ថែម។
- **Averaging** បន្ថែមលើទីតាំងខាត — នេះជារបៀបហានិភ័យខ្ពស់ជាង។ រក្សា `max_total_volume` ឲ្យតូច។
- demo បើកទីតាំងសាកតូច 2 ប្រើមុខទីមួយជាមូលដ្ឋាន មុខទីពីរជាបម្រុង ហើយពេលចេញបិទ **តែ** ទីតាំងសាករបស់វា។

## មើលផងដែរ

- [Strategies — ទិដ្ឋភាពទូទៅ](../Strategies.Master.Overview.md)
- [រំកិល SL (Trailing Stop)](TrailingStop.md) · [គ្រប់គ្រងហានិភ័យ (Risk Manager)](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar — ទិដ្ឋភាពទូទៅ](../../MT5Sugar/MT5Sugar.Master.Overview.md)

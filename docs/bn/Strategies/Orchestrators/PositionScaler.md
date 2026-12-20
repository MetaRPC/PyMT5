# Position Scaler Orchestrator

> পূর্বনির্ধারিত price level-এ বিদ্যমান position-এর volume বাড়ায়—লাভজনক position-এ **pyramiding** অথবা লোকসানে থাকা position-এ **averaging** করে—এবং মোট volume-এর নির্ধারিত সর্বোচ্চ সীমা মেনে চলে।

!!! warning "শুধু প্রদর্শনের জন্য — production ব্যবহারের উপযোগী নয়"
    এই orchestrator-এ strategy-র ধারণা এবং এর পেছনের API call দেখানো হয়েছে। বাস্তবে চালাতে হলে সঠিক position sizing, slippage control, logging, monitoring এবং ব্যাপক testing দরকার। এটি কেবল **demo account**-এ চালান।

→ Source: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## এটি কী করে

একটি base position-কে ধাপে ধাপে বড় করে। Price পরের নির্ধারিত level-এ পৌঁছালে volume-এর একটি অংশ যোগ করে এবং সেই level-টি কার্যকর হয়েছে বলে নথিভুক্ত করে, যাতে একই level-এ আবার volume যোগ না হয়। মোট exposure সব সময় `max_total_volume`-এর মধ্যে সীমাবদ্ধ থাকে।

## কীভাবে কাজ করে

1. একটি base position বেছে নেয় (কোনো position দেওয়া না থাকলে পরীক্ষার জন্য position খোলে) এবং `stream_position_profits()` দিয়ে তার P&L stream করে।
2. প্রতিটি update-এ নির্ধারিত `scale_levels_pips`-এর তুলনায় pip-এ profit/loss মাপে।
3. কোনো level-এ পৌঁছালে base volume-এর `scale_volume_percent` যোগ করে—শর্ত হলো নতুন মোট volume `max_total_volume`-এর নিচে থাকতে হবে এবং margin যথেষ্ট হতে হবে।
4. প্রতিটি level কেবল **একবার** কার্যকর হয়। Live progress bar এবং নির্দিষ্ট বিরতিতে status-এ মোট volume ও scale-এর সংখ্যা দেখানো হয়।

### দুটি mode

- **Pyramiding** (trend অনুসরণ): **লাভজনক** position-এ `+30/+60/+90` pips-এ volume যোগ করে। ঝুঁকি তুলনামূলক কম, তবে market-এ সত্যিকারের trend থাকা দরকার।
- **Averaging** (mean reversion): **লোকসানে থাকা** position-এ `−30/−60/−90` pips-এ volume যোগ করে। ঝুঁকি বেশি—কঠোর limit ব্যবহার করুন।

## প্যারামিটার

| Parameter | Type | Default | Meaning |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming, quote এবং account summary দেয়। |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, margin ও symbol helper এবং `close_position` দেয়। |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` অথবা `AVERAGING`। |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | যে pip level-গুলোতে volume যোগ হবে। |
| `scale_volume_percent` | `float` | `50.0` | প্রতি level-এ base volume-এর যে শতাংশ যোগ হবে। |
| `max_total_volume` | `float` | `0.50` | সম্মিলিত volume-এর কঠোর সর্বোচ্চ সীমা (lot)। |
| `update_interval_ms` | `int` | `1000` | Position stream-এর বিরতি (ms)। |
| `dry_run` | `bool` | `False` | বাস্তবে কার্যকর না করে volume যোগ করার simulation চালায়। |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` loop চালায়। `base_ticket` না দিলে demo নিজেই পরীক্ষার position খোলে।

## উদাহরণ: pyramiding

1.2000 দামে EURUSD BUY, base volume `0.10`, level `+30/+60/+90`, প্রতি level-এ 50% (`0.05`) যোগ, সর্বোচ্চ সীমা `0.30`:

- price → 1.2030 (+30p) → 0.05 যোগ → মোট 0.15
- price → 1.2060 (+60p) → 0.05 যোগ → মোট 0.20
- price → 1.2090 (+90p) → 0.05 যোগ → মোট 0.25

## চালান

```bash
cd examples
python main.py scaler        # অথবা: positionscaler, or menu item [12]
```

## ন্যূনতম ব্যবহার

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType orchestrator module-এ আছে (12_position_scaler.py)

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

## ব্যবহৃত API method

- **MT5Service:** `stream_position_profits()` (মূল method), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`।
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`।

## নোট

- সব সময় `max_total_volume` মেনে চলে এবং volume যোগ করার আগে free margin পরীক্ষা করে।
- **Averaging** লোকসানে থাকা position-এ volume বাড়ায়—এটি বেশি ঝুঁকির mode; `max_total_volume` কম রাখুন।
- Demo দুটি ছোট পরীক্ষামূলক position খোলে, প্রথমটিকে base এবং দ্বিতীয়টিকে backup হিসেবে ব্যবহার করে, এবং শেষ হলে **শুধু নিজের খোলা পরীক্ষামূলক position-গুলোই** বন্ধ করে।

## আরও দেখুন

- [Strategies — Master Overview](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

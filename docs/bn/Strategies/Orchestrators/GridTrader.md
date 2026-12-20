# Grid Trading Orchestrator

> বর্তমান price-এর চারপাশে নির্দিষ্ট দূরত্বে pending stop order-এর grid বসায়। কোনো order trigger হয়ে বন্ধ হলে সেই level-এ নতুন order বসায়—ফলে পুরো run জুড়ে grid সক্রিয় থাকে।

!!! warning "শুধু demonstration — production-এর জন্য প্রস্তুত নয়"
    এই orchestrator-এ strategy-র ধারণা ও এর পেছনের API call দেখানো হয়েছে। বাস্তবে ব্যবহার করতে হলে যথাযথ position sizing, slippage control, logging, monitoring এবং বিস্তৃত testing দরকার। এটি শুধু **demo account**-এ চালান।

→ Source: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## এটি কী করে

একটি কেন্দ্রীয় price-এর ওপরে ও নিচে নির্দিষ্ট pip দূরত্বে pending order-এর grid তৈরি করে। প্রতিটি order-এর take-profit পরের level-এ নির্ধারণ করা হয়। trigger হওয়া order TP-তে বন্ধ হলে সেই level-এ নতুন order বসায়, যাতে grid চলতে থাকে—range-এর মধ্যে ওঠানামা করা market-এর জন্য উপযোগী।

## যেভাবে কাজ করে

১. বর্তমান price পড়ে এবং সেটিকে কেন্দ্র ধরে grid level হিসাব করে।
২. pending order বসায়—hedging grid-এর জন্য ওপরে `BUY_STOP` এবং নিচে `SELL_STOP`।
৩. `stream_opened_tickets()` দিয়ে order/position ticket পর্যায়ক্রমে পরীক্ষা করে।
৪. কোনো level-এর order trigger হয়ে TP-তে বন্ধ হলে সেই level-এ নতুন order বসায়।
৫. `duration_minutes` সময় ধরে grid বজায় রাখে, তারপর বন্ধ হওয়ার সময় সব pending order cancel করে।

### দুটি mode

- **Hedging** (দুই দিকেই): ওপরে `BUY_STOP` + নিচে `SELL_STOP` — price দুই দিকেই ওঠানামা করলে সুযোগ নেয়।
- **Directional** (একদিকে): শুধু `BUY_STOP` অথবা শুধু `SELL_STOP` — স্পষ্ট trend অনুসরণ করে, trade কম হয়।

## Parameter

| Parameter | ধরন | ডিফল্ট | অর্থ |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | order দেওয়া, ticket stream ও quote-এর জন্য। |
| `sugar` | `MT5Sugar` | — | point/digits পেতে `get_symbol_info()` ব্যবহার করে। |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` or `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | level-গুলোর মধ্যকার দূরত্ব। |
| `levels_above` | `int` | `3` | কেন্দ্রের ওপরে level-এর সংখ্যা। |
| `levels_below` | `int` | `3` | কেন্দ্রের নিচে level-এর সংখ্যা। |
| `volume_per_level` | `float` | `0.01` | প্রতিটি order-এর volume। |
| `take_profit_pips` | `float \| None` | `None` | TP-এর দূরত্ব (`None` হলে `grid_step_pips` ব্যবহার করে)। |
| `update_interval_ms` | `int` | `1000` | polling-এর বিরতি (ms)। |
| `dry_run` | `bool` | `False` | বাস্তব order না দিয়ে simulation চালায়। |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` loop চালায়।

## Grid-এর উদাহরণ

EURUSD, কেন্দ্র 1.2000, ধাপ 20 pips, ওপরে 3টি / নিচে 3টি level (hedging):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

1.2020-এ BUY trigger হয়ে TP (1.2040)-তে বন্ধ হলে 1.2020-এ নতুন `BUY_STOP` বসানো হয়।

## চালান

```bash
cd examples
python main.py grid          # অথবা: gridtrading, or menu item [13]
```

## ন্যূনতম ব্যবহার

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

## ব্যবহৃত API method

- **MT5Service:** `stream_opened_tickets()` (মূল method, polling), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## নোট

- **range-bound** market-এ সবচেয়ে ভালো কাজ করে; একদিকে শক্তিশালী trend চললে ভুল দিকের stop বারবার trigger হতে পারে (তখন `DIRECTIONAL` ব্যবহার করুন)।
- `OrderSendRequest`-সহ `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` ব্যবহার করে; `close_order()` দিয়ে pending order cancel করে।
- ticket tracking **polling-ভিত্তিক** (`stream_opened_tickets()`), event-ভিত্তিক `stream_trade_updates()` নয়।
- সুশৃঙ্খলভাবে বন্ধ হওয়ার সময় grid-এর তৈরি সব pending order cancel করে।

## আরও দেখুন

- [Strategies — প্রধান পরিচিতি](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)

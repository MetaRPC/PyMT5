# Portfolio Rebalancer Orchestrator

> একাধিক symbol-সহ portfolio-কে নির্ধারিত অনুপাতে রাখে। account equity অনুযায়ী position-এর size হিসাব করে, প্রতিটি symbol-এর অংশ পর্যবেক্ষণ করে, এবং বরাদ্দ নির্ধারিত সীমা ছাড়ালে trade করে সেটি আবার লক্ষ্যমাত্রায় আনে।

!!! warning "শুধু demonstration — production-এর জন্য প্রস্তুত নয়"
    এই orchestrator-এ strategy-র ধারণা ও এর পেছনের API call দেখানো হয়েছে। বাস্তবে ব্যবহার করতে হলে যথাযথ position sizing, slippage control, logging, monitoring এবং বিস্তৃত testing দরকার। এটি শুধু **demo account**-এ চালান।

→ Source: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## এটি কী করে

একাধিক symbol-এ নির্ধারিত বরাদ্দ বজায় রাখে (যেমন EURUSD 40% / GBPUSD 30% / USDJPY 30%)। বর্তমান equity থেকে প্রতিটি লক্ষ্যের জন্য উপযুক্ত volume হিসাব করে, position খোলে, তারপর equity-তে প্রতিটি symbol-এর অংশ পর্যবেক্ষণ করে। কোনো symbol-এর অংশ `rebalance_threshold` ছাড়ালে trade করে লক্ষ্যমাত্রার অনুপাতে ফিরিয়ে আনে।

## যেভাবে কাজ করে

১. account equity পড়ে এবং লক্ষ্য percentage অনুযায়ী প্রতিটি symbol-এর volume হিসাব করে।
   *(যেমন equity $9,600 হলে → EURUSD 40% ≈ 0.64 lot, GBPUSD 30% ≈ 0.48 lot)*
২. portfolio-র position খোলে (প্রতি লক্ষ্যে একটি করে)।
৩. `stream_position_profits()` দিয়ে P&L stream করে এবং প্রতিটি symbol-এর বর্তমান অংশ আবার হিসাব করে।
৪. কোনো symbol-এর বিচ্যুতি `rebalance_threshold` ছাড়ালে rebalance করে—অতিরিক্ত বরাদ্দের symbol কমায়, আর কম বরাদ্দের symbol-এ যোগ করে।
৫. `duration_minutes` সময় ধরে চলে, তারপর বন্ধ হওয়ার সময় portfolio-র সব position বন্ধ করে।

## Parameter

| Parameter | ধরন | ডিফল্ট | অর্থ |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | streaming ও quote-এর জন্য। |
| `sugar` | `MT5Sugar` | — | account-এর তথ্য, position, symbol-এর তথ্য, খোলা/বন্ধ করা। |
| `targets` | `list[PortfolioTarget]` | — | লক্ষ্য বরাদ্দ (নিচে দেখুন)। |
| `rebalance_threshold` | `float` | `5.0` | rebalance চালু করার ন্যূনতম বিচ্যুতি %। |
| `check_interval_ms` | `int` | `5000` | কত বিরতিতে বরাদ্দ আবার পরীক্ষা হবে (ms)। |
| `dry_run` | `bool` | `False` | rebalance execute না করে log-এ দেখায়। |

`PortfolioTarget`-এর field: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` or `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` runs the loop.

## উদাহরণ পরিস্থিতি

লক্ষ্য: EURUSD 40% / GBPUSD 30% / USDJPY 30%। price বদলানোর পর EURUSD-এর অংশ 50% (+10%), আর GBPUSD ও USDJPY-এর অংশ 25% করে (−5%) হলে rebalance করে → EURUSD কমায়, GBPUSD ও USDJPY বাড়ায় → আবার 40/30/30 অনুপাতে ফেরে।

## চালান

```bash
cd examples
python main.py rebalancer    # অথবা: portfolio, or menu item [15]
```

## ন্যূনতম ব্যবহার

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget orchestrator module-এ আছে (15_portfolio_rebalancer.py)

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

## ব্যবহৃত API method

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (`OrderCloseRequest` দিয়ে position বন্ধ করে).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## নোট

- equity ও লক্ষ্য percentage থেকে volume হিসাব হয়, তাই demo-র position বেশ বড় হতে পারে (প্রায়ই প্রতিটি 0.5–1.0 lot); নিরাপত্তার জন্য সর্বোচ্চ 5.0 lot-এর সীমা আছে।
- demo-টি **DEMO-compatible**: সাধারণ margin estimate (প্রতি lot-এ ≈ $6,000) ব্যবহার করে এবং `order_check()` / `order_calc_margin()` চালায় না।
- run শেষ হলে portfolio-র সব position স্বয়ংক্রিয়ভাবে বন্ধ হয়।

## আরও দেখুন

- [Strategies — Master Overview](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

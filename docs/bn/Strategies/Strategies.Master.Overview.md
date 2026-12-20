# Strategies — প্রধান পরিচিতি

> এক নজরে জানুন: PyMT5 SDK-তে কোন orchestrator-গুলো আছে, কীভাবে বেছে নেবেন, কীভাবে চালাবেন, এবং প্রতিটি strategy spec-এর লিংক।

---

!!! warning "শুধু শেখা ও demonstration-এর জন্য"
    এখানকার প্রতিটি orchestrator হলো **demonstration example**—PyMT5 API দেখানোর পাশাপাশি নিজের strategy তৈরির template হিসেবেও ব্যবহার করা যায়। এগুলো **production-ready trading system নয়**: market analysis সরলীকৃত, risk control সীমিত, আর execution logic প্রাথমিক পর্যায়ের (slippage সামলানো বা প্রতিকূল অবস্থা শনাক্ত করার ব্যবস্থা নেই)।

    **শুধু demo account ব্যবহার করুন।** live trading-এর আগে প্রতিটি line বুঝে নিন, backtest করুন, দীর্ঘ সময় demo-তে forward-test করুন, যথাযথ risk management যোগ করুন, এবং monitoring/alerting ব্যবস্থা রাখুন। Trading-এ বড় ধরনের ক্ষতির ঝুঁকি আছে; নিজের সিদ্ধান্তের দায়িত্ব আপনার।

---

## Orchestrator-গুলো

পাঁচটিই [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators)-এ আছে এবং interactive menu (`examples/main.py`) থেকে চালানো যায়।

| # | Strategy | কী করে | কোন কাজে ভালো | চালানোর command |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | লাভে থাকা trade-এর পেছনে stop-loss এগিয়ে নিয়ে যায়; থেমে যাওয়া বা লোকসানের trade স্বয়ংক্রিয়ভাবে বন্ধ করে। | ঝুঁকি নিয়ন্ত্রণে রেখে profit বাড়তে দেওয়া | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | volume-এর নির্দিষ্ট level-এ position বাড়ায় — pyramiding বা averaging করে — তবে volume-এর সর্বোচ্চ সীমা মেনে চলে। | দামের চলনের সঙ্গে ধাপে ধাপে position বাড়ানো | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | pending order-এর grid; order পূরণ হলে নতুন level বসায়। | একটি range-এর মধ্যে ওঠানামা করা market | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | পুরো account-এর risk নজরে রাখে; নির্ধারিত সীমা ভাঙলে সব position বন্ধ করে। | account সুরক্ষিত রাখা | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | একাধিক symbol-এ বরাদ্দকে নির্ধারিত অনুপাতে রাখে। | একাধিক symbol-সহ portfolio | `python main.py rebalancer` |

## লক্ষ্য অনুযায়ী বেছে নিন

- **খোলা লাভজনক trade সুরক্ষিত করতে** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **ধাপে ধাপে বড় position তৈরি করতে** → [Position Scaler](Orchestrators/PositionScaler.md)
- **sideways range-এ স্বয়ংক্রিয়ভাবে trade করতে** → [Grid Trader](Orchestrators/GridTrader.md)
- **account-স্তরের risk limit প্রয়োগ করতে** → [Risk Manager](Orchestrators/RiskManager.md)
- **একাধিক symbol নির্দিষ্ট অনুপাতে রাখতে** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## SDK-তে orchestrator-এর অবস্থান

Orchestrator-গুলো three-layer API-এর ওপর কাজ করে — এগুলো সাধারণ Python class, যা `MT5Service` ও `MT5Sugar` ব্যবহার করে:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  async loop চালায়, position-এর P&L stream করে, সিদ্ধান্ত নেয় এবং trade করে
        ▼
MT5Sugar      high-level helper  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    type-সহ facade        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    low-level gRPC
```

প্রতিটি orchestrator **async**। এটি streaming method (সাধারণত `stream_position_profits()`) দিয়ে position পর্যবেক্ষণ করে এবং cancellation event-এর মাধ্যমে `Ctrl+C` পেলে সুশৃঙ্খলভাবে বন্ধ হয়। streaming কীভাবে কাজ করে জানতে [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) দেখুন।

## সাধারণভাবে চালানোর ধাপ

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # ১) সংযোগ করুন
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # ২) orchestrator configure করে চালান
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # ৩) সংযোগ বিচ্ছিন্ন করুন
    await account.disconnect()

asyncio.run(main())
```

এগুলোর যেকোনোটি দ্রুত চালিয়ে দেখতে menu ব্যবহার করুন:

```bash
cd examples
python main.py              # interactive menu
python main.py trailing     # অথবা সরাসরি একটি চালান: trailing / scaler / grid / risk / rebalancer
```

## সবার ক্ষেত্রে একই আচরণ

- **Demo-তে নিরাপদ:** প্রতিটি demo নিজস্ব ছোট test position খোলে এবং বন্ধ হওয়ার সময় **শুধু সেগুলোই** বন্ধ করে।
- **Pips ও points:** প্রতিটি symbol অনুযায়ী pip size নির্ধারিত হয় (3/5-digit symbol-এ 1 pip = 10 points)।
- **Dry run:** অধিকাংশ orchestrator-এ `dry_run=True` দিলে account-এ trade না করেই কী trade করার কথা ছিল তা log-এ দেখায়।
- **সুশৃঙ্খলভাবে বন্ধ:** `Ctrl+C` দিলে stream cancel হয় এবং pending order/position পরিষ্কার করা হয়।

---

## সংশ্লিষ্ট ডকুমেন্টেশন

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — low-level gRPC API।
- [MT5Service](../MT5Service/MT5Service.Overview.md) — type-সহ wrapper method।
- [MT5Sugar — Master Overview](../MT5Sugar/MT5Sugar.Master.Overview.md) — high-level helper।
- [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — subscription ও cancellation।
- [Sync vs Async](../All_Guides/SYNC_VS_ASYNC.md) — async-এর ব্যবহারপদ্ধতি।
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — নিজের strategy লিখুন।

## দ্রুত লিংক

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

# Trailing Stop Orchestrator

> স্বয়ংক্রিয় trailing stop-loss পরিচালনা এবং বুদ্ধিমান auto-close। পরীক্ষামূলক position খোলে, real time-এ সেগুলো পর্যবেক্ষণ করে, লাভ ধরে রাখতে stop-loss-কে price-এর কাছাকাছি সরায়—আর যেসব position এগোয় না বা লোকসানে যায়, সেগুলো বন্ধ করে।

!!! warning "শুধু প্রদর্শনের জন্য — production ব্যবহারের উপযোগী নয়"
    এই orchestrator-এ strategy-র ধারণা এবং এর পেছনের API call দেখানো হয়েছে। বাস্তবে চালাতে হলে সঠিক position sizing, slippage control, logging, monitoring এবং ব্যাপক testing দরকার। এটি কেবল **demo account**-এ চালান।

→ Source: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## এটি কী করে

লাভজনক position-এর পেছনে protective stop-loss অনুসরণ করায়, যাতে price উল্টে গেলে অর্জিত লাভের বেশির ভাগ ধরে রাখা যায়। পাশাপাশি আরও দুটি নিরাপত্তামূলক exit কার্যকর করে: সর্বোচ্চ loss-এর কঠোর সীমা এবং নির্দিষ্ট সময়ে ফল না এলে position বন্ধ করার timeout।

এটি **শুধু নিজের খোলা position-গুলোই** পরিচালনা করে (ticket দিয়ে শনাক্ত করা হয়), তাই account-এর বাকি position-এ হাত দেয় না।

## কীভাবে কাজ করে

1. স্বয়ংক্রিয়ভাবে দুটি পরীক্ষামূলক position খোলে (BUY + SELL, প্রতিটি `0.01` lot)।
2. প্রতি সেকেন্ডে `stream_position_profits()` দিয়ে সেগুলোর live P&L stream করে।
3. **Auto-close পরীক্ষা** (প্রতিটি update-এ):
   - loss `max_loss_pips` ছাড়ালে → সঙ্গে সঙ্গে বন্ধ;
   - `max_wait_minutes`-এর মধ্যে profit `activation_profit_pips`-এ না পৌঁছালে → বন্ধ।
4. **Trailing চালু হয়** (profit ≥ `activation_profit_pips`):
   - stop price-এর পেছনে `trail_distance_pips` দূরত্বে চলতে শুরু করে;
   - stop কেবল অনুকূল দিকেই সরে (কখনো ঢিলা হয় না)।
5. প্রতি ৩০ সেকেন্ডে countdown timer-সহ বিস্তারিত status দেখায়।
6. `duration_minutes` সময় চলে, তারপর মোট P&L-সহ summary দেখায়।

## প্যারামিটার

| Parameter | Type | Default | Meaning |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming, quote এবং `modify_order`-এর জন্য ব্যবহৃত typed facade। |
| `sugar` | `MT5Sugar` | — | উচ্চ-স্তরের helper (`buy_market`, `close_position`, `get_symbol_info`)। |
| `trail_distance_pips` | `float` | `20.0` | Trailing চালু হলে price ও stop-এর মধ্যে বজায় রাখা দূরত্ব। |
| `activation_profit_pips` | `float` | `30.0` | Trailing চালুর আগে প্রয়োজনীয় সর্বনিম্ন profit। |
| `update_interval_ms` | `int` | `1000` | Position stream কত ঘন ঘন report দেবে (ms)। |
| `symbols` | `list \| None` | `None` | শুধু এই symbol-গুলোতে সীমাবদ্ধ রাখে (`None` = সব symbol)। |
| `dry_run` | `bool` | `False` | Order পরিবর্তন না করে কী action নেওয়া হতো তা log করে। |
| `max_wait_minutes` | `float` | `2.0` | এই সময়ের মধ্যে trailing চালু না হলে auto-close করে। |
| `max_loss_pips` | `float` | `50.0` | Loss এই সীমা ছাড়ালে auto-close করে। |
| `managed_tickets` | `list \| None` | `None` | শুধু এই ticket-গুলো পরিচালনা করে (`None` = সব position)। |

`await start(duration_minutes=3.0, cancellation_event=None)` loop চালায়।

## উদাহরণ পরিস্থিতি

1.2000 দামে EURUSD BUY — trailing দূরত্ব 20 pips, activation 30 pips, সর্বোচ্চ loss 50 pips, সর্বোচ্চ অপেক্ষা 2 মিনিট।

- **লাভ হচ্ছে:** price → 1.2040 (+40p), trailing চালু হয়, SL নির্ধারিত হয় 1.2020-এ। Price → 1.2060 (+60p), SL → 1.2040। Price উল্টে 1.2038-এ এলে 1.2040-এর SL কার্যকর হয় = **40 pips লাভ সুরক্ষিত**।
- **চালু হয়নি:** price ২ মিনিট ধরে ±10p ওঠানামা করে (+30p-এ পৌঁছায় না) → break-even-এর কাছাকাছি auto-close।
- **বড় loss:** price 1.1950-এ নামে (−50p) → loss limit-এ auto-close।

## চালান

```bash
cd examples
python main.py trailing      # অথবা: trailingstop, or menu item [11]
```

## ন্যূনতম ব্যবহার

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

## ব্যবহৃত API method

- **MT5Service:** `stream_position_profits()` (মূল method), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`।
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`।

## নোট

- Stop কেবল অনুকূল দিকেই সরায়—লাভ সুরক্ষিত করে, ঝুঁকি কখনো বাড়ায় না।
- Symbol অনুযায়ী pip-এর মাপ নির্ধারিত হয়: 3/5-digit symbol-এ 1 pip = 10 points।
- ১ সেকেন্ডের streaming latency কম রাখে; `Ctrl+C` দিলে cancellation event-এর মাধ্যমে সুন্দরভাবে বন্ধ হয়।
- `dry_run=True` account-এ কোনো পরিবর্তন না করে প্রতিটি সম্ভাব্য modify/close log করে—নিরাপদে logic পর্যবেক্ষণে এটি ব্যবহার করুন।

## আরও দেখুন

- [Strategies — Master Overview](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

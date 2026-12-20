# Risk Manager Orchestrator

> অ্যাকাউন্টের অবস্থা real time-এ নজরে রাখে এবং যেকোনো risk limit—drawdown, দৈনিক loss, margin level অথবা position-এর সংখ্যা—অতিক্রম হলেই **সব position বন্ধ করে** দেয়।

!!! warning "শুধু প্রদর্শনের জন্য — production ব্যবহারের উপযোগী নয়"
    এই orchestrator-এ strategy-র ধারণা এবং এর পেছনের API call দেখানো হয়েছে। বাস্তবে চালাতে হলে পূর্ণাঙ্গ risk management, error-handling, logging, monitoring এবং ব্যাপক testing দরকার। এটি কেবল **demo account**-এ চালান।

→ Source: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## এটি কী করে

শুরুর balance সংরক্ষণ করে, তারপর real time-এ **সব** খোলা position পর্যবেক্ষণ করে। নির্ধারিত কোনো threshold অতিক্রম হলে, লাগামহীন drawdown, margin call এবং অতিরিক্ত leverage থেকে account-কে রক্ষা করতে একসঙ্গে সব position বন্ধ করে। অন্য orchestrator-গুলোর মতো একটিমাত্র strategy পরিচালনা না করে এটি পুরো account-এর অবস্থা বিবেচনা করে।

## কীভাবে কাজ করে

1. Demo-র জন্য দুটি পরীক্ষামূলক position খোলে (BUY + SELL, `0.01` lot)।
2. শুরুর account balance নথিভুক্ত করে।
3. `stream_position_profits()` দিয়ে সব position-এর P&L stream করে।
4. প্রতি ~১০ সেকেন্ডে বর্তমান drawdown, দৈনিক P&L %, margin level, খোলা position-এর সংখ্যা এবং মোট P&L দেখায়।
5. **স্বয়ংক্রিয় সুরক্ষা** — যেকোনো limit অতিক্রম হলে সব position বন্ধ করে:
   - drawdown > `max_drawdown_percent`;
   - দৈনিক loss > `max_daily_loss_percent`;
   - margin level < `min_margin_level`;
   - খোলা position > `max_positions`।
6. প্রতিটি limit লঙ্ঘন ও position বন্ধ করার ঘটনা log করে, তারপর চূড়ান্ত risk report দেখায়। শেষ হলে পরীক্ষামূলক position-গুলো বন্ধ করে পরিষ্কার করা হয়।

## প্যারামিটার

Constructor-এ `service` এবং ঐচ্ছিক `RiskLimits` দেওয়া হয়:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

`RiskLimits`-এর field:

| Field | Type | Default | Meaning |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | শুরুর balance থেকে equity এতটা কমলে সব বন্ধ করে। |
| `max_daily_loss_percent` | `float` | `5.0` | আজকের loss এই সীমা ছাড়ালে সব বন্ধ করে। |
| `min_margin_level` | `float` | `150.0` | margin level এর নিচে নামলে সব বন্ধ করে (%)। |
| `max_positions` | `int` | `10` | খোলা position-এর সংখ্যা এই সীমা ছাড়ালে সব বন্ধ করে। |
| `max_risk_per_trade_percent` | `float` | `2.0` | ভবিষ্যতে প্রতি trade-এর position sizing-এর জন্য সংরক্ষিত। |

`await start(duration_minutes=3.0)` monitor চালায়। (Menu থেকে চালালে module-এর `run_risk_manager_example()` wrapper ব্যবহার হয়।)

## উদাহরণ পরিস্থিতি

- **Drawdown:** শুরুতে $10,000, সীমা 10%। Equity → $8,900 (−11%) → তিনটি position-ই বন্ধ।
- **দৈনিক loss:** সীমা 5% ($500)। আজ −$550 (−5.5%) → সব position বন্ধ।
- **Margin call প্রতিরোধ:** margin level 140% < 150% → free margin বাড়াতে position বন্ধ।
- **Position limit:** ১২টি খোলা > ১০ → সব position বন্ধ।

## চালান

```bash
cd examples
python main.py risk          # অথবা: riskmanager, or menu item [14]
```

## ন্যূনতম ব্যবহার

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits orchestrator module-এ আছে (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # আরও বেশি সুযোগ
        max_daily_loss_percent=3.0,  # দৈনিক সীমা আরও কঠোর
        min_margin_level=200.0,      # margin buffer আরও বড়
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## ব্যবহৃত API method

- **MT5Service:** `stream_position_profits()` (মূল method), `get_opened_orders()`, `get_account_summary()`, `close_order()` (limit অতিক্রম হলে `OrderCloseRequest` দিয়ে একাধিক order বন্ধ করে)।
- **MT5Sugar:** `buy_market()` / `sell_market()` — শুধু demo helper পরীক্ষামূলক position খোলার সময় ব্যবহার করে (orchestrator নিজে কেবল `service` নেয়)।

## নোট

- এটি পুরো account-কে সুরক্ষা দেয়—শুধু নিজের খোলা position নয়, **সব** খোলা position-এ কাজ করে (demo শেষে নিজের পরীক্ষামূলক trade পরিষ্কার করার ব্যতিক্রম ছাড়া)।
- Stream-এর প্রতিটি update-এ threshold পরীক্ষা করা হয়, তাই limit অতিক্রম হলে প্রায় সঙ্গে সঙ্গেই position বন্ধ হয়।
- সুরক্ষার অতিরিক্ত স্তর যোগ করতে নিজের runner-এ অন্য যেকোনো orchestrator-এর সঙ্গে এটি ব্যবহার করুন।

## আরও দেখুন

- [Strategies — Master Overview](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

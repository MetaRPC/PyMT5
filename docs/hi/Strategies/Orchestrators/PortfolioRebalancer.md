# Portfolio Rebalancer Orchestrator

> कई symbols वाले portfolio को तय weights पर बनाए रखता है। Account equity से positions का size तय करता है और किसी symbol का हिस्सा तय सीमा से हटने पर allocation ठीक करने के लिए trade करता है।

!!! warning "केवल प्रदर्शन के लिए — वास्तविक उपयोग हेतु तैयार नहीं"
    यह orchestrator strategy का विचार और उसके API calls दिखाता है। वास्तविक उपयोग के लिए position sizing, slippage control, logging, monitoring और व्यापक testing ज़रूरी है। इसे **केवल demo account** पर चलाएँ।

→ स्रोत: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## यह क्या करता है

कई symbols में target allocation बनाए रखता है (जैसे EURUSD 40% / GBPUSD 30% / USDJPY 30%)। मौजूदा equity से हर target का उचित volume निकालकर positions खोलता है और फिर equity में हर symbol के हिस्से पर नज़र रखता है। किसी symbol का हिस्सा `rebalance_threshold` से अधिक बदलने पर allocation ठीक करने के लिए trade करता है।

## यह कैसे काम करता है

1. Account equity पढ़ता है और target percentages के अनुसार हर symbol का volume निकालता है।
   *(उदाहरण: equity $9,600 हो, तो EURUSD 40% ≈ 0.64 lot और GBPUSD 30% ≈ 0.48 lot)*
2. Portfolio positions खोलता है (हर target के लिए एक)।
3. `stream_position_profits()` से P&L stream करता है और हर symbol का मौजूदा हिस्सा फिर से निकालता है।
4. किसी symbol का deviation `rebalance_threshold` से अधिक होने पर rebalance करता है — अधिक weight वाले symbols घटाता है और कम weight वालों में जोड़ता है।
5. `duration_minutes` तक चलता है और exit पर portfolio की सभी positions बंद करता है।

## पैरामीटर

| पैरामीटर | प्रकार | डिफ़ॉल्ट | अर्थ |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming और quotes। |
| `sugar` | `MT5Sugar` | — | Account की जानकारी, positions, symbol info और open/close। |
| `targets` | `list[PortfolioTarget]` | — | Target allocation (नीचे देखें)। |
| `rebalance_threshold` | `float` | `5.0` | Rebalance शुरू करने वाला न्यूनतम deviation %। |
| `check_interval_ms` | `int` | `5000` | Allocation दोबारा जाँचने का interval (ms)। |
| `dry_run` | `bool` | `False` | Rebalance execute किए बिना log रखें। |

`PortfolioTarget` fields: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` या `"SELL"`)।

`await start(duration_minutes=3.0, cancellation_event=None)` loop चलाता है।

## Scenario का उदाहरण

Target allocation EURUSD 40% / GBPUSD 30% / USDJPY 30% है। कीमत बदलने पर EURUSD का हिस्सा 50% (+10%) और GBPUSD व USDJPY का हिस्सा 25% (−5%) हो जाता है। Rebalance में EURUSD घटता है और GBPUSD तथा USDJPY बढ़ते हैं — allocation फिर 40/30/30 हो जाता है।

## इसे चलाएँ

```bash
cd examples
python main.py rebalancer    # या: portfolio, या menu item [15]
```

## न्यूनतम उपयोग

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget, orchestrator module (15_portfolio_rebalancer.py) में परिभाषित है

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

## इस्तेमाल किए गए API methods

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (`OrderCloseRequest` से positions बंद करता है)।
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`।

## ध्यान देने योग्य बातें

- Volume equity और target percentages से निकाला जाता है, इसलिए demo positions काफ़ी बड़ी हो सकती हैं (अक्सर हर एक 0.5–1.0 lot); 5.0 lots की safety cap लागू है।
- Demo **DEMO-compatible** है: यह margin का साधारण अनुमान (लगभग $6,000 प्रति lot) लगाता है और `order_check()` / `order_calc_margin()` इस्तेमाल नहीं करता।
- Run समाप्त होने पर portfolio की सभी positions अपने-आप बंद हो जाती हैं।

## यह भी देखें

- [Strategies — मुख्य परिचय](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

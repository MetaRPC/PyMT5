# Grid Trading Orchestrator

> मौजूदा कीमत के ऊपर-नीचे तय अंतर पर pending stop orders का grid लगाता है। किसी level का order trigger होकर बंद हो जाए, तो वहाँ नया order लगाकर पूरे run में grid बनाए रखता है।

!!! warning "केवल प्रदर्शन के लिए — वास्तविक उपयोग हेतु तैयार नहीं"
    यह orchestrator strategy का विचार और उसके API calls दिखाता है। वास्तविक उपयोग के लिए position sizing, slippage control, logging, monitoring और व्यापक testing ज़रूरी है। इसे **केवल demo account** पर चलाएँ।

→ स्रोत: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## यह क्या करता है

केंद्र कीमत के ऊपर और नीचे तय pip अंतर पर pending orders का grid बनाता है। हर order का take-profit अगले level पर रखा जाता है। कोई order trigger होकर TP पर बंद हो जाए, तो उसी level पर नया order लगाता है — range में चल रहे और उतार-चढ़ाव वाले markets के लिए उपयोगी।

## यह कैसे काम करता है

1. मौजूदा कीमत पढ़कर उसके आसपास grid levels निकालता है (यही केंद्र है)।
2. Pending orders लगाता है — hedging grid के लिए ऊपर `BUY_STOP` और नीचे `SELL_STOP`।
3. `stream_opened_tickets()` से order/position tickets की polling करता है।
4. किसी level का order trigger होकर TP पर बंद हो जाए, तो उसी level पर नया order लगाता है।
5. `duration_minutes` तक grid बनाए रखता है, फिर बंद होते समय सभी pending orders रद्द करता है।

### दो तरीके

- **Hedging** (दोनों दिशाओं में): ऊपर `BUY_STOP` और नीचे `SELL_STOP` — दोनों ओर के उतार-चढ़ाव से लाभ लेने की कोशिश करता है।
- **Directional** (एक दिशा में): केवल `BUY_STOP` या `SELL_STOP` — स्पष्ट trend का अनुसरण करता है और कम activity रखता है।

## पैरामीटर

| पैरामीटर | प्रकार | डिफ़ॉल्ट | अर्थ |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Orders देना, ticket stream और quotes। |
| `sugar` | `MT5Sugar` | — | Point/digits के लिए `get_symbol_info()`। |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` या `DIRECTIONAL`। |
| `grid_step_pips` | `float` | `20.0` | हर level के बीच की दूरी। |
| `levels_above` | `int` | `3` | केंद्र से ऊपर levels की संख्या। |
| `levels_below` | `int` | `3` | केंद्र से नीचे levels की संख्या। |
| `volume_per_level` | `float` | `0.01` | हर order का volume। |
| `take_profit_pips` | `float \| None` | `None` | TP की दूरी (`None` → `grid_step_pips` इस्तेमाल करें)। |
| `update_interval_ms` | `int` | `1000` | Polling interval (ms)। |
| `dry_run` | `bool` | `False` | असली orders दिए बिना simulation करें। |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` loop चलाता है।

## Grid का उदाहरण

EURUSD, केंद्र 1.2000, step 20 pips, ऊपर 3 / नीचे 3 (hedging):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

जब 1.2020 पर BUY trigger होकर अपने TP (1.2040) पर बंद होता है, तो 1.2020 पर नया `BUY_STOP` लगाया जाता है।

## इसे चलाएँ

```bash
cd examples
python main.py grid          # या: gridtrading, या menu item [13]
```

## न्यूनतम उपयोग

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType, orchestrator module (13_grid_trader.py) में परिभाषित है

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

## इस्तेमाल किए गए API methods

- **MT5Service:** `stream_opened_tickets()` (मुख्य polling), `place_order()`, `close_order()`, `get_symbol_tick()`।
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`।

## ध्यान देने योग्य बातें

- **Range में चल रहे** markets में सबसे अच्छा काम करता है; एक दिशा का मज़बूत trend विपरीत तरफ़ के stops लगातार trigger कर सकता है (ऐसी स्थिति में `DIRECTIONAL` इस्तेमाल करें)।
- `OrderSendRequest` के साथ `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` इस्तेमाल करता है; `close_order()` से pending orders रद्द करता है।
- Ticket tracking **polling-based** (`stream_opened_tickets()`) है, event-based `stream_trade_updates()` नहीं।
- सही ढंग से बंद होते समय grid द्वारा बनाए गए सभी pending orders रद्द किए जाते हैं।

## यह भी देखें

- [Strategies — मुख्य परिचय](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)

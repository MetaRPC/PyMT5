# Position Scaler Orchestrator

> पहले से खुली position में तय price levels पर volume जोड़ता है — मुनाफ़े वाली position में **pyramiding** या नुकसान वाली में **averaging** — और कुल volume की निर्धारित सीमा बनाए रखता है।

!!! warning "केवल प्रदर्शन के लिए — वास्तविक उपयोग हेतु तैयार नहीं"
    यह orchestrator strategy का विचार और उसके API calls दिखाता है। वास्तविक उपयोग के लिए position sizing, slippage control, logging, monitoring और व्यापक testing ज़रूरी है। इसे **केवल demo account** पर चलाएँ।

→ स्रोत: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## यह क्या करता है

एक base position को चरणों में बढ़ाता है। कीमत अगले तय level तक पहुँचने पर volume का एक हिस्सा जोड़ता है और उस level को पूरा हुआ दर्ज करता है, ताकि उसी level पर दोबारा volume न जुड़े। कुल exposure हमेशा `max_total_volume` की सीमा में रहता है।

## यह कैसे काम करता है

1. Base position चुनता है (न दी गई हो, तो test positions खोलता है) और उसका P&L `stream_position_profits()` से stream करता है।
2. हर update पर profit/loss को pips में नापकर `scale_levels_pips` से तुलना करता है।
3. Level पहुँचने पर base volume का `scale_volume_percent` जोड़ता है — बशर्ते कुल volume `max_total_volume` के अंदर हो और margin अनुमति दे।
4. हर level **सिर्फ एक बार** trigger होता है। Live progress bar और समय-समय पर दिखने वाली स्थिति कुल volume और scale count बताती है।

### दो तरीके

- **Pyramiding** (trend का अनुसरण): `+30/+60/+90` pips पर **मुनाफ़े वाली** positions में जोड़ता है। Risk कम है, लेकिन स्पष्ट trend ज़रूरी है।
- **Averaging** (mean reversion): `−30/−60/−90` pips पर **नुकसान वाली** positions में जोड़ता है। Risk अधिक है — सख़्त limits रखें।

## पैरामीटर

| पैरामीटर | प्रकार | डिफ़ॉल्ट | अर्थ |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming, quotes और account summary। |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, margin और symbol helpers, `close_position`। |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` या `AVERAGING`। |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | वे pip levels जहाँ volume जोड़ना है। |
| `scale_volume_percent` | `float` | `50.0` | हर level पर जोड़े जाने वाले base volume का प्रतिशत। |
| `max_total_volume` | `float` | `0.50` | कुल volume की सख़्त सीमा (lots)। |
| `update_interval_ms` | `int` | `1000` | Position stream का interval (ms)। |
| `dry_run` | `bool` | `False` | Execute किए बिना volume जोड़ने की simulation करें। |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` loop चलाता है। `base_ticket` न देने पर demo अपनी test positions खोलता है।

## Scenario का उदाहरण (pyramiding)

EURUSD को 1.2000 पर BUY करें, base volume `0.10`, levels `+30/+60/+90`, हर level पर 50% (`0.05`) जोड़ें, cap `0.30` रखें:

- कीमत → 1.2030 (+30p) → 0.05 जोड़ें → कुल 0.15
- कीमत → 1.2060 (+60p) → 0.05 जोड़ें → कुल 0.20
- कीमत → 1.2090 (+90p) → 0.05 जोड़ें → कुल 0.25

## इसे चलाएँ

```bash
cd examples
python main.py scaler        # या: positionscaler, या menu item [12]
```

## न्यूनतम उपयोग

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType, orchestrator module (12_position_scaler.py) में परिभाषित है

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

## इस्तेमाल किए गए API methods

- **MT5Service:** `stream_position_profits()` (मुख्य), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`।
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`।

## ध्यान देने योग्य बातें

- `max_total_volume` की सीमा का हमेशा पालन करता है और volume जोड़ने से पहले free margin जाँचता है।
- **Averaging** नुकसान वाली positions में जोड़ता है — यह अधिक risk वाला mode है; `max_total_volume` कम रखें।
- Demo 2 छोटी test positions खोलता है, पहली को base और दूसरी को backup बनाता है; exit पर **सिर्फ अपनी** test positions बंद करता है।

## यह भी देखें

- [Strategies — मुख्य परिचय](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

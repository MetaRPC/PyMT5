# Trailing Stop Orchestrator

> Trailing stop-loss को अपने-आप manage करता है और ज़रूरत पड़ने पर position बंद करता है। Test positions खोलकर real-time नज़र रखता है, profit सुरक्षित करने के लिए stop-loss को कीमत के करीब लाता है और ठहरी हुई या नुकसान वाली positions बंद करता है।

!!! warning "केवल प्रदर्शन के लिए — वास्तविक उपयोग हेतु तैयार नहीं"
    यह orchestrator strategy का विचार और उसके API calls दिखाता है। वास्तविक उपयोग के लिए position sizing, slippage control, logging, monitoring और व्यापक testing ज़रूरी है। इसे **केवल demo account** पर चलाएँ।

→ स्रोत: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## यह क्या करता है

मुनाफ़े वाली position के पीछे protective stop-loss चलाता है, ताकि कीमत पलटने पर कमाया हुआ अधिकतर profit बना रहे। साथ ही दो safety exits लागू करता है: नुकसान की तय सीमा और तय समय में progress न होने पर exit।

यह **सिर्फ अपनी खोली हुई positions** manage करता है (ticket से track करके), इसलिए account की बाकी positions को नहीं छूता।

## यह कैसे काम करता है

1. अपने-आप 2 test positions खोलता है (BUY + SELL, हर एक `0.01` lot)।
2. हर सेकंड `stream_position_profits()` से उनका live P&L stream करता है।
3. **Auto-close की जाँच** (हर update पर):
   - loss `max_loss_pips` से अधिक हो → तुरंत बंद करें;
   - `max_wait_minutes` में profit `activation_profit_pips` तक न पहुँचे → बंद करें।
4. **Trailing शुरू होना** (profit ≥ `activation_profit_pips`):
   - stop, कीमत से `trail_distance_pips` पीछे चलना शुरू करता है;
   - stop केवल फ़ायदेमंद दिशा में आगे बढ़ता है (कभी ढीला नहीं होता)।
5. हर 30 सेकंड में countdown timers के साथ विस्तृत स्थिति दिखाता है।
6. `duration_minutes` तक चलता है, फिर कुल P&L का सारांश दिखाता है।

## पैरामीटर

| पैरामीटर | प्रकार | डिफ़ॉल्ट | अर्थ |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming, quotes और `modify_order` के लिए typed facade। |
| `sugar` | `MT5Sugar` | — | High-level helpers (`buy_market`, `close_position`, `get_symbol_info`)। |
| `trail_distance_pips` | `float` | `20.0` | Trailing शुरू होने पर कीमत और stop के बीच रखी जाने वाली दूरी। |
| `activation_profit_pips` | `float` | `30.0` | Trailing शुरू होने से पहले ज़रूरी न्यूनतम profit। |
| `update_interval_ms` | `int` | `1000` | Position stream कितनी बार update देता है (ms)। |
| `symbols` | `list \| None` | `None` | इन्हीं symbols तक सीमित रखें (`None` = सभी)। |
| `dry_run` | `bool` | `False` | Orders बदले बिना प्रस्तावित कार्रवाइयों का log रखें। |
| `max_wait_minutes` | `float` | `2.0` | इस समय में trailing शुरू न हो, तो auto-close करें। |
| `max_loss_pips` | `float` | `50.0` | नुकसान इस सीमा से बढ़ने पर auto-close करें। |
| `managed_tickets` | `list \| None` | `None` | सिर्फ इन tickets को manage करें (`None` = हर position)। |

`await start(duration_minutes=3.0, cancellation_event=None)` loop चलाता है।

## Scenario का उदाहरण

EURUSD को 1.2000 पर BUY करें — trail 20 pips, activation 30 pips, अधिकतम नुकसान 50 pips, अधिकतम प्रतीक्षा 2 मिनट।

- **मुनाफ़ा:** कीमत → 1.2040 (+40p) पर trailing शुरू होता है और SL 1.2020 पर सेट होता है। कीमत → 1.2060 (+60p), SL → 1.2040। कीमत 1.2038 तक पलटती है → 1.2040 वाला SL trigger होता है = **+40 pips का profit सुरक्षित**।
- **Trailing शुरू नहीं होता:** कीमत 2 मिनट तक ±10p के दायरे में रहती है (+30p तक नहीं पहुँचती) → break-even के आसपास auto-close।
- **बड़ा नुकसान:** कीमत 1.1950 (−50p) तक गिरती है → नुकसान की तय सीमा पर auto-close।

## इसे चलाएँ

```bash
cd examples
python main.py trailing      # या: trailingstop, या menu item [11]
```

## न्यूनतम उपयोग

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

## इस्तेमाल किए गए API methods

- **MT5Service:** `stream_position_profits()` (मुख्य), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`।
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`।

## ध्यान देने योग्य बातें

- Stop को **सिर्फ** फ़ायदेमंद दिशा में आगे बढ़ाता है — profit सुरक्षित करता है और risk कभी नहीं बढ़ाता।
- Pip size हर symbol के हिसाब से निकाली जाती है: 3/5-digit symbols में 1 pip = 10 points।
- Streaming (1 s) latency कम रखती है; `Ctrl+C` cancellation event के ज़रिए सुरक्षित shutdown शुरू करता है।
- `dry_run=True` account को छुए बिना हर प्रस्तावित बदलाव/close का log रखता है — logic को सुरक्षित रूप से देखने के लिए इसका उपयोग करें।

## यह भी देखें

- [Strategies — मुख्य परिचय](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

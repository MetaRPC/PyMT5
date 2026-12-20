# Risk Manager Orchestrator

> यह account की स्थिति पर real-time नज़र रखता है और drawdown, दैनिक नुकसान, margin level या positions की संख्या में से कोई भी risk limit टूटते ही **सभी positions बंद कर देता है**।

!!! warning "केवल प्रदर्शन के लिए — वास्तविक उपयोग हेतु तैयार नहीं"
    यह orchestrator strategy का विचार और उसके API calls दिखाता है। वास्तविक उपयोग के लिए risk management, error handling, logging, monitoring और व्यापक testing ज़रूरी है। इसे **केवल demo account** पर चलाएँ।

→ स्रोत: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## यह क्या करता है

शुरुआती balance दर्ज करके **सभी** खुली positions पर real time में नज़र रखता है। तय threshold में से कोई भी पार होने पर drawdown, margin calls और ज़रूरत से ज़्यादा leverage से account को बचाने के लिए सभी positions एक साथ बंद करता है। दूसरे orchestrators के विपरीत, यह किसी एक strategy के बजाय पूरे account को monitor करता है।

## यह कैसे काम करता है

1. Demo के लिए 2 test positions खोलता है (BUY + SELL, `0.01` lot)।
2. Account का शुरुआती balance दर्ज करता है।
3. `stream_position_profits()` से सभी positions का P&L stream करता है।
4. हर लगभग 10 सेकंड में मौजूदा drawdown, daily P&L %, margin level, खुली positions की संख्या और कुल P&L दिखाता है।
5. **अपने-आप सुरक्षा** — कोई भी limit टूटने पर सभी positions बंद करता है:
   - drawdown > `max_drawdown_percent`;
   - दैनिक नुकसान > `max_daily_loss_percent`;
   - margin level < `min_margin_level`;
   - खुली positions > `max_positions`.
6. हर उल्लंघन और position बंद होने का log रखता है, फिर अंतिम risk report दिखाता है। Exit पर test positions साफ़ कर दी जाती हैं।

## पैरामीटर

Constructor में `service` और वैकल्पिक `RiskLimits` दिए जाते हैं:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

`RiskLimits` fields:

| Field | Type | Default | अर्थ |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | Equity शुरुआती balance से इतनी गिरने पर सभी positions बंद करें। |
| `max_daily_loss_percent` | `float` | `5.0` | आज का नुकसान इस सीमा से अधिक होने पर सभी positions बंद करें। |
| `min_margin_level` | `float` | `150.0` | Margin level इससे नीचे जाने पर सभी positions बंद करें (%)। |
| `max_positions` | `int` | `10` | खुली positions की संख्या इससे अधिक होने पर सभी बंद करें। |
| `max_risk_per_trade_percent` | `float` | `2.0` | भविष्य में हर trade का size तय करने के लिए रखा गया है। |

`await start(duration_minutes=3.0)` monitoring चलाता है। (Menu entry module के `run_risk_manager_example()` wrapper को call करता है।)

## Scenario के उदाहरण

- **Drawdown:** शुरुआत $10,000 से, cap 10%। Equity → $8,900 (−11%) → सभी 3 positions बंद।
- **Daily loss:** cap 5% ($500)। आज −$550 (−5.5%) → सभी positions बंद।
- **Margin call से बचाव:** margin level 140% < 150% → positions बंद करके free margin बढ़ाएँ।
- **Position limit:** 12 खुली > 10 → सभी बंद।

## इसे चलाएँ

```bash
cd examples
python main.py risk          # या: riskmanager, या menu item [14]
```

## न्यूनतम उपयोग

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits, orchestrator module (14_risk_manager.py) में परिभाषित है

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # अधिक गुंजाइश
        max_daily_loss_percent=3.0,  # दैनिक सीमा अधिक सख़्त
        min_margin_level=200.0,      # margin के लिए बड़ा buffer
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## इस्तेमाल किए गए API methods

- **MT5Service:** `stream_position_profits()` (मुख्य), `get_opened_orders()`, `get_account_summary()`, `close_order()` (limit टूटने पर `OrderCloseRequest` से एक साथ positions बंद करता है)।
- **MT5Sugar:** `buy_market()` / `sell_market()` — सिर्फ demo helper test positions खोलने के लिए इस्तेमाल करता है (orchestrator को स्वयं केवल `service` चाहिए)।

## ध्यान देने योग्य बातें

- यह पूरे account की सुरक्षा करता है — अपनी खोली हुई positions ही नहीं, **हर** खुली position पर कार्रवाई करता है (demo में अपनी test trades की सफ़ाई को छोड़कर)।
- हर stream update पर thresholds जाँचे जाते हैं, इसलिए limit टूटते ही position लगभग तुरंत बंद होती है।
- अतिरिक्त सुरक्षा के लिए अपने runner में इसे किसी दूसरे orchestrator के साथ चलाएँ।

## यह भी देखें

- [Strategies — मुख्य परिचय](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

# Strategies — मुख्य परिचय

> इस पेज में PyMT5 SDK के orchestrators, सही विकल्प चुनने, उन्हें चलाने और हर strategy के विवरण तक पहुँचने की जानकारी मिलेगी।

---

!!! warning "केवल सीखने और प्रदर्शन के लिए"
    यहाँ हर orchestrator PyMT5 API दिखाने वाला **प्रदर्शन उदाहरण** है और अपनी strategies बनाने का template है। ये **वास्तविक उपयोग के लिए तैयार trading systems नहीं हैं**: market analysis सरल, risk controls सीमित और execution logic बुनियादी है (slippage handling या प्रतिकूल परिस्थितियों का पता लगाने की सुविधा नहीं है)।

    **केवल demo accounts पर चलाएँ।** Live उपयोग से पहले हर पंक्ति समझें, backtest करें, लंबे समय तक demo पर forward-test करें, सही risk management और monitoring/alerts जोड़ें। Trading में बड़ा नुकसान हो सकता है; अपने फैसलों की ज़िम्मेदारी आपकी है।

---

## उपलब्ध orchestrators

पाँचों [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) में हैं और interactive menu (`examples/main.py`) से चलाए जा सकते हैं।

| # | Strategy | यह क्या करती है | किसके लिए उपयुक्त | चलाएँ |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | मुनाफ़े वाली position के पीछे stop-loss चलाता है; रुकी हुई/नुकसान वाली trades अपने-आप बंद करता है। | profit को सुरक्षित रखते हुए बढ़ने देना | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | Volume limit के भीतर levels पर volume जोड़ता है — pyramiding या averaging। | बाज़ार की चाल के साथ position बढ़ाना | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | Pending orders का grid, जो order भरने पर उस level को फिर से लगाता है। | range में चल रहे / उतार-चढ़ाव वाले markets | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | पूरे account की निगरानी; limit टूटते ही सब बंद करता है। | account की सुरक्षा | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | कई symbols के allocation को तय weights पर बनाए रखता है। | कई symbols वाले portfolios | `python main.py rebalancer` |

## अपने लक्ष्य के अनुसार चुनें

- **मुनाफ़े वाली खुली position की सुरक्षा करें** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **चरण-दर-चरण बड़ी position बनाएँ** → [Position Scaler](Orchestrators/PositionScaler.md)
- **sideways range में अपने-आप trade करें** → [Grid Trader](Orchestrators/GridTrader.md)
- **account-level risk limits लागू करें** → [Risk Manager](Orchestrators/RiskManager.md)
- **कई symbols को तय weights में रखें** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## SDK में orchestrator की भूमिका

Orchestrators तीन-स्तरीय API के ऊपर काम करते हैं। ये Python classes हैं, जो `MT5Service` और `MT5Sugar` के ज़रिए काम करती हैं:

```
ORCHESTRATORS (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  async loop: position P&L stream करता, निर्णय लेता और trade करता है
        ▼
MT5Sugar      high-level helpers (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    typed facade (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    low-level gRPC
```

हर orchestrator **async** है, streaming method (अधिकतर `stream_position_profits()`) से positions पर नज़र रखता है और cancellation event के ज़रिए `Ctrl+C` पर सही ढंग से बंद होता है। streaming model के लिए [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) देखें।

## चलाने का सामान्य तरीका

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) connect करें
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) orchestrator configure करके चलाएँ
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) disconnect करें
    await account.disconnect()

asyncio.run(main())
```

इन्हें आज़माने का सबसे तेज़ तरीका menu है:

```bash
cd examples
python main.py              # interactive menu
python main.py trailing     # or run one directly: trailing / scaler / grid / risk / rebalancer
```

## सभी में समान व्यवहार

- **Demo के लिए सुरक्षित:** हर demo अपनी छोटी test positions खोलता है और बंद होते समय **सिर्फ उन्हीं** को बंद करता है।
- **Pips और points:** pip size हर symbol के अनुसार निकाली जाती है (3/5-digit symbols में 1 pip = 10 points)।
- **Dry run:** अधिकतर orchestrators में `dry_run=True` देने पर account को छुए बिना प्रस्तावित trades का log बनता है।
- **सही ढंग से रोकना:** `Ctrl+C` stream रद्द करता है और pending orders/positions साफ़ करता है।

---

## संबंधित दस्तावेज़

- [MT5Account — मुख्य परिचय](../MT5Account/MT5Account.Master.Overview.md) — low-level gRPC API.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — type-सुरक्षित wrapper methods।
- [MT5Sugar — मुख्य परिचय](../MT5Sugar/MT5Sugar.Master.Overview.md) — high-level helpers.
- [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — subscriptions और cancellation।
- [Sync बनाम Async](../All_Guides/SYNC_VS_ASYNC.md) — async patterns.
- [यूज़रकोड सैंडबॉक्स](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — अपनी strategy लिखें।

## जल्दी पहुँचें

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

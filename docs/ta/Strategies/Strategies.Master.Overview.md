# வர்த்தக உத்திகள் — அறிமுகம்

> PyMT5 SDK-யுடன் வரும் வர்த்தக ஒருங்கிணைப்பிகளைத் தேர்ந்தெடுத்து இயக்குவது எப்படி என்பதை இங்கே பார்க்கலாம். ஒவ்வொரு உத்திக்கும் தனியாக விரிவான ஆவணம் உள்ளது.

---

!!! warning "கற்றல் மற்றும் விளக்கத்திற்காக மட்டுமே"
    ஒவ்வொரு orchestrator-மும் PyMT5 API எவ்வாறு பயன்படுத்தப்படுகிறது என்பதைக் காட்டும் **விளக்க எடுத்துக்காட்டு**. சொந்த strategy-களை உருவாக்கவும் இவற்றை template ஆகப் பயன்படுத்தலாம். இவை production பயன்பாட்டிற்குத் தயாராக இல்லை. சந்தைப் பகுப்பாய்வும் ஆர்டர் நிறைவேற்ற விதிகளும் எளிமையானவை. ஆபத்தைக் கட்டுப்படுத்தும் வசதிகள் குறைவு. எதிர்பார்த்த விலைக்கும் ஆர்டர் நிறைவேறிய விலைக்கும் இடையிலான வேறுபாட்டை (slippage) இவை கையாள்வதில்லை. பாதகமான சந்தை நிலைகளையும் கண்டறிவதில்லை.

    **Demo account-களை மட்டுமே பயன்படுத்துங்கள்.** Live-ஆக இயக்குவதற்கு முன் ஒவ்வொரு வரியையும் புரிந்துகொள்ளுங்கள். Backtest செய்து, நீண்ட காலம் demo-வில் forward-test செய்யுங்கள். முறையான risk management, monitoring மற்றும் alerting சேருங்கள். வர்த்தகத்தில் கணிசமான இழப்பு ஏற்படலாம். உங்கள் முடிவுகளுக்கு நீங்களே பொறுப்பு.

---

## வர்த்தக உத்திகளுக்கான ஒருங்கிணைப்பிகள்

ஐந்து orchestrator-களின் கோப்புகளும் [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) கோப்புறையில் உள்ளன; interactive menu (`examples/main.py`) வழியாக இயக்கலாம்.

| # | உத்தி | செய்யும் பணி | எதற்கு ஏற்றது | இயக்குவது |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | லாபத்தில் உள்ள நிலையின் Stop Loss-ஐ விலையுடன் நகர்த்தும். முன்னேற்றமில்லாத அல்லது இழப்பில் உள்ள நிலைகளைத் தானாக மூடும். | லாபம் தொடர அனுமதித்தபடியே பாதுகாப்பது | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | மொத்த அளவு வரம்புக்குள், நிர்ணயித்த விலைப் படிகளில் கூடுதல் அளவைச் சேர்க்கும் (pyramiding அல்லது averaging). | சந்தை நகர்வுக்கு ஏற்ப position-ஐப் படிப்படியாக அதிகரித்தல் | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | நிலுவை ஆர்டர்களை விலைக் கட்டமாக அமைக்கும். ஆர்டர் நிறைவேறி அதன் நிலை மூடப்பட்டதும் அந்தப் படியில் புதிய ஆர்டரை இடும். | ஒரு வரம்புக்குள் ஏறி இறங்கும் சந்தைகள் | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | முழுக் கணக்கையும் கண்காணித்து, வரம்பு மீறப்பட்டால் திறந்த நிலைகள் அனைத்தையும் மூடும். | கணக்கைப் பாதுகாத்தல் | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | பல வர்த்தகக் குறியீடுகளின் ஒதுக்கீட்டை இலக்கு விகிதங்களுக்கு ஏற்ப சரிசெய்யும். | பல குறியீடுகளைக் கொண்ட முதலீட்டுத் தொகுப்புகள் | `python main.py rebalancer` |

## உங்கள் நோக்கத்துக்கேற்ப தேர்ந்தெடுக்கவும்

- **லாபத்தில் உள்ள திறந்த position-ஐப் பாதுகாக்க** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **position-ஐப் படிப்படியாக அதிகரிக்க** → [Position Scaler](Orchestrators/PositionScaler.md)
- **விலை வரம்புக்குள் நகரும் சந்தையில் தானாக trade செய்ய** → [Grid Trader](Orchestrators/GridTrader.md)
- **account அளவிலான risk வரம்புகளைப் பின்பற்ற** → [Risk Manager](Orchestrators/RiskManager.md)
- **பல symbol-களை நிர்ணயிக்கப்பட்ட விகிதத்தில் வைத்திருக்க** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## SDK-யில் orchestrator-களின் இடம்

Orchestrator-கள் மூன்று அடுக்கு API-யைப் பயன்படுத்தும் எளிய Python class-கள். அவை `MT5Service` மற்றும் `MT5Sugar` வழியாகச் செயல்படுகின்றன:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  async loop, streams position P&L, decides, trades
        ▼
MT5Sugar      high-level helpers  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    typed facade        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    low-level gRPC
```

ஒவ்வொரு orchestrator-மும் **async** முறையில் இயங்கும். Streaming method மூலம் position-களைக் கண்காணிக்கும். பொதுவாக `stream_position_profits()` பயன்படுத்தப்படும். `Ctrl+C` அழுத்தும்போது cancellation event வழியாகச் சீராக நிறுத்தப்படும். Streaming செயல்முறைக்கு [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md)-ஐப் பாருங்கள்.

## பொதுவான இயக்க முறை

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) இணைக்கவும்
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) ஒருங்கிணைப்பியை அமைத்து இயக்குங்கள்.
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) இணைப்பைத் துண்டிக்கவும்
    await account.disconnect()

asyncio.run(main())
```

இவற்றில் ஏதேனும் ஒன்றை விரைவாக முயற்சிக்க interactive menu-ஐப் பயன்படுத்துங்கள்:

```bash
cd examples
python main.py              # interactive menu
python main.py trailing     # or run one directly: trailing / scaler / grid / risk / rebalancer
```

## எல்லாவற்றுக்கும் பொதுவான நடத்தை

- **Demo position-கள்:** ஒவ்வொரு demo-வும் சிறிய test position-களைத் திறக்கும். வெளியேறும்போது தான் திறந்த test position-களை **மட்டும்** மூடும்.
- **Pip மற்றும் point:** ஒவ்வொரு symbol-க்கும் pip அளவு கணக்கிடப்படும் (3/5 இலக்க விலை கொண்ட symbol-களில் 1 pip = 10 point-கள்).
- **Dry run:** பெரும்பாலான orchestrator-களில் `dry_run=True` அமைத்தால் account-இல் trade செய்யாமல், செய்யத் திட்டமிட்ட trade-களை log செய்யலாம்.
- **சீரான நிறுத்தம்:** `Ctrl+C` மூலம் stream ரத்து செய்யப்படும். அதன்பின் pending order மற்றும் position-களுக்கான cleanup நடைபெறும்.

---

## தொடர்புடைய ஆவணங்கள்

- [MT5Account — முதன்மை அறிமுகம்](../MT5Account/MT5Account.Master.Overview.md) — low-level gRPC API.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — வகைகள் வரையறுக்கப்பட்ட இடைநிலைச் செயல்முறைகள்.
- [MT5Sugar — முதன்மை அறிமுகம்](../MT5Sugar/MT5Sugar.Master.Overview.md) — அழைக்க எளிய மேல்நிலைச் செயல்முறைகள்.
- [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — சந்தா அமைத்தலும் அதை நிறுத்துதலும்.
- [Sync vs Async](../All_Guides/SYNC_VS_ASYNC.md) — async பயன்பாட்டு முறைகள்.
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — சொந்த வர்த்தக உத்தியை எழுதும் முறை.

## விரைவாகச் செல்ல

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

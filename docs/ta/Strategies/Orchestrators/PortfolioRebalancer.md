# Portfolio Rebalancer ஒருங்கிணைப்பாளர்

> பல வர்த்தகக் குறியீடுகளைக் கொண்ட தொகுப்பில், ஒவ்வொரு குறியீட்டுக்கும் நிர்ணயித்த பங்கைப் பராமரிக்கிறது. கணக்கின் equity அடிப்படையில் வர்த்தக அளவைக் கணக்கிடுகிறது. ஏதேனும் பங்கு வரம்புக்கு மேல் விலகினால், வர்த்தக அளவுகளை மாற்றி இலக்கு விகிதங்களை மீட்டெடுக்கிறது.

!!! warning "விளக்கத்திற்காக மட்டுமே — production பயன்பாட்டுக்குத் தயாராக இல்லை"
    இந்த எடுத்துக்காட்டு உத்தியையும் அதற்கான API அழைப்புகளையும் காட்டுகிறது. நடைமுறையில் பயன்படுத்துவதற்கு முன் வர்த்தக அளவு, எதிர்பார்த்த விலைக்கும் நிறைவேறிய விலைக்கும் உள்ள வேறுபாடு (slippage), பதிவுகள், கண்காணிப்பு ஆகியவற்றுக்கான ஏற்பாடுகளைச் செய்து, விரிவாகச் சோதிக்க வேண்டும். இதை **சோதனைக் கணக்கில் மட்டுமே** இயக்குங்கள்.

→ மூலக் கோப்பு: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## இது என்ன செய்கிறது?

பல symbol-களுக்கிடையில் இலக்கு ஒதுக்கீட்டை வைத்திருக்கும் (எ.கா., EURUSD 40% / GBPUSD 30% / USDJPY 30%). தற்போதைய equity-ஐ வைத்து ஒவ்வொரு இலக்குக்கும் தேவையான volume-ஐக் கணக்கிட்டு position-களைத் திறக்கும்; பின்னர் equity-யில் ஒவ்வொரு symbol-இன் பங்கையும் கண்காணிக்கும். ஏதேனும் symbol-இன் பங்கு `rebalance_threshold` அளவுக்கு மேல் விலகினால், இலக்கு விகிதங்களை மீட்டெடுக்க வர்த்தகம் செய்யும்.

## இது எப்படிச் செயல்படுகிறது?

1. account equity-ஐப் பெற்று, இலக்கு சதவீதங்களின் அடிப்படையில் ஒவ்வொரு symbol-க்குமான volume-ஐக் கணக்கிடுகிறது.
   *(எ.கா., equity $9,600 → EURUSD 40% ≈ 0.64 lot, GBPUSD 30% ≈ 0.48 lot)*
2. portfolio position-களைத் திறக்கிறது (ஒவ்வொரு இலக்குக்கும் ஒன்று).
3. `stream_position_profits()` மூலம் லாபம், இழப்பு பற்றிய புதுப்பிப்புகளைப் பெற்று, ஒவ்வொரு குறியீட்டின் தற்போதைய பங்கையும் மீண்டும் கணக்கிடுகிறது.
4. ஏதேனும் symbol-இன் விலகல் `rebalance_threshold`-ஐத் தாண்டினால், அதிக ஒதுக்கீடு உள்ளவற்றைக் குறைத்து, குறைவாக உள்ளவற்றில் சேர்த்து விகிதங்களைச் சரிசெய்கிறது.
5. `duration_minutes` வரை இயங்கி, முடிவில் portfolio position-கள் அனைத்தையும் மூடுகிறது.

## அளவுருக்கள்

| அளவுரு | வகை | இயல்புநிலை | விளக்கம் |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | தரவோடைகளையும் தற்போதைய விலைகளையும் பெறுதல். |
| `sugar` | `MT5Sugar` | — | கணக்குத் தகவல், குறியீட்டுத் தகவல், நிலைகளைத் திறத்தல் மற்றும் மூடுதல். |
| `targets` | `list[PortfolioTarget]` | — | இலக்கு ஒதுக்கீடு (கீழே காண்க). |
| `rebalance_threshold` | `float` | `5.0` | மறு ஒதுக்கீட்டைத் தூண்டும் குறைந்தபட்ச விலகல் சதவீதம். |
| `check_interval_ms` | `int` | `5000` | ஒதுக்கீட்டை மீண்டும் சரிபார்க்கும் இடைவெளி (ms). |
| `dry_run` | `bool` | `False` | ஆர்டர் அனுப்பாமல், திட்டமிட்ட மறு ஒதுக்கீடுகளைப் பதிவு செய்யும். |

`PortfolioTarget` field-கள்: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` அல்லது `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` loop-ஐ இயக்கும்.

## எடுத்துக்காட்டு நிலை

இலக்கு: EURUSD 40% / GBPUSD 30% / USDJPY 30%. விலை நகர்ந்த பிறகு: EURUSD 50% (+10%)-ஆகவும், GBPUSD மற்றும் USDJPY தலா 25% (−5%)-ஆகவும் மாறுகின்றன. மறுஒதுக்கீட்டில் EURUSD பங்கைக் குறைத்து, GBPUSD மற்றும் USDJPY பங்குகளை அதிகரிக்கிறது. இதனால் மீண்டும் 40/30/30 விகிதம் கிடைக்கிறது.

## இயக்கும் முறை

```bash
cd examples
python main.py rebalancer    # or: portfolio, or menu item [15]
```

## அடிப்படைப் பயன்பாட்டு எடுத்துக்காட்டு

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget என்பது ஒருங்கிணைப்பியின் தொகுதியில் உள்ளது (15_portfolio_rebalancer.py)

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

## பயன்படுத்தப்படும் API செயல்முறைகள்

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (`OrderCloseRequest` மூலம் position-களை மூடுதல்).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## குறிப்புகள்

- equity மற்றும் இலக்கு சதவீதங்களின் அடிப்படையில் volume கணக்கிடப்படுவதால், demo position-கள் கணிசமாகப் பெரியதாக இருக்கலாம் (பொதுவாக ஒவ்வொன்றும் 0.5–1.0 lot); 5.0 lot பாதுகாப்பு வரம்பு அமலில் இருக்கும்.
- இந்த எடுத்துக்காட்டு **demo account-க்கானது**. ஒரு lot-க்கு சுமார் $6,000 என margin-ஐ மதிப்பிட்டு, `order_check()` / `order_calc_margin()` அழைப்புகளைத் தவிர்க்கிறது.
- இயக்கம் முடிந்ததும் portfolio position-கள் அனைத்தும் தானாக மூடப்படும்.

## தொடர்புடையவை

- [Strategies — முதன்மை அறிமுகம்](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

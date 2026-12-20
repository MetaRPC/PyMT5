# Risk Manager ஒருங்கிணைப்பாளர்

> கணக்கின் நிலையை உடனுக்குடன் கண்காணிக்கிறது. கணக்கு மதிப்பின் சரிவு (drawdown), தினசரி இழப்பு, மார்ஜின் அளவு, திறந்த நிலைகளின் எண்ணிக்கை ஆகியவற்றுக்கான வரம்புகளில் ஏதேனும் மீறப்பட்டால் **அனைத்து வர்த்தக நிலைகளையும் மூடும்**.

!!! warning "விளக்கத்திற்காக மட்டுமே — production பயன்பாட்டுக்குத் தயாராக இல்லை"
    இந்த எடுத்துக்காட்டு உத்தியையும் அதற்கான API அழைப்புகளையும் காட்டுகிறது. நடைமுறையில் பயன்படுத்துவதற்கு முன் ஆபத்து மேலாண்மை, பிழைகளைக் கையாளுதல், பதிவுகள், கண்காணிப்பு ஆகியவற்றைச் சேர்த்து, விரிவாகச் சோதிக்க வேண்டும். இதை **சோதனைக் கணக்கில் மட்டுமே** இயக்குங்கள்.

→ மூலக் கோப்பு: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## இது என்ன செய்கிறது?

தொடக்க balance-ஐப் பதிவு செய்து, திறந்துள்ள **எல்லா** position-களையும் நேரடியாகக் கண்காணிக்கிறது. அமைத்த வரம்புகளில் ஏதேனும் மீறப்பட்டால், அதிக drawdown, margin call, அளவுக்கு மீறிய leverage ஆகியவற்றைக் கட்டுப்படுத்த எல்லா position-களையும் மூடும். இதன் கண்காணிப்பு முழு account-க்கும் பொருந்தும்.

## இது எப்படிச் செயல்படுகிறது?

1. Demo-வுக்காக 2 சோதனை position-களைத் திறக்கும் (BUY + SELL, தலா `0.01` lot).
2. தொடக்க account balance-ஐப் பதிவு செய்யும்.
3. `stream_position_profits()` மூலம் எல்லா position-களின் P&L-ஐ stream செய்யும்.
4. சுமார் 10 விநாடிகளுக்கு ஒருமுறை தற்போதைய drawdown, தினசரி P&L %, margin level, திறந்த position எண்ணிக்கை, மொத்த P&L ஆகியவற்றைக் காட்டும்.
5. **தானியங்கிப் பாதுகாப்பு** — பின்வரும் வரம்புகளில் ஏதேனும் மீறப்பட்டால் எல்லா position-களையும் மூடும்:
   - drawdown > `max_drawdown_percent`;
   - தினசரி இழப்பு > `max_daily_loss_percent`;
   - margin level < `min_margin_level`;
   - திறந்த position-கள் > `max_positions`.
6. வரம்பு மீறல்களையும் மூடப்பட்ட நிலைகளையும் பதிவு செய்து, இறுதியில் ஆபத்து அறிக்கையைக் காட்டும். நிரல் நிற்கும்போது மீதமுள்ள சோதனை நிலைகளையும் மூடும்.

## அளவுருக்கள்

பொருளை உருவாக்கும்போது `service`-ஐக் கொடுக்க வேண்டும். தேவையெனில் `RiskLimits`-ஐயும் கொடுக்கலாம்:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

`RiskLimits` புலங்கள்:

| புலம் | வகை | இயல்புநிலை | விளக்கம் |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | தொடக்க இருப்புடன் ஒப்பிடும்போது கணக்கின் நிகர மதிப்பு இந்தச் சதவீதத்துக்கு மேல் குறைந்தால் அனைத்து நிலைகளையும் மூடும். |
| `max_daily_loss_percent` | `float` | `5.0` | இன்றைய இழப்பு இந்த வரம்பைத் தாண்டினால் எல்லாவற்றையும் மூடும். |
| `min_margin_level` | `float` | `150.0` | மார்ஜின் அளவு இந்தச் சதவீதத்துக்குக் கீழே சென்றால் அனைத்து நிலைகளையும் மூடும். |
| `max_positions` | `int` | `10` | திறந்த நிலைகளின் எண்ணிக்கை இந்த வரம்பைத் தாண்டினால் அனைத்து நிலைகளையும் மூடும். |
| `max_risk_per_trade_percent` | `float` | `2.0` | ஒவ்வொரு வர்த்தகத்திற்கான இழப்பு வரம்பை அமைக்க எதிர்காலப் பயன்பாட்டுக்காக ஒதுக்கப்பட்டுள்ளது. |

`await start(duration_minutes=3.0)` monitor-ஐ இயக்கும். (Menu entry, module-இன் `run_risk_manager_example()` wrapper-ஐ அழைக்கும்.)

## எடுத்துக்காட்டு நிலைகள்

- **Drawdown:** தொடக்கத் தொகை $10,000, வரம்பு 10%. Equity → $8,900 (−11%) → திறந்துள்ள 3 position-களையும் மூடும்.
- **தினசரி இழப்பு:** வரம்பு 5% ($500). இன்று −$550 (−5.5%) → எல்லாவற்றையும் மூடும்.
- **Margin call தடுப்பு:** margin level 140% < 150% → margin விடுவிக்க position-களை மூடும்.
- **Position வரம்பு:** 12 திறந்துள்ளன > 10 → எல்லாவற்றையும் மூடும்.

## இயக்கும் முறை

```bash
cd examples
python main.py risk          # or: riskmanager, or menu item [14]
```

## அடிப்படைப் பயன்பாட்டு எடுத்துக்காட்டு

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits என்பது ஒருங்கிணைப்பியின் தொகுதியில் உள்ளது (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # அதிக வரம்பு
        max_daily_loss_percent=3.0,  # கடுமையான தினசரி வரம்பு
        min_margin_level=200.0,      # கூடுதல் margin பாதுகாப்பு
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## பயன்படுத்தப்படும் API செயல்முறைகள்

- **MT5Service:** `stream_position_profits()` (முக்கியம்), `get_opened_orders()`, `get_account_summary()`, `close_order()` (வரம்பு மீறும்போது `OrderCloseRequest` வழியாக அனைத்தையும் மூடும்).
- **MT5Sugar:** `buy_market()` / `sell_market()` — சோதனை position-களைத் திறக்கும் demo helper மட்டுமே இவற்றைப் பயன்படுத்தும் (orchestrator-க்கு `service` மட்டும் வழங்கப்படுகிறது).

## குறிப்புகள்

- இந்தப் பாதுகாப்பு முழு account-க்கும் பொருந்தும். வரம்பு மீறப்பட்டால் திறந்துள்ள **ஒவ்வொரு** position-ஐயும் மூடும். Demo வெளியேறும்போது அது திறந்த சோதனை trade-களைத் தனியாகச் சுத்தம் செய்யும்.
- ஒவ்வொரு stream update-இலும் வரம்புகள் சரிபார்க்கப்படுவதால், மீறல் ஏற்பட்டதும் கிட்டத்தட்ட உடனடியாக position-கள் மூடப்படும்.
- கூடுதல் பாதுகாப்புக்காக, உங்கள் runner-இல் இதை வேறு orchestrator-களுடன் இணைத்துப் பயன்படுத்தலாம்.

## தொடர்புடையவை

- [Strategies — முதன்மை அறிமுகம்](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

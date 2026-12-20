# Position Scaler ஒருங்கிணைப்பாளர்

> விலை நிர்ணயித்த படிகளை எட்டும்போது, திறந்த வர்த்தக நிலையின் அளவை அதிகரிக்கிறது. **Pyramiding** முறையில் லாபம் தரும் நிலையிலும், **averaging** முறையில் இழப்பில் உள்ள நிலையிலும் கூடுதல் அளவைச் சேர்க்கிறது. மொத்த அளவு நிர்ணயித்த உச்சவரம்புக்குள் இருக்கும்.

!!! warning "விளக்கத்திற்காக மட்டுமே — production பயன்பாட்டுக்குத் தயாராக இல்லை"
    இந்த எடுத்துக்காட்டு உத்தியையும் அதற்கான API அழைப்புகளையும் காட்டுகிறது. நடைமுறையில் பயன்படுத்துவதற்கு முன் வர்த்தக அளவு, எதிர்பார்த்த விலைக்கும் நிறைவேறிய விலைக்கும் உள்ள வேறுபாடு (slippage), பதிவுகள், கண்காணிப்பு ஆகியவற்றுக்கான ஏற்பாடுகளைச் செய்து, விரிவாகச் சோதிக்க வேண்டும். இதை **சோதனைக் கணக்கில் மட்டுமே** இயக்குங்கள்.

→ மூலக் கோப்பு: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## இது என்ன செய்கிறது?

ஒரு வர்த்தக நிலையின் அளவைப் படிப்படியாக அதிகரிக்கிறது. விலை அடுத்த படியை எட்டியதும், நிர்ணயித்த அளவைச் சேர்த்து அந்தப் படியைப் பதிவு செய்கிறது. ஒவ்வொரு படியிலும் ஒருமுறை மட்டுமே அளவு கூடும். மொத்த அளவுக்கு `max_total_volume` உச்சவரம்பாகும்.

## இது எப்படிச் செயல்படுகிறது?

1. அடிப்படை position-ஐத் தேர்ந்தெடுக்கிறது (ஒன்று வழங்கப்படாவிட்டால் சோதனை position-களைத் திறக்கும்); அதன் P&L-ஐ `stream_position_profits()` மூலம் stream செய்கிறது.
2. ஒவ்வொரு update-இலும் லாபம் அல்லது இழப்பை pips-இல் கணக்கிட்டு, அதை `scale_levels_pips` நிலைகளுடன் ஒப்பிடுகிறது.
3. விலை அடுத்த படியை எட்டும்போது, தொடக்க அளவில் `scale_volume_percent` சதவீதத்தைச் சேர்க்கிறது. போதுமான மார்ஜின் இருக்க வேண்டும். சேர்த்த பிறகும் மொத்த அளவு `max_total_volume` வரம்புக்குள் இருக்க வேண்டும்.
4. ஒவ்வொரு நிலையும் **ஒருமுறை மட்டுமே** செயல்படும். உடனுக்குடன் புதுப்பிக்கப்படும் முன்னேற்றப் பட்டையிலும் அவ்வப்போது வரும் நிலைச் செய்தியிலும் மொத்த வர்த்தக அளவையும், அந்த அளவு எத்தனை முறை அதிகரிக்கப்பட்டது என்பதையும் பார்க்கலாம்.

### இரண்டு முறைகள்

- **Pyramiding** (trend-ஐப் பின்தொடர்தல்): `+30/+60/+90` pips-இல் **லாபத்தில் உள்ள** position-களில் சேர்க்கிறது. ஒப்பீட்டளவில் குறைந்த risk; உண்மையான trend தேவை.
- **Averaging** (விலை சராசரிக்குத் திரும்பும் எனக் கருதுதல்): `−30/−60/−90` pips-இல் **இழப்பில் உள்ள** position-களில் சேர்க்கிறது. risk அதிகம் — கடுமையான வரம்புகளைப் பயன்படுத்துங்கள்.

## அளவுருக்கள்

| அளவுரு | வகை | இயல்புநிலை | விளக்கம் |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | தரவோடைகள், விலைகள், கணக்குச் சுருக்கம். |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, மார்ஜின் மற்றும் வர்த்தகக் குறியீட்டுக்கான உதவிச் செயல்முறைகள், `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` அல்லது `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | வர்த்தக அளவைக் கூட்ட வேண்டிய விலைப் படிகள் (pip அலகில்). |
| `scale_volume_percent` | `float` | `50.0` | ஒவ்வொரு படியிலும் சேர்க்க வேண்டிய தொடக்க வர்த்தக அளவின் சதவீதம். |
| `max_total_volume` | `float` | `0.50` | மொத்த வர்த்தக அளவின் உச்சவரம்பு (lot அலகில்). |
| `update_interval_ms` | `int` | `1000` | வர்த்தக நிலைப் புதுப்பிப்புகளுக்கு இடையிலான நேரம் (மில்லிவிநாடிகளில்). |
| `dry_run` | `bool` | `False` | ஆர்டர் அனுப்பாமல், வர்த்தக அளவைக் கூட்டுவதை உருவகப்படுத்தும். |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` loop-ஐ இயக்கும். `base_ticket` வழங்கப்படாவிட்டால், demo தனக்கான சோதனை position-களைத் திறக்கும்.

## எடுத்துக்காட்டு நிலை (pyramiding)

1.2000-இல் BUY EURUSD, அடிப்படை volume `0.10`, நிலைகள் `+30/+60/+90`, ஒவ்வொரு நிலையிலும் 50% (`0.05`) சேர்த்தல், அதிகபட்சம் `0.30`:

- விலை → 1.2030 (+30p) → 0.05 சேர்த்ததும் மொத்தம் 0.15
- விலை → 1.2060 (+60p) → 0.05 சேர்த்ததும் மொத்தம் 0.20
- விலை → 1.2090 (+90p) → 0.05 சேர்த்ததும் மொத்தம் 0.25

## இயக்கும் முறை

```bash
cd examples
python main.py scaler        # or: positionscaler, or menu item [12]
```

## அடிப்படைப் பயன்பாட்டு எடுத்துக்காட்டு

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType என்பது ஒருங்கிணைப்பியின் தொகுதியில் உள்ளது (12_position_scaler.py)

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

## பயன்படுத்தப்படும் API செயல்முறைகள்

- **MT5Service:** `stream_position_profits()` (முக்கியம்), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## குறிப்புகள்

- `max_total_volume` வரம்பை எப்போதும் பின்பற்றும்; volume சேர்ப்பதற்கு முன் free margin-ஐச் சரிபார்க்கும்.
- **Averaging** முறையில் இழப்பில் உள்ள position-களில் volume சேர்க்கப்படும். இதில் risk அதிகம் என்பதால் `max_total_volume`-ஐக் குறைவாக வைத்திருங்கள்.
- Demo இரண்டு சிறிய சோதனை position-களைத் திறக்கும். முதலாவதை அடிப்படையாகவும் இரண்டாவதை backup-ஆகவும் பயன்படுத்தும். வெளியேறும்போது தான் திறந்த சோதனை position-களை **மட்டுமே** மூடும்.

## தொடர்புடையவை

- [Strategies — முதன்மை அறிமுகம்](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

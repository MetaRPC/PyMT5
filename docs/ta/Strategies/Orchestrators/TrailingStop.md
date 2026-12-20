# Trailing Stop ஒருங்கிணைப்பாளர்

> சோதனை வர்த்தக நிலைகளைத் திறந்து அவற்றைக் கண்காணிக்கிறது. விலை சாதகமாக நகரும்போது, கிடைத்த லாபத்தைப் பாதுகாக்க Stop Loss-ஐ விலையுடன் நகர்த்துகிறது. இழப்பு வரம்பை மீறினாலோ, லாப இலக்கை உரிய நேரத்தில் எட்டாவிட்டாலோ அந்த நிலையைத் தானாக மூடும்.

!!! warning "விளக்கத்திற்காக மட்டுமே — production பயன்பாட்டுக்குத் தயாராக இல்லை"
    இந்த எடுத்துக்காட்டு உத்தியையும் அதற்கான API அழைப்புகளையும் காட்டுகிறது. நடைமுறையில் பயன்படுத்துவதற்கு முன் வர்த்தக அளவு, எதிர்பார்த்த விலைக்கும் நிறைவேறிய விலைக்கும் உள்ள வேறுபாடு (slippage), பதிவுகள், கண்காணிப்பு ஆகியவற்றுக்கான ஏற்பாடுகளைச் செய்து, விரிவாகச் சோதிக்க வேண்டும். இதை **சோதனைக் கணக்கில் மட்டுமே** இயக்குங்கள்.

→ மூலக் கோப்பு: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## இது என்ன செய்கிறது?

லாபத்தில் உள்ள position-இல் விலையைப் பின்தொடருமாறு Stop Loss-ஐ நகர்த்துகிறது. விலை திரும்பினால் கிடைத்த லாபத்தின் பெரும்பகுதியைப் பாதுகாக்க இது உதவும். இழப்பு உச்சவரம்பை எட்டினாலோ, குறிப்பிட்ட நேரத்திற்குள் லாபம் நிர்ணயித்த அளவை எட்டாவிட்டாலோ position-ஐ மூடும் விதிகளும் உள்ளன.

சோதனை எடுத்துக்காட்டு **தான் திறந்த நிலைகளை மட்டும்** அவற்றின் ticket எண்கள் மூலம் கண்காணித்து நிர்வகிக்கிறது.

## இது எப்படிச் செயல்படுகிறது?

1. சோதனைக்காக 2 position-களைத் தானாகத் திறக்கும் (BUY + SELL, ஒவ்வொன்றும் `0.01` lot).
2. `stream_position_profits()` மூலம் அவற்றின் லாபம் அல்லது இழப்பு பற்றிய புதுப்பிப்புகளை ஒவ்வொரு விநாடியும் பெறும்.
3. **நிலையை மூட வேண்டுமா என ஒவ்வொரு புதுப்பிப்பிலும் சரிபார்க்கிறது:**
   - இழப்பு `max_loss_pips`-ஐத் தாண்டினால் → உடனே மூடும்;
   - `max_wait_minutes` நேரத்திற்குள் லாபம் `activation_profit_pips`-ஐ எட்டாவிட்டால் → மூடும்.
4. **லாபம் `activation_profit_pips` அளவை எட்டியதும் Stop Loss விலையைப் பின்தொடரத் தொடங்கும்:**
   - Stop விலையை `trail_distance_pips` இடைவெளியில் பின்தொடரத் தொடங்கும்;
   - Stop சாதகமான திசையில் மட்டுமே நகரும்; தளர்த்தப்படாது.
5. 30 விநாடிகளுக்கு ஒருமுறை தற்போதைய நிலவரத்தையும் மீதமுள்ள நேரத்தையும் காட்டும்.
6. `duration_minutes` வரை இயங்கி, முடிவில் மொத்த P&L சுருக்கத்தை அச்சிடும்.

## அளவுருக்கள்

| அளவுரு | வகை | இயல்புநிலை | விளக்கம் |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | தரவோடைகள், விலைகள், `modify_order` ஆகியவற்றை அணுகும் இடைநிலை API. |
| `sugar` | `MT5Sugar` | — | மேல்நிலை உதவிச் செயல்முறைகள் (`buy_market`, `close_position`, `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | trailing செயல்படும்போது விலைக்கும் Stop-க்கும் இடையில் வைக்கப்படும் தூரம். |
| `activation_profit_pips` | `float` | `30.0` | trailing செயல்படத் தொடங்குவதற்கான குறைந்தபட்ச லாபம். |
| `update_interval_ms` | `int` | `1000` | வர்த்தக நிலைப் புதுப்பிப்புகளுக்கு இடையிலான நேரம் (மில்லிவிநாடிகளில்). |
| `symbols` | `list \| None` | `None` | கொடுத்த குறியீடுகளை மட்டும் கண்காணிக்கும். `None` என்றால் அனைத்தும். |
| `dry_run` | `bool` | `False` | ஆர்டர்களை மாற்றாமல், செய்யத் திட்டமிட்ட செயல்களைப் பதிவு செய்யும். |
| `max_wait_minutes` | `float` | `2.0` | இந்த நேரத்திற்குள் trailing செயல்படாவிட்டால் தானாக மூடும். |
| `max_loss_pips` | `float` | `50.0` | இழப்பு இந்த அளவைத் தாண்டியதும் தானாக மூடும். |
| `managed_tickets` | `list \| None` | `None` | கொடுத்த ticket எண்களுக்குரிய நிலைகளை மட்டும் நிர்வகிக்கும். `None` என்றால் எல்லா நிலைகளும். |

`await start(duration_minutes=3.0, cancellation_event=None)` loop-ஐ இயக்கும்.

## சூழல் எடுத்துக்காட்டு

1.2000-இல் BUY EURUSD — trailing 20 pips, செயல்படத் தொடங்கும் லாபம் 30 pips, அதிகபட்ச இழப்பு 50 pips, அதிகபட்சக் காத்திருப்பு 2 நிமிடங்கள்.

- **லாபம் கிடைத்தால்:** விலை → 1.2040 (+40p) சென்றதும் trailing செயல்பட்டு, SL 1.2020-இல் அமைக்கப்படும். விலை → 1.2060 (+60p), SL → 1.2040. விலை 1.2038-க்கு திரும்பும்போது → 1.2040-இல் உள்ள SL செயல்படும் = **+40 pips லாபம் பாதுகாக்கப்படும்**.
- **Trailing செயல்படாவிட்டால்:** விலை 2 நிமிடங்கள் ±10p அளவில் ஏறி இறங்குகிறது (ஒருபோதும் +30p எட்டவில்லை) → break-even அருகே தானாக மூடும்.
- **பெரிய இழப்பு:** விலை 1.1950-க்கு (−50p) குறைகிறது → இழப்பு வரம்பை எட்டியதும் தானாக மூடும்.

## இயக்கும் முறை

```bash
cd examples
python main.py trailing      # or: trailingstop, or menu item [11]
```

## அடிப்படைப் பயன்பாட்டு எடுத்துக்காட்டு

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

## பயன்படுத்தப்படும் API செயல்முறைகள்

- **MT5Service:** `stream_position_profits()` (முக்கியம்), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## குறிப்புகள்

- Stop-ஐ சாதகமான திசையில் **மட்டுமே** நகர்த்தும் — லாபத்தைப் பாதுகாக்கும்; risk-ஐ ஒருபோதும் அதிகரிக்காது.
- ஒவ்வொரு symbol-க்கும் pip அளவு கணக்கிடப்படும்: 3/5 இலக்க விலை கொண்ட symbol-களில் 1 pip = 10 point-கள்.
- 1 விநாடி streaming இடைவெளி தாமதத்தைக் குறைவாக வைத்திருக்கும். `Ctrl+C` அழுத்தினால் cancellation event மூலம் சீராக நிறுத்தப்படும்.
- `dry_run=True` என அமைத்தால் account-இல் மாற்றம் செய்யாமல், திட்டமிட்ட modify/close செயல்களை log செய்யும். Logic எவ்வாறு இயங்குகிறது என்பதைப் பார்க்க இது உதவும்.

## தொடர்புடையவை

- [Strategies — முதன்மை அறிமுகம்](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

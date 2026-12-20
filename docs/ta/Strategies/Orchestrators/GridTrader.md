# Grid Trading ஒருங்கிணைப்பாளர்

> தற்போதைய விலைக்கு இருபுறமும் சம இடைவெளியில் நிலுவை stop ஆர்டர்களை இடுகிறது. ஓர் ஆர்டர் செயல்பட்டு, அதன் வர்த்தக நிலை Take Profit விலையில் மூடப்பட்டதும், அதே விலைப் படியில் புதிய ஆர்டரை இடுகிறது.

!!! warning "விளக்கத்திற்காக மட்டுமே — production பயன்பாட்டுக்குத் தயாராக இல்லை"
    இந்த எடுத்துக்காட்டு உத்தியையும் அதற்கான API அழைப்புகளையும் காட்டுகிறது. நடைமுறையில் பயன்படுத்துவதற்கு முன் வர்த்தக அளவு, எதிர்பார்த்த விலைக்கும் நிறைவேறிய விலைக்கும் உள்ள வேறுபாடு (slippage), பதிவுகள், கண்காணிப்பு ஆகியவற்றுக்கான ஏற்பாடுகளைச் செய்து, விரிவாகச் சோதிக்க வேண்டும். இதை **சோதனைக் கணக்கில் மட்டுமே** இயக்குங்கள்.

→ மூலக் கோப்பு: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## இது என்ன செய்கிறது?

மைய விலைக்கு மேலும் கீழும் ஒரே pip இடைவெளியில் விலைப் படிகளை அமைத்து, ஒவ்வொரு படியிலும் நிலுவை ஆர்டரை இடுகிறது. ஒவ்வொரு ஆர்டருக்கும் அடுத்த படியில் Take Profit அமையும். அந்த இலக்கில் வர்த்தக நிலை மூடப்பட்டதும், தொடக்கப் படியில் புதிய ஆர்டரை இடுகிறது. விலை ஒரு வரம்புக்குள் ஏறி இறங்கும்போது இந்த முறை பொருந்தும்.

## இது எப்படிச் செயல்படுகிறது?

1. தற்போதைய விலையைப் பெற்று, அதை மையமாகக் கொண்டு grid நிலைகளைக் கணக்கிடுகிறது.
2. pending order-களை வைக்கிறது. Hedging grid-இல் மேலே `BUY_STOP`, கீழே `SELL_STOP` வைக்கப்படும்.
3. `stream_opened_tickets()` மூலம் ஆர்டர்கள் மற்றும் வர்த்தக நிலைகளின் ticket எண்களைப் பெற்று மாற்றங்களைக் கண்காணிக்கிறது.
4. ஒரு நிலையில் உள்ள order செயல்பட்டு TP-யில் மூடப்பட்டதும், அதே நிலைக்கு புதிய order வைக்கிறது.
5. `duration_minutes` குறிப்பிடும் நேரம் வரை grid-ஐப் பராமரிக்கும். நிறுத்தும்போது pending order-களை ரத்து செய்யும்.

### இரண்டு முறைகள்

- **Hedging** (இரு திசைகள்): மேலே `BUY_STOP` + கீழே `SELL_STOP` — விலை இரு திசைகளிலும் நகரும்போது கிடைக்கும் வாய்ப்புகளைப் பயன்படுத்த முயலும்.
- **Directional** (ஒரு திசை): `BUY_STOP` அல்லது `SELL_STOP` மட்டும் — தெளிவான trend-ஐப் பின்தொடரும்; செயல்பாடு குறைவாக இருக்கும்.

## அளவுருக்கள்

| அளவுரு | வகை | இயல்புநிலை | விளக்கம் |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | ஆர்டர் அனுப்புதல், ticket புதுப்பிப்புகள், விலைகளைப் பெறுதல். |
| `sugar` | `MT5Sugar` | — | விலையின் point மதிப்பையும் தசம இலக்கங்களையும் பெற `get_symbol_info()` பயன்படும். |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` அல்லது `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | நிலைகளுக்கு இடையிலான தூரம். |
| `levels_above` | `int` | `3` | மையத்துக்கு மேலுள்ள நிலைகளின் எண்ணிக்கை. |
| `levels_below` | `int` | `3` | மையத்துக்குக் கீழுள்ள நிலைகளின் எண்ணிக்கை. |
| `volume_per_level` | `float` | `0.01` | ஒவ்வொரு ஆர்டருக்குமான வர்த்தக அளவு. |
| `take_profit_pips` | `float \| None` | `None` | TP தூரம் (`None` என்றால் `grid_step_pips` பயன்படுத்தப்படும்). |
| `update_interval_ms` | `int` | `1000` | ஆர்டர்களின் நிலையை மீண்டும் சரிபார்க்கும் இடைவெளி (மில்லிவிநாடிகளில்). |
| `dry_run` | `bool` | `False` | ஆர்டர் அனுப்பாமல் உத்தியை உருவகப்படுத்தும். |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` loop-ஐ இயக்கும்.

## விலைக் கட்டத்தின் எடுத்துக்காட்டு

EURUSD, மையம் 1.2000, இடைவெளி 20 pips, மேலே 3 / கீழே 3 நிலைகள் (hedging):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

1.2020-இல் உள்ள BUY செயல்பட்டு, அதன் TP ஆன 1.2040-இல் மூடப்பட்டதும், 1.2020-இல் புதிய `BUY_STOP` வைக்கப்படும்.

## இயக்கும் முறை

```bash
cd examples
python main.py grid          # or: gridtrading, or menu item [13]
```

## அடிப்படைப் பயன்பாட்டு எடுத்துக்காட்டு

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType என்பது ஒருங்கிணைப்பியின் தொகுதியில் உள்ளது (13_grid_trader.py)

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

## பயன்படுத்தப்படும் API செயல்முறைகள்

- **MT5Service:** `stream_opened_tickets()` (முக்கிய polling method), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## குறிப்புகள்

- விலை ஒரு வரம்புக்குள் நகரும் சந்தைகளில் சிறப்பாகச் செயல்படும்; வலுவான ஒருதிசை trend இருந்தால், எதிர்புற stop order-கள் தொடர்ந்து செயல்படலாம் (அப்போது `DIRECTIONAL` முறையைப் பயன்படுத்துங்கள்).
- `OrderSendRequest`-உடன் `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` பயன்படுத்துகிறது; pending order-களை `close_order()` மூலம் ரத்து செய்கிறது.
- Ticket-களை `stream_opened_tickets()` மூலம் அவ்வப்போது கேட்டு அறிகிறது. இதற்கு event அடிப்படையிலான `stream_trade_updates()` பயன்படுத்தப்படுவதில்லை.
- சீராக நிறுத்தும்போது grid உருவாக்கிய pending order-கள் அனைத்தும் ரத்து செய்யப்படும்.

## தொடர்புடையவை

- [Strategies — முதன்மை அறிமுகம்](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)

# Trailing Stop Orchestrator

> Automatiseret styring af trailing stop-loss med intelligent auto-luk. Åbner testpositioner, overvåger dem i realtid og flytter stop-loss tættere på kursen for at låse fortjeneste fast — samtidig med at den lukker positioner, der går i stå eller taber.

!!! warning "Kun demonstration — ikke produktionsklar"
    Denne orchestrator viser strategiidéen og de API-kald, der ligger bag den. En rigtig udrulning kræver ordentlig positionsstørrelse, slippage-kontrol, logning, overvågning og omfattende test. Kør den kun på en **demokonto**.

→ Kilde: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## Hvad den gør

Holder en beskyttende stop-loss trailing bag en profitabel position, så du — når kursen vender — beholder det meste af gevinsten i stedet for at give det hele tilbage. Den håndhæver også to sikkerhedsudgange: et hårdt tabsloft og et "virkede ikke i tide"-timeout.

Den håndterer **kun de positioner, den selv har åbnet** (sporet via ticket), så den lader resten af din konto være urørt.

## Hvordan den virker

1. Åbner automatisk 2 testpositioner (BUY + SELL, `0.01` lot hver).
2. Streamer live-P&L for dem via `stream_position_profits()` hvert sekund.
3. **Auto-luk-tjek** (ved hver opdatering):
   - tab overskrider `max_loss_pips` → luk med det samme;
   - fortjenesten har ikke nået `activation_profit_pips` inden for `max_wait_minutes` → luk.
4. **Aktivering af trailing** (fortjeneste ≥ `activation_profit_pips`):
   - stoppet begynder at følge kursen `trail_distance_pips` bag den;
   - stoppet flytter sig kun i gunstig retning (det løsnes aldrig).
5. Udskriver en detaljeret status med nedtællingstimere hvert 30. sekund.
6. Kører i `duration_minutes` og udskriver derefter en oversigt med samlet P&L.

## Parametre

| Parameter | Type | Standard | Betydning |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Typet facade brugt til streaming, kurser og `modify_order`. |
| `sugar` | `MT5Sugar` | — | Hjælpemetoder på højt niveau (`buy_market`, `close_position`, `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | Afstanden, der holdes mellem kursen og stoppet, når trailing er aktiv. |
| `activation_profit_pips` | `float` | `30.0` | Minimumsfortjeneste, før trailing slår til. |
| `update_interval_ms` | `int` | `1000` | Hvor ofte positionsstreamen rapporterer (ms). |
| `symbols` | `list \| None` | `None` | Begræns til disse symboler (`None` = alle). |
| `dry_run` | `bool` | `False` | Log tilsigtede handlinger uden at ændre ordrer. |
| `max_wait_minutes` | `float` | `2.0` | Auto-luk, hvis trailing aldrig aktiveres inden for denne tid. |
| `max_loss_pips` | `float` | `50.0` | Auto-luk, når tabet overskrider dette. |
| `managed_tickets` | `list \| None` | `None` | Håndter kun disse tickets (`None` = hver position). |

`await start(duration_minutes=3.0, cancellation_event=None)` kører loopet.

## Eksempelscenarie

BUY EURUSD ved 1.2000 — trail 20 pips, aktivering 30 pips, maks. tab 50 pips, maks. ventetid 2 min.

- **Profitabel:** kurs → 1.2040 (+40p) aktiverer trailing, SL sat til 1.2020. Kurs → 1.2060 (+60p), SL → 1.2040. Kursen vender til 1.2038 → SL ved 1.2040 udløses = **+40 pips låst fast**.
- **Ingen aktivering:** kursen svinger ±10p i 2 minutter (når aldrig +30p) → auto-luk omkring break-even.
- **Stort tab:** kursen falder til 1.1950 (−50p) → auto-luk ved tabsloftet.

## Kør den

```bash
cd examples
python main.py trailing      # eller: trailingstop, eller menupunkt [11]
```

## Minimal brug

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

## Anvendte API-metoder

- **MT5Service:** `stream_position_profits()` (kerne), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## Noter

- Flytter stoppet **kun** i gunstig retning — det låser fortjeneste fast, udvider aldrig risikoen.
- Pip-størrelsen udledes pr. symbol: på 3/5-cifrede symboler er 1 pip = 10 points.
- Streaming (1 s) holder latens lav; `Ctrl+C` udløser en pæn nedlukning via annulleringseventen.
- `dry_run=True` logger hver tilsigtet ændring/lukning uden at røre kontoen — brug det til at følge logikken sikkert.

## Se også

- [Strategies — hovedoversigt](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

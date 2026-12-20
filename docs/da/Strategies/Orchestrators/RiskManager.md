# Risk Manager Orchestrator

> En realtidsvagt for kontoen: den overvåger kontoens helbred og **lukker alt**, i det øjeblik en risikogrænse overskrides — drawdown, dagligt tab, margin-niveau eller antal positioner.

!!! warning "Kun til demonstration — ikke produktionsklar"
    Denne orchestrator viser strategiens idé og de API-kald, der ligger bag. En reel idriftsættelse kræver omfattende risikostyring, fejlhåndtering, logning, overvågning og omfattende test. Kør den kun på en **demokonto**.

→ Kilde: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## Hvad den gør

Fanger startsaldoen og overvåger derefter **alle** åbne positioner i realtid. Hvis en konfigureret tærskel krydses, lukker den hver position på én gang for at beskytte kontoen mod løbsk drawdown, margin calls og overgearing. I modsætning til de andre orchestratorer tager den et kontodækkende perspektiv frem for at styre én strategi.

## Hvordan den virker

1. Åbner 2 testpositioner (BUY + SELL, `0.01` lot) til demoen.
2. Registrerer den indledende kontosaldo.
3. Streamer P&L for alle positioner via `stream_position_profits()`.
4. Cirka hvert 10. sekund udskrives: aktuel drawdown, dagligt P&L %, margin-niveau, antal åbne positioner, samlet P&L.
5. **Automatisk beskyttelse** — lukker alle positioner, hvis en grænse overskrides:
   - drawdown > `max_drawdown_percent`;
   - dagligt tab > `max_daily_loss_percent`;
   - margin-niveau < `min_margin_level`;
   - åbne positioner > `max_positions`.
6. Logger hver overtrædelse og lukning og udskriver derefter en afsluttende risikorapport. Testpositioner ryddes op ved afslutning.

## Parametre

Konstruktøren tager `service` og en valgfri `RiskLimits`:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

Felter i `RiskLimits`:

| Felt | Type | Standard | Betydning |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | Luk alt, hvis egenkapitalen falder så meget fra startsaldoen. |
| `max_daily_loss_percent` | `float` | `5.0` | Luk alt, hvis dagens tab overstiger dette. |
| `min_margin_level` | `float` | `150.0` | Luk alt, hvis margin-niveauet falder under dette (%). |
| `max_positions` | `int` | `10` | Luk alt, hvis åbne positioner overstiger dette. |
| `max_risk_per_trade_percent` | `float` | `2.0` | Reserveret til fremtidig størrelsesberegning pr. handel. |

`await start(duration_minutes=3.0)` kører overvågningen. (Menupunktet kalder modulets `run_risk_manager_example()`-wrapper.)

## Eksempler på scenarier

- **Drawdown:** start $10.000, grænse 10%. Egenkapital → $8.900 (−11%) → luk alle 3 positioner.
- **Dagligt tab:** grænse 5% ($500). I dag −$550 (−5,5%) → luk alt.
- **Forebyggelse af margin call:** margin-niveau 140% < 150% → luk for at frigøre margin.
- **Positionsgrænse:** 12 åbne > 10 → luk alt.

## Kør den

```bash
cd examples
python main.py risk          # eller: riskmanager, eller menupunkt [14]
```

## Minimal brug

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits bor i orchestrator-modulet (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # mere plads
        max_daily_loss_percent=3.0,  # strengere daglig grænse
        min_margin_level=200.0,      # højere margin-buffer
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Anvendte API-metoder

- **MT5Service:** `stream_position_profits()` (kerne), `get_opened_orders()`, `get_account_summary()`, `close_order()` (masselukning ved overskridelse, via `OrderCloseRequest`).
- **MT5Sugar:** `buy_market()` / `sell_market()` — bruges kun af demo-hjælperen, der åbner testpositionerne (orchestratoren selv tager kun `service`).

## Noter

- Dette er kontodækkende beskyttelse — den handler på **hver** åben position, ikke kun dem, den selv har åbnet (bortset fra demoens oprydning af dens egne testhandler).
- Tærskler kontrolleres ved hver stream-opdatering, så en overskridelse udløser en næsten øjeblikkelig lukning.
- Par den med en hvilken som helst anden orchestrator i din egen runner for at tilføje et sikkerhedsnet.

## Se også

- [Strategies — Master Overview](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

# Position Scaler Orchestrator

> Tilføjer volumen til en eksisterende position på foruddefinerede kursniveauer — enten **pyramiding** ind i en vinder eller **averaging** ind i en taber — samtidig med at den overholder et hårdt loft over den samlede volumen.

!!! warning "Kun demonstration — ikke produktionsklar"
    Denne orchestrator viser strategiidéen og de API-kald, der ligger bag den. En rigtig udrulning kræver ordentlig positionsstørrelse, slippage-kontrol, logning, overvågning og omfattende test. Kør den kun på en **demokonto**.

→ Kilde: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## Hvad den gør

Skalerer en enkelt baseposition i trin. Hver gang kursen når det næste konfigurerede niveau, tilføjer den en skive volumen og registrerer, at niveauet er udløst (så den aldrig fordobler på det samme niveau). Den samlede eksponering er altid begrænset til `max_total_volume`.

## Hvordan den virker

1. Vælger en baseposition (åbner testpositioner, hvis ingen angives) og streamer dens P&L via `stream_position_profits()`.
2. Ved hver opdatering måler den fortjeneste/tab i pips mod de konfigurerede `scale_levels_pips`.
3. Når et niveau nås, tilføjer den `scale_volume_percent` af basevolumen — så længe den nye samlede volumen holder sig under `max_total_volume`, og margin tillader det.
4. Hvert niveau udløses **én gang**. En live-statuslinje og periodisk status viser den samlede volumen og antallet af skaleringer.

### To tilstande

- **Pyramiding** (trend-følgende): tilføjer til **profitable** positioner ved `+30/+60/+90` pips. Lavere risiko, kræver en reel trend.
- **Averaging** (mean-reversion): tilføjer til **tabende** positioner ved `−30/−60/−90` pips. Højere risiko — brug strenge grænser.

## Parametre

| Parameter | Type | Standard | Betydning |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming, kurser, kontooversigt. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, margin- og symbol-hjælpemetoder, `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` eller `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | Pip-niveauer, hvor der skal tilføjes volumen. |
| `scale_volume_percent` | `float` | `50.0` | Procent af basevolumen, der tilføjes pr. niveau. |
| `max_total_volume` | `float` | `0.50` | Hårdt loft over den samlede volumen (lots). |
| `update_interval_ms` | `int` | `1000` | Interval for positionsstreamen (ms). |
| `dry_run` | `bool` | `False` | Simulér tilføjelser uden at udføre dem. |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` kører loopet. Hvis `base_ticket` udelades, åbner demoen sine egne testpositioner.

## Eksempelscenarie (pyramiding)

BUY EURUSD ved 1.2000, basevolumen `0.10`, niveauer `+30/+60/+90`, tilføj 50% (`0.05`) pr. niveau, loft `0.30`:

- kurs → 1.2030 (+30p) → tilføj 0.05 → samlet 0.15
- kurs → 1.2060 (+60p) → tilføj 0.05 → samlet 0.20
- kurs → 1.2090 (+90p) → tilføj 0.05 → samlet 0.25

## Kør den

```bash
cd examples
python main.py scaler        # eller: positionscaler, eller menupunkt [12]
```

## Minimal brug

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType ligger i orchestrator-modulet (12_position_scaler.py)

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

## Anvendte API-metoder

- **MT5Service:** `stream_position_profits()` (kerne), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## Noter

- Overholder altid `max_total_volume` og tjekker fri margin, før der tilføjes.
- **Averaging** tilføjer til tabere — det er den mere risikofyldte tilstand; hold `max_total_volume` stramt.
- Demoen åbner 2 små testpositioner, bruger den første som base og den anden som backup og lukker **kun** sine egne testpositioner ved afslutning.

## Se også

- [Strategies — hovedoversigt](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

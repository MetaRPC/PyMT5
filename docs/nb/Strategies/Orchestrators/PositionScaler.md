# PositionScaler-orkestrator

> Legger volum til en eksisterende posisjon på forhåndsdefinerte prisnivåer — enten **pyramiding** inn i en vinner eller **averaging** inn i en taper — og holder et hardt tak på totalt volum.

!!! warning "Bare demonstrasjon — ikke klar for produksjon"
    Denne orkestratoren viser strategiideen og API-kallene bak. En ekte utrulling trenger riktig posisjonsstørrelse, slippage-kontroll, logging, overvåking og omfattende testing. Kjør den bare på en **demokonto**.

→ Kilde: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## Hva den gjør

Skalerer én basisposisjon i steg. Hver gang prisen når neste konfigurerte nivå, legger den til en skive volum og registrerer at nivået har slått inn (så den aldri dobler på samme nivå). Total eksponering klemmes alltid til `max_total_volume`.

## Slik virker det

1. Velger en basisposisjon (åpner testposisjoner hvis ingen sendes inn) og strømmer P/L via `stream_position_profits()`.
2. Ved hver oppdatering måler den gevinst/tap i pip mot de konfigurerte `scale_levels_pips`.
3. Når et nivå nås, legger den til `scale_volume_percent` av basisvolumet — så lenge den nye totalen holder seg under `max_total_volume` og marginen tillater det.
4. Hvert nivå utløses **én gang**. En fremdriftslinje i sanntid og periodisk status viser totalt volum og antall skaleringer.

### To modi

- **Pyramiding** (trendfølgende): legger til på **lønnsomme** posisjoner ved `+30/+60/+90` pip. Lavere risiko, trenger en ekte trend.
- **Averaging** (mean-reversion): legger til på **tapende** posisjoner ved `−30/−60/−90` pip. Høyere risiko — bruk strenge grenser.

## Parametere

| Parameter | Type | Standard | Betydning |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Strømming, kurser, kontosammendrag. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, hjelpere for margin og symbol, `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` eller `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | Pip-nivåer der volum skal legges til. |
| `scale_volume_percent` | `float` | `50.0` | Prosent av basisvolum som legges til per nivå. |
| `max_total_volume` | `float` | `0.50` | Hardt tak på samlet volum (lot). |
| `update_interval_ms` | `int` | `1000` | Intervall for posisjonsstrømmen (ms). |
| `dry_run` | `bool` | `False` | Simuler tillegg uten å utføre dem. |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` kjører løkken. Hvis `base_ticket` utelates, åpner demoen sine egne testposisjoner.

## Eksempelscenario (pyramiding)

BUY EURUSD til 1.2000, basisvolum `0.10`, nivåer `+30/+60/+90`, legg til 50 % (`0.05`) per nivå, tak `0.30`:

- pris → 1.2030 (+30p) → legg til 0.05 → totalt 0.15
- pris → 1.2060 (+60p) → legg til 0.05 → totalt 0.20
- pris → 1.2090 (+90p) → legg til 0.05 → totalt 0.25

## Kjør den

```bash
cd examples
python main.py scaler        # eller: positionscaler, eller menypunkt [12]
```

## Minimal bruk

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType ligger i orkestratormodulen (12_position_scaler.py)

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

## API-metoder som brukes

- **MT5Service:** `stream_position_profits()` (kjerne), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## Merknader

- Respekterer alltid `max_total_volume`, og sjekker fri margin før tillegg.
- **Averaging** legger til på tapere — det er modusen med høyere risiko; hold `max_total_volume` stramt.
- Demoen åpner 2 små testposisjoner, bruker den første som basis og den andre som reserve, og lukker **bare** sine egne testposisjoner ved avslutning.

## Se også

- [Strategier — Oversikt](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

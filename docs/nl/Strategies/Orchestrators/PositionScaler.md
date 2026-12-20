# Position Scaler-orchestrator

> Voegt volume toe aan een bestaande positie op vooraf gedefinieerde prijsniveaus — ofwel **pyramiding** in een winnaar, ofwel **averaging** in een verliezer — met inachtneming van een harde totaalvolumelimiet.

!!! warning "Alleen demonstratie — niet productieklaar"
    Deze orchestrator toont het strategie-idee en de API-aanroepen erachter. Een echte uitrol vereist correcte positiegrootte, slippage-controle, logging, monitoring en uitgebreide tests. Voer hem alleen uit op een **demo-account**.

→ Broncode: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## Wat het doet

Schaalt één basispositie in stappen op. Telkens als de prijs het volgende geconfigureerde niveau bereikt, voegt het een deel van het volume toe en registreert het dat het niveau is geactiveerd (zodat het nooit dubbel toevoegt op hetzelfde niveau). De totale blootstelling wordt altijd begrensd tot `max_total_volume`.

## Hoe het werkt

1. Kiest een basispositie (opent testposities als er geen wordt doorgegeven) en streamt de P&L ervan via `stream_position_profits()`.
2. Meet bij elke update de winst/verlies in pips ten opzichte van de geconfigureerde `scale_levels_pips`.
3. Wanneer een niveau wordt bereikt, voegt het `scale_volume_percent` van het basisvolume toe — zolang het nieuwe totaal onder `max_total_volume` blijft en de marge het toelaat.
4. Elk niveau wordt **één keer** getriggerd. Een live voortgangsbalk en periodieke status tonen het totale volume en het aantal opschalingen.

### Twee modi

- **Pyramiding** (trendvolgend): voegt toe aan **winstgevende** posities op `+30/+60/+90` pips. Lager risico, vereist een echte trend.
- **Averaging** (mean-reversion): voegt toe aan **verliezende** posities op `−30/−60/−90` pips. Hoger risico — gebruik strikte limieten.

## Parameters

| Parameter | Type | Standaard | Betekenis |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming, koersen, accountoverzicht. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, marge- & symboolhelpers, `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` of `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | Pip-niveaus waarop volume wordt toegevoegd. |
| `scale_volume_percent` | `float` | `50.0` | Percentage van het basisvolume dat per niveau wordt toegevoegd. |
| `max_total_volume` | `float` | `0.50` | Harde limiet op het gecombineerde volume (lots). |
| `update_interval_ms` | `int` | `1000` | Interval van de positiestream (ms). |
| `dry_run` | `bool` | `False` | Simuleer toevoegingen zonder uit te voeren. |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` start de lus. Als `base_ticket` wordt weggelaten, opent de demo zijn eigen testposities.

## Voorbeeldscenario (pyramiding)

BUY EURUSD op 1.2000, basisvolume `0.10`, niveaus `+30/+60/+90`, voeg 50% (`0.05`) per niveau toe, limiet `0.30`:

- prijs → 1.2030 (+30p) → voeg 0.05 toe → totaal 0.15
- prijs → 1.2060 (+60p) → voeg 0.05 toe → totaal 0.20
- prijs → 1.2090 (+90p) → voeg 0.05 toe → totaal 0.25

## Uitvoeren

```bash
cd examples
python main.py scaler        # of: positionscaler, of menu-item [12]
```

## Minimaal gebruik

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType staat in de orchestrator-module (12_position_scaler.py)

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

## Gebruikte API-methoden

- **MT5Service:** `stream_position_profits()` (kern), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## Opmerkingen

- Respecteert altijd `max_total_volume` en controleert de vrije marge voordat het toevoegt.
- **Averaging** voegt toe aan verliezers — dit is de modus met het hoogste risico; houd `max_total_volume` krap.
- De demo opent 2 kleine testposities, gebruikt de eerste als basis en de tweede als back-up, en sluit bij het afsluiten **alleen** zijn eigen testposities.

## Zie ook

- [Strategieën — Hoofdoverzicht](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

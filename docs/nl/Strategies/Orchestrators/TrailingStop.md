# Trailing Stop-orchestrator

> Geautomatiseerd beheer van de trailing stop-loss met intelligente auto-close. Opent testposities, bewaakt ze in real time, en verplaatst de stop-loss dichter naar de prijs om winst vast te zetten — terwijl posities die stilvallen of verliezen worden afgekapt.

!!! warning "Alleen demonstratie — niet productieklaar"
    Deze orchestrator toont het strategie-idee en de API-aanroepen erachter. Een echte uitrol vereist correcte positiegrootte, slippage-controle, logging, monitoring en uitgebreide tests. Voer hem alleen uit op een **demo-account**.

→ Broncode: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## Wat het doet

Houdt een beschermende stop-loss achter een winstgevende positie aan, zodat je — zodra de prijs omkeert — het grootste deel van de winst behoudt in plaats van alles terug te geven. Het dwingt ook twee veilige exits af: een harde verlieslimiet en een 'niet op tijd gelukt'-timeout.

Het beheert **alleen de posities die het zelf heeft geopend** (bijgehouden per ticket), zodat het de rest van je account ongemoeid laat.

## Hoe het werkt

1. Opent automatisch 2 testposities (BUY + SELL, elk `0.01` lot).
2. Streamt live P&L ervan via `stream_position_profits()` elke seconde.
3. **Auto-close-controles** (bij elke update):
   - verlies overschrijdt `max_loss_pips` → direct sluiten;
   - winst heeft `activation_profit_pips` niet bereikt binnen `max_wait_minutes` → sluiten.
4. **Trailing-activering** (winst ≥ `activation_profit_pips`):
   - de stop begint de prijs te volgen op `trail_distance_pips` erachter;
   - de stop beweegt alleen in de gunstige richting (hij komt nooit losser te staan).
5. Print elke 30 seconden een gedetailleerde status met afteltimers.
6. Draait gedurende `duration_minutes` en print daarna een samenvatting met de totale P&L.

## Parameters

| Parameter | Type | Standaard | Betekenis |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Getypeerde facade voor streaming, koersen en `modify_order`. |
| `sugar` | `MT5Sugar` | — | Helpers op hoog niveau (`buy_market`, `close_position`, `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | Afstand tussen prijs en stop zodra trailing actief is. |
| `activation_profit_pips` | `float` | `30.0` | Minimale winst voordat trailing wordt ingeschakeld. |
| `update_interval_ms` | `int` | `1000` | Hoe vaak de positiestream rapporteert (ms). |
| `symbols` | `list \| None` | `None` | Beperk tot deze symbolen (`None` = alle). |
| `dry_run` | `bool` | `False` | Log voorgenomen acties zonder orders te wijzigen. |
| `max_wait_minutes` | `float` | `2.0` | Auto-close als trailing binnen deze tijd niet activeert. |
| `max_loss_pips` | `float` | `50.0` | Auto-close zodra het verlies dit overschrijdt. |
| `managed_tickets` | `list \| None` | `None` | Beheer alleen deze tickets (`None` = elke positie). |

`await start(duration_minutes=3.0, cancellation_event=None)` start de lus.

## Voorbeeldscenario

BUY EURUSD op 1.2000 — trail 20 pips, activering 30 pips, max. verlies 50 pips, max. wachttijd 2 min.

- **Winstgevend:** prijs → 1.2040 (+40p) activeert trailing, SL ingesteld op 1.2020. Prijs → 1.2060 (+60p), SL → 1.2040. Prijs keert om naar 1.2038 → SL op 1.2040 wordt getriggerd = **+40 pips vastgezet**.
- **Geen activering:** prijs oscilleert ±10p gedurende 2 minuten (bereikt nooit +30p) → auto-close rond break-even.
- **Groot verlies:** prijs daalt naar 1.1950 (−50p) → auto-close bij de verlieslimiet.

## Uitvoeren

```bash
cd examples
python main.py trailing      # of: trailingstop, of menu-item [11]
```

## Minimaal gebruik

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

## Gebruikte API-methoden

- **MT5Service:** `stream_position_profits()` (kern), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## Opmerkingen

- Verplaatst de stop **alleen** in de gunstige richting — het zet winst vast, vergroot nooit het risico.
- De pip-grootte wordt per symbool afgeleid: op symbolen met 3/5 cijfers is 1 pip = 10 points.
- Streaming (1 s) houdt de latency laag; `Ctrl+C` activeert een nette afsluiting via de cancellation event.
- `dry_run=True` logt elke voorgenomen modify/close zonder de account aan te raken — gebruik het om de logica veilig te observeren.

## Zie ook

- [Strategieën — Hoofdoverzicht](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

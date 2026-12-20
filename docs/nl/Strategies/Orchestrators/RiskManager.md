# Risk Manager-orchestrator

> Een real-time accountbewaker: hij bewaakt de gezondheid van de account en **sluit alles** op het moment dat een risicolimiet wordt overschreden — drawdown, dagelijks verlies, margeniveau of aantal posities.

!!! warning "Alleen demonstratie — niet productieklaar"
    Deze orchestrator toont het strategie-idee en de API-aanroepen erachter. Een echte uitrol vereist uitgebreid risicobeheer, foutafhandeling, logging, monitoring en uitgebreide tests. Voer hem alleen uit op een **demo-account**.

→ Broncode: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## Wat het doet

Legt het beginsaldo vast en bewaakt vervolgens **alle** open posities in real time. Als een geconfigureerde drempel wordt overschreden, sluit het elke positie tegelijk om de account te beschermen tegen op hol geslagen drawdown, margin calls en overmatige hefboomwerking. In tegenstelling tot de andere orchestrators hanteert het een accountbrede blik in plaats van het beheren van één strategie.

## Hoe het werkt

1. Opent 2 testposities (BUY + SELL, `0.01` lot) voor de demo.
2. Registreert het initiële accountsaldo.
3. Streamt de P&L voor alle posities via `stream_position_profits()`.
4. Print elke ~10 seconden: huidige drawdown, dagelijks P&L %, margeniveau, aantal open posities, totale P&L.
5. **Automatische bescherming** — sluit alle posities als een limiet wordt overschreden:
   - drawdown > `max_drawdown_percent`;
   - dagelijks verlies > `max_daily_loss_percent`;
   - margeniveau < `min_margin_level`;
   - open posities > `max_positions`.
6. Logt elke overtreding en sluiting en print daarna een definitief risicorapport. Testposities worden bij het afsluiten opgeruimd.

## Parameters

De constructor neemt `service` en een optionele `RiskLimits`:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

Velden van `RiskLimits`:

| Veld | Type | Standaard | Betekenis |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | Sluit alles als de equity dit ver onder het beginsaldo daalt. |
| `max_daily_loss_percent` | `float` | `5.0` | Sluit alles als het verlies van vandaag dit overschrijdt. |
| `min_margin_level` | `float` | `150.0` | Sluit alles als het margeniveau hieronder zakt (%). |
| `max_positions` | `int` | `10` | Sluit alles als het aantal open posities dit overschrijdt. |
| `max_risk_per_trade_percent` | `float` | `2.0` | Gereserveerd voor toekomstige positiegrootte per trade. |

`await start(duration_minutes=3.0)` start de monitor. (Het menu-item roept de `run_risk_manager_example()`-wrapper van de module aan.)

## Voorbeeldscenario's

- **Drawdown:** start $10.000, limiet 10%. Equity → $8.900 (−11%) → sluit alle 3 posities.
- **Dagelijks verlies:** limiet 5% ($500). Vandaag −$550 (−5,5%) → sluit alles.
- **Voorkomen van margin call:** margeniveau 140% < 150% → sluiten om marge vrij te maken.
- **Positielimiet:** 12 open > 10 → sluit alles.

## Uitvoeren

```bash
cd examples
python main.py risk          # of: riskmanager, of menu-item [14]
```

## Minimaal gebruik

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits staat in de orchestrator-module (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # meer ruimte
        max_daily_loss_percent=3.0,  # strengere dagelijkse limiet
        min_margin_level=200.0,      # hogere margebuffer
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Gebruikte API-methoden

- **MT5Service:** `stream_position_profits()` (kern), `get_opened_orders()`, `get_account_summary()`, `close_order()` (bulksluiting bij overschrijding, via `OrderCloseRequest`).
- **MT5Sugar:** `buy_market()` / `sell_market()` — alleen gebruikt door de demo-helper die de testposities opent (de orchestrator zelf neemt alleen `service`).

## Opmerkingen

- Dit is accountbrede bescherming — het werkt op **elke** open positie, niet alleen op die het zelf opende (behalve de demo-opruiming van zijn eigen testtrades).
- Drempels worden bij elke stream-update gecontroleerd, dus een overschrijding leidt tot een vrijwel onmiddellijke sluiting.
- Combineer het met een andere orchestrator in je eigen runner om een vangnet toe te voegen.

## Zie ook

- [Strategieën — Hoofdoverzicht](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

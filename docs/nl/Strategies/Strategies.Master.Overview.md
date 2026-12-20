# Strategieën — Hoofdoverzicht

> Eén pagina om je snel te oriënteren: welke orchestrators met de PyMT5 SDK meekomen, hoe je er een kiest, hoe je hem uitvoert, en links naar elke strategiespecificatie.

---

!!! warning "Alleen voor educatieve en demonstratiedoeleinden"
    Elke orchestrator hier is een **demonstratievoorbeeld** dat de PyMT5 API laat zien en dient als sjabloon om je eigen strategieën te bouwen. Het zijn **geen** productieklare handelssystemen: de marktanalyse is vereenvoudigd, de risicocontroles zijn minimaal en de uitvoeringslogica is basaal (geen slippage-afhandeling, geen detectie van ongunstige omstandigheden).

    **Gebruik alleen demo-accounts.** Vóór je live gaat: begrijp elke regel, backtest, forward-test lange tijd op demo, voeg echt risicobeheer toe, en voeg monitoring/alerting toe. Trading brengt een aanzienlijk risico op verlies met zich mee; je bent zelf verantwoordelijk voor je beslissingen.

---

## De orchestrators

Alle vijf staan in [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) en worden uitgevoerd vanuit het interactieve menu (`examples/main.py`).

| # | Strategie | Wat het doet | Geschikt voor | Uitvoeren |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | Laat de stop-loss achter een winnaar meelopen; sluit automatisch vastgelopen/verliezende trades. | Winst veilig laten doorlopen | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | Voegt volume toe op niveaus — pyramiding of averaging — onder een volumelimiet. | Opschalen in een beweging | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | Grid van pending orders die niveaus opnieuw plaatst zodra ze gevuld worden. | Zijwaartse / oscillerende markten | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | Accountbrede bewaker; sluit alles wanneer een limiet wordt overschreden. | De account beschermen | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | Houdt allocaties van meerdere symbolen op de doelwegingen. | Portefeuilles met meerdere symbolen | `python main.py rebalancer` |

## Kies er een op basis van je doel

- **Een open winnaar beschermen** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **Stap voor stap een grotere positie opbouwen** → [Position Scaler](Orchestrators/PositionScaler.md)
- **Automatisch een zijwaartse range verhandelen** → [Grid Trader](Orchestrators/GridTrader.md)
- **Risicolimieten op accountniveau afdwingen** → [Risk Manager](Orchestrators/RiskManager.md)
- **Meerdere symbolen op vaste wegingen aanhouden** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## Hoe een orchestrator in de SDK past

Orchestrators bevinden zich bovenop de API met drie lagen — het zijn gewone Python-klassen die `MT5Service` en `MT5Sugar` aansturen:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  async lus, streamt positie-P&L, beslist, handelt
        ▼
MT5Sugar      helpers op hoog niveau  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    getypeerde facade       (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    low-level gRPC
```

Elke orchestrator is **async**, bewaakt posities via een streaming-methode (meestal `stream_position_profits()`), en sluit netjes af bij `Ctrl+C` via een cancellation event. Zie [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) voor het streamingmodel.

## Gemeenschappelijk uitvoeringspatroon

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) verbinden
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) configureer + voer een orchestrator uit
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) verbinding verbreken
    await account.disconnect()

asyncio.run(main())
```

De snelste manier om ze uit te proberen is het menu:

```bash
cd examples
python main.py              # interactief menu
python main.py trailing     # of voer er direct een uit: trailing / scaler / grid / risk / rebalancer
```

## Gedeeld gedrag

- **Demo-veilig:** elke demo opent zijn eigen kleine testposities en sluit **alleen die** bij het afsluiten.
- **Pips vs points:** de pip-grootte wordt per symbool afgeleid (op symbolen met 3/5 cijfers is 1 pip = 10 points).
- **Dry run:** de meeste orchestrators accepteren `dry_run=True` om voorgenomen trades te loggen zonder de account aan te raken.
- **Nette stop:** `Ctrl+C` annuleert de stream en ruimt pending orders/posities op.

---

## Gerelateerde documentatie

- [MT5Account — Hoofdoverzicht](../MT5Account/MT5Account.Master.Overview.md) — low-level gRPC-API.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — getypeerde wrapper-methoden.
- [MT5Sugar — Hoofdoverzicht](../MT5Sugar/MT5Sugar.Master.Overview.md) — helpers op hoog niveau.
- [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — abonnementen en annulering.
- [Sync vs Async](../All_Guides/SYNC_VS_ASYNC.md) — async-patronen.
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — schrijf je eigen strategie.

## Snel navigeren

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

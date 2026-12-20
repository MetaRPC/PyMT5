# Portfolio Rebalancer-orchestrator

> Houdt een portefeuille met meerdere symbolen op de doelwegingen. Het bepaalt de positiegrootte op basis van de account-equity, bewaakt het aandeel van elk symbool, en handelt om allocaties terug te trekken zodra ze voorbij een drempel afdrijven.

!!! warning "Alleen demonstratie — niet productieklaar"
    Deze orchestrator toont het strategie-idee en de API-aanroepen erachter. Een echte uitrol vereist correcte positiegrootte, slippage-controle, logging, monitoring en uitgebreide tests. Voer hem alleen uit op een **demo-account**.

→ Broncode: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## Wat het doet

Handhaaft een doelallocatie over meerdere symbolen (bijv. EURUSD 40% / GBPUSD 30% / USDJPY 30%). Het berekent het juiste volume voor elk doel op basis van de huidige equity, opent de posities, en bewaakt vervolgens het aandeel van elk symbool in de equity. Wanneer een symbool voorbij `rebalance_threshold` afdrijft, handelt het om de doelen te herstellen.

## Hoe het werkt

1. Leest de account-equity en berekent de volumes per symbool op basis van de doelpercentages.
   *(bijv. equity $9.600 → EURUSD 40% ≈ 0.64 lot, GBPUSD 30% ≈ 0.48 lot)*
2. Opent de portefeuilleposities (één per doel).
3. Streamt de P&L via `stream_position_profits()` en herberekent het huidige aandeel van elk symbool.
4. Wanneer de afwijking van een symbool `rebalance_threshold` overschrijdt, wordt een rebalance getriggerd — verminder de te zwaar gewogen symbolen, voeg toe aan de te licht gewogen symbolen.
5. Draait gedurende `duration_minutes` en sluit bij het afsluiten alle portefeuilleposities.

## Parameters

| Parameter | Type | Standaard | Betekenis |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming en koersen. |
| `sugar` | `MT5Sugar` | — | Accountinfo, posities, symboolinfo, openen/sluiten. |
| `targets` | `list[PortfolioTarget]` | — | Doelallocatie (zie hieronder). |
| `rebalance_threshold` | `float` | `5.0` | Minimale afwijking in % die een rebalance triggert. |
| `check_interval_ms` | `int` | `5000` | Hoe vaak de allocatie opnieuw wordt gecontroleerd (ms). |
| `dry_run` | `bool` | `False` | Log rebalances zonder uit te voeren. |

Velden van `PortfolioTarget`: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` of `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` start de lus.

## Voorbeeldscenario

Doel EURUSD 40% / GBPUSD 30% / USDJPY 30%. Na prijsbewegingen: EURUSD drijft af naar 50% (+10%), GBPUSD en USDJPY naar elk 25% (−5%). Rebalance → verminder EURUSD, voeg toe aan GBPUSD en USDJPY → terug naar 40/30/30.

## Uitvoeren

```bash
cd examples
python main.py rebalancer    # of: portfolio, of menu-item [15]
```

## Minimaal gebruik

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget staat in de orchestrator-module (15_portfolio_rebalancer.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    targets = [
        PortfolioTarget("EURUSD", 40.0, "BUY"),
        PortfolioTarget("GBPUSD", 30.0, "BUY"),
        PortfolioTarget("USDJPY", 30.0, "BUY"),
    ]
    orch = PortfolioRebalancerOrchestrator(
        service, sugar,
        targets=targets,
        rebalance_threshold=5.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Gebruikte API-methoden

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (posities sluiten via `OrderCloseRequest`).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## Opmerkingen

- Volumes worden berekend op basis van de equity en de doelpercentages, dus demoposities kunnen vrij groot zijn (vaak 0.5–1.0 lot per stuk); er geldt een veiligheidslimiet van 5.0 lots.
- De demo is **DEMO-compatibel**: het gebruikt een eenvoudige marge-schatting (≈ $6.000 per lot) en slaat `order_check()` / `order_calc_margin()` over.
- Alle portefeuilleposities worden automatisch gesloten wanneer de run eindigt.

## Zie ook

- [Strategieën — Hoofdoverzicht](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

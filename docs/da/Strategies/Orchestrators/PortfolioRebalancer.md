# Portfolio Rebalancer Orchestrator

> Holder en portefølje med flere symboler på dens målvægte. Den beregner positionsstørrelser ud fra kontoens egenkapital, holder øje med hvert symbols andel og handler for at trække allokeringerne tilbage, hver gang de driver forbi en tærskel.

!!! warning "Kun til demonstration — ikke produktionsklar"
    Denne orchestrator viser strategiens idé og de API-kald, der ligger bag. En reel idriftsættelse kræver korrekt positionsstørrelse, slippage-kontrol, logning, overvågning og omfattende test. Kør den kun på en **demokonto**.

→ Kilde: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## Hvad den gør

Vedligeholder en målallokering på tværs af flere symboler (f.eks. EURUSD 40% / GBPUSD 30% / USDJPY 30%). Den beregner den rigtige volumen for hvert mål ud fra den aktuelle egenkapital, åbner positionerne og overvåger derefter hvert symbols andel af egenkapitalen. Når et symbol driver forbi `rebalance_threshold`, handler den for at genoprette målene.

## Hvordan den virker

1. Læser kontoens egenkapital og beregner volumener pr. symbol ud fra målprocenterne.
   *(f.eks. egenkapital $9.600 → EURUSD 40% ≈ 0,64 lot, GBPUSD 30% ≈ 0,48 lot)*
2. Åbner porteføljepositionerne (én pr. mål).
3. Streamer P&L via `stream_position_profits()` og genberegner hvert symbols aktuelle andel.
4. Når et symbols afvigelse overstiger `rebalance_threshold`, udløses en rebalance — reducér de overvægtede symboler, tilføj til de undervægtede.
5. Kører i `duration_minutes` og lukker derefter alle porteføljepositioner ved afslutning.

## Parametre

| Parameter | Type | Standard | Betydning |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming og kurser. |
| `sugar` | `MT5Sugar` | — | Kontoinfo, positioner, symbolinfo, åbn/luk. |
| `targets` | `list[PortfolioTarget]` | — | Målallokering (se nedenfor). |
| `rebalance_threshold` | `float` | `5.0` | Minimumsafvigelse i %, der udløser en rebalance. |
| `check_interval_ms` | `int` | `5000` | Hvor ofte allokeringen gentjekkes (ms). |
| `dry_run` | `bool` | `False` | Log rebalances uden at udføre dem. |

Felter i `PortfolioTarget`: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` eller `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` kører løkken.

## Eksempel på scenarie

Mål EURUSD 40% / GBPUSD 30% / USDJPY 30%. Efter kursbevægelser: EURUSD driver til 50% (+10%), GBPUSD og USDJPY til 25% hver (−5%). Rebalance → reducér EURUSD, tilføj til GBPUSD og USDJPY → tilbage til 40/30/30.

## Kør den

```bash
cd examples
python main.py rebalancer    # eller: portfolio, eller menupunkt [15]
```

## Minimal brug

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget bor i orchestrator-modulet (15_portfolio_rebalancer.py)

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

## Anvendte API-metoder

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (lukning af positioner via `OrderCloseRequest`).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## Noter

- Volumener beregnes ud fra egenkapitalen og målprocenterne, så demopositioner kan blive ret store (ofte 0,5–1,0 lot hver); et sikkerhedsloft på 5,0 lot gælder.
- Demoen er **DEMO-kompatibel**: den bruger et simpelt margin-estimat (≈ $6.000 pr. lot) og springer `order_check()` / `order_calc_margin()` over.
- Alle porteføljepositioner lukkes automatisk, når kørslen slutter.

## Se også

- [Strategies — Master Overview](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

# Portfolio Rebalancer Orchestrator

> Håller en portfölj med flera symboler vid dess målvikter. Den dimensionerar positioner utifrån kontots equity, bevakar varje symbols andel och handlar för att dra tillbaka allokeringar så fort de driver förbi ett tröskelvärde.

!!! warning "Endast demonstration — inte produktionsfärdig"
    Denna orkestrerare visar strategiidén och API-anropen bakom den. En verklig driftsättning behöver korrekt positionsstorlek, slippage-kontroll, loggning, övervakning och omfattande testning. Kör den endast på ett **demokonto**.

→ Källa: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## Vad den gör

Upprätthåller en målallokering över flera symboler (t.ex. EURUSD 40 % / GBPUSD 30 % / USDJPY 30 %). Den beräknar rätt volym för varje mål utifrån aktuell equity, öppnar positionerna och övervakar sedan varje symbols andel av equity. När en symbol driver bortom `rebalance_threshold` handlar den för att återställa målen.

## Hur den fungerar

1. Läser kontots equity och beräknar volymer per symbol utifrån målprocenten.
   *(t.ex. equity $9,600 → EURUSD 40 % ≈ 0.64 lot, GBPUSD 30 % ≈ 0.48 lot)*
2. Öppnar portföljpositionerna (en per mål).
3. Strömmar P&L via `stream_position_profits()` och räknar om varje symbols aktuella andel.
4. När någon symbols avvikelse överstiger `rebalance_threshold` utlöses en ombalansering — minska de överviktade symbolerna, öka de underviktade.
5. Körs i `duration_minutes` och stänger sedan alla portföljpositioner vid avslut.

## Parametrar

| Parameter | Typ | Standard | Betydelse |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Strömning och noteringar. |
| `sugar` | `MT5Sugar` | — | Kontoinfo, positioner, symbolinfo, öppna/stänga. |
| `targets` | `list[PortfolioTarget]` | — | Målallokering (se nedan). |
| `rebalance_threshold` | `float` | `5.0` | Minsta avvikelse i % som utlöser en ombalansering. |
| `check_interval_ms` | `int` | `5000` | Hur ofta allokeringen kontrolleras på nytt (ms). |
| `dry_run` | `bool` | `False` | Logga ombalanseringar utan att exekvera. |

Fält i `PortfolioTarget`: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` eller `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` kör loopen.

## Exempelscenario

Mål EURUSD 40 % / GBPUSD 30 % / USDJPY 30 %. Efter prisrörelser: EURUSD driver till 50 % (+10 %), GBPUSD och USDJPY till 25 % vardera (−5 %). Ombalansering → minska EURUSD, öka GBPUSD och USDJPY → tillbaka till 40/30/30.

## Kör den

```bash
cd examples
python main.py rebalancer    # eller: portfolio, eller menyval [15]
```

## Minimal användning

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget finns i orkestrerarmodulen (15_portfolio_rebalancer.py)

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

## API-metoder som används

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (stänger positioner via `OrderCloseRequest`).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## Noteringar

- Volymer beräknas utifrån equity och målprocenten, så demopositioner kan bli ganska stora (ofta 0.5–1.0 lot vardera); ett säkerhetstak på 5.0 lots tillämpas.
- Demon är **DEMO-kompatibel**: den använder en enkel marginaluppskattning (≈ $6,000 per lot) och hoppar över `order_check()` / `order_calc_margin()`.
- Alla portföljpositioner stängs automatiskt när körningen avslutas.

## Se även

- [Strategier — huvudöversikt](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

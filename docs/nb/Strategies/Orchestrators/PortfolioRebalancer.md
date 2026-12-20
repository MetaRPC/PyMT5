# PortfolioRebalancer-orkestrator

> Holder en portefølje med flere symboler på målvektene. Den dimensjonerer posisjoner ut fra kontoens egenkapital, følger hvert symbols andel, og handler for å trekke allokeringene tilbake når de driver forbi en terskel.

!!! warning "Bare demonstrasjon — ikke klar for produksjon"
    Denne orkestratoren viser strategiideen og API-kallene bak. En ekte utrulling trenger riktig posisjonsstørrelse, slippage-kontroll, logging, overvåking og omfattende testing. Kjør den bare på en **demokonto**.

→ Kilde: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## Hva den gjør

Holder en målallokering på tvers av flere symboler (f.eks. EURUSD 40 % / GBPUSD 30 % / USDJPY 30 %). Den beregner riktig volum for hvert mål ut fra gjeldende egenkapital, åpner posisjonene, og følger deretter hvert symbols andel av egenkapitalen. Når et symbol driver forbi `rebalance_threshold`, handler den for å gjenopprette målene.

## Slik virker det

1. Leser kontoens egenkapital og beregner volum per symbol ut fra målprosentene.
   *(f.eks. egenkapital $9 600 → EURUSD 40 % ≈ 0,64 lot, GBPUSD 30 % ≈ 0,48 lot)*
2. Åpner porteføljeposisjonene (én per mål).
3. Strømmer P/L via `stream_position_profits()` og beregner hvert symbols gjeldende andel på nytt.
4. Når avviket for et symbol overstiger `rebalance_threshold`, utløses en rebalansering — reduser symbolene som er overvektet, legg til på dem som er undervektet.
5. Kjører i `duration_minutes`, og lukker deretter alle porteføljeposisjoner ved avslutning.

## Parametere

| Parameter | Type | Standard | Betydning |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Strømming og kurser. |
| `sugar` | `MT5Sugar` | — | Kontoinfo, posisjoner, symbolinfo, åpne/lukke. |
| `targets` | `list[PortfolioTarget]` | — | Målallokering (se under). |
| `rebalance_threshold` | `float` | `5.0` | Minste avvik i % som utløser en rebalansering. |
| `check_interval_ms` | `int` | `5000` | Hvor ofte allokeringen sjekkes på nytt (ms). |
| `dry_run` | `bool` | `False` | Logg rebalanseringer uten å utføre dem. |

Felt i `PortfolioTarget`: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` eller `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` kjører løkken.

## Eksempelscenario

Mål EURUSD 40 % / GBPUSD 30 % / USDJPY 30 %. Etter prisbevegelser: EURUSD driver til 50 % (+10 %), GBPUSD og USDJPY til 25 % hver (−5 %). Rebalanser → reduser EURUSD, legg til på GBPUSD og USDJPY → tilbake til 40/30/30.

## Kjør den

```bash
cd examples
python main.py rebalancer    # eller: portfolio, eller menypunkt [15]
```

## Minimal bruk

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget ligger i orkestratormodulen (15_portfolio_rebalancer.py)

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

## API-metoder som brukes

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (lukker posisjoner via `OrderCloseRequest`).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## Merknader

- Volumene beregnes ut fra egenkapital og målprosentene, så demoposisjonene kan bli ganske store (ofte 0,5–1,0 lot hver); et sikkerhetstak på 5,0 lot gjelder.
- Demoen er **DEMO-kompatibel**: den bruker et enkelt marginestimat (≈ $6 000 per lot) og hopper over `order_check()` / `order_calc_margin()`.
- Alle porteføljeposisjoner lukkes automatisk når kjøringen er ferdig.

## Se også

- [Strategier — Oversikt](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

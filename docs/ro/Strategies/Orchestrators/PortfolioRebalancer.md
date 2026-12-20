Orchestratorul Portfolio Rebalancer

> Urmărește ponderile țintă ale unui portofoliu cu mai multe simboluri. Estimează volumele pe baza capitalului propriu și încearcă să ajusteze pozițiile dacă abaterile depășesc pragul stabilit.

!!! warning "Exemplu demonstrativ pentru conturi demo"
    Exemplul ilustrează strategia și apelurile API folosite. Rularea în producție ar necesita dimensionarea pozițiilor, controlul abaterii de preț, jurnalizare, monitorizare și teste ample. Rulează exemplul **doar pe un cont demo**.

→ Cod sursă: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## Ce face

Orchestratorul urmărește o alocare țintă între mai multe simboluri, de exemplu 40% EURUSD, 30% GBPUSD și 30% USDJPY. Compară ponderea estimată a fiecărui simbol cu ținta și trimite cereri de ajustare când abaterea depășește `rebalance_threshold`.

## Cum funcționează

1. Demonstrația citește capitalul propriu al contului și estimează volumul pentru fiecare simbol.
   De exemplu, la un capital propriu de 9.600 USD, estimarea inițială este de aproximativ 0,64 loturi pentru EURUSD (40%) și 0,48 loturi pentru GBPUSD (30%).
2. Scriptul demonstrativ deschide pozițiile inițiale ale portofoliului.
3. Orchestratorul urmărește actualizările prin `stream_position_profits()` și recalculează ponderile.
4. Dacă abaterea depășește `rebalance_threshold`, încearcă să reducă expunerea peste țintă sau să o mărească pe cea sub țintă.
5. Orchestratorul rulează timp de `duration_minutes`. La ieșire, scriptul demonstrativ încearcă să închidă pozițiile pentru simbolurile țintă.

## Parametri

| Parametru | Tip | Valoare implicită | Descriere |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Fluxuri de date și cotații. |
| `sugar` | `MT5Sugar` | — | Citirea datelor contului, pozițiilor și simbolurilor, precum și deschiderea sau închiderea pozițiilor. |
| `targets` | `list[PortfolioTarget]` | — | Alocările țintă. |
| `rebalance_threshold` | `float` | `5.0` | Abaterea în puncte procentuale peste care se poate declanșa reechilibrarea. |
| `check_interval_ms` | `int` | `5000` | Intervalul de verificare a alocării, în milisecunde. |
| `dry_run` | `bool` | `False` | Jurnalizează ajustările fără a le executa în orchestrator. |

Câmpurile `PortfolioTarget` sunt `symbol: str`, `target_percent: float` (0–100) și `direction: str` (`"BUY"` sau `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` pornește bucla.

## Exemplu de reechilibrare

Țintele sunt 40% EURUSD, 30% GBPUSD și 30% USDJPY. Dacă ponderile ajung la 52%, 24% și 24%, abaterile sunt de +12, −6 și −6 puncte procentuale. Cu pragul de 5, exemplul încearcă să reducă expunerea pe EURUSD și să crească expunerea pe GBPUSD și USDJPY.

## Rulare

```bash
cd examples
python main.py rebalancer    # Alternativ: portfolio sau opțiunea [15] din meniu
```

## Schemă de integrare

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# Preia PortfolioRebalancerOrchestrator și PortfolioTarget din 15_portfolio_rebalancer.py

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

## Metode API folosite

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()` și `close_order()` pentru închiderea pozițiilor prin `OrderCloseRequest`.
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## Note

- Volumul depinde de capitalul propriu și de ponderea țintă. Scriptul limitează volumul inițial estimat la 5,0 loturi.
- Demonstrația folosește o estimare simplificată a marjei, de circa 6.000 USD per lot, fără apeluri la `order_check()` sau `order_calc_margin()`.
- Scriptul demonstrativ încearcă să închidă pozițiile aferente simbolurilor țintă la terminarea rulării.

## Vezi și

- [Prezentare generală a strategiilor](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

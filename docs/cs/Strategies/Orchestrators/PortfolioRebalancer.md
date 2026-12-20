# Portfolio Rebalancer Orchestrator

> Udržuje portfolio s více symboly na jeho cílových vahách. Dimenzuje pozice podle vlastního kapitálu účtu, sleduje podíl každého symbolu a obchoduje tak, aby stáhl alokace zpět pokaždé, když se odchýlí za práh.

!!! warning "Pouze pro demonstraci — není připraveno pro produkci"
    Tento orchestrator ukazuje myšlenku strategie a API volání, která za ní stojí. Reálné nasazení vyžaduje řádné dimenzování pozic, kontrolu slippage, logování, monitoring a rozsáhlé testování. Spouštějte jej pouze na **demo účtu**.

→ Zdroj: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## Co dělá

Udržuje cílovou alokaci napříč několika symboly (např. EURUSD 40 % / GBPUSD 30 % / USDJPY 30 %). Vypočítá správný objem pro každý cíl z aktuálního vlastního kapitálu, otevře pozice a poté sleduje podíl každého symbolu na vlastním kapitálu. Když se symbol odchýlí za `rebalance_threshold`, obchoduje tak, aby obnovil cíle.

## Jak to funguje

1. Načte vlastní kapitál účtu a vypočítá objemy jednotlivých symbolů z cílových procent.
   *(např. vlastní kapitál $9,600 → EURUSD 40 % ≈ 0.64 lot, GBPUSD 30 % ≈ 0.48 lot)*
2. Otevře pozice portfolia (jednu na každý cíl).
3. Streamuje P/L přes `stream_position_profits()` a přepočítává aktuální podíl každého symbolu.
4. Když odchylka jakéhokoli symbolu překročí `rebalance_threshold`, spustí rebalance — sníží nadvážené symboly, přidá k podváženým.
5. Běží po dobu `duration_minutes` a poté při ukončení uzavře všechny pozice portfolia.

## Parametry

| Parametr | Typ | Výchozí | Význam |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streamování a kotace. |
| `sugar` | `MT5Sugar` | — | Informace o účtu, pozice, informace o symbolu, otevírání/uzavírání. |
| `targets` | `list[PortfolioTarget]` | — | Cílová alokace (viz níže). |
| `rebalance_threshold` | `float` | `5.0` | Minimální odchylka % spouštějící rebalance. |
| `check_interval_ms` | `int` | `5000` | Jak často znovu kontrolovat alokaci (ms). |
| `dry_run` | `bool` | `False` | Logovat rebalance bez provedení. |

Pole `PortfolioTarget`: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` nebo `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` spouští smyčku.

## Příklad scénáře

Cíl EURUSD 40 % / GBPUSD 30 % / USDJPY 30 %. Po pohybech ceny: EURUSD se odchýlí na 50 % (+10 %), GBPUSD a USDJPY na 25 % každý (−5 %). Rebalance → snížit EURUSD, přidat k GBPUSD a USDJPY → zpět na 40/30/30.

## Spuštění

```bash
cd examples
python main.py rebalancer    # nebo: portfolio, nebo položka menu [15]
```

## Minimální použití

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget se nachází v modulu orchestratoru (15_portfolio_rebalancer.py)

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

## Použité API metody

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (uzavírání pozic přes `OrderCloseRequest`).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## Poznámky

- Objemy se počítají z vlastního kapitálu a cílových procent, takže demo pozice mohou být poměrně velké (často 0.5–1.0 lot každá); platí bezpečnostní strop 5.0 lotů.
- Demo je **kompatibilní s DEMO**: používá jednoduchý odhad marže (≈ $6,000 na lot) a vynechává `order_check()` / `order_calc_margin()`.
- Všechny pozice portfolia se po skončení běhu automaticky uzavřou.

## Viz také

- [Strategies — Master Overview](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

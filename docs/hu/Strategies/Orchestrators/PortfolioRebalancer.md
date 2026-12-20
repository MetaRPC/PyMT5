# Portfolio Rebalancer Orchestrator

> Többszimbólumos portfóliót tart cél súlyokon. A pozíciókat a számla equity-jéből méretezi, figyeli minden szimbólum részesedését, és trade-el, ha az allokáció küszöbön túl sodródik.

!!! warning "Csak demonstráció — nem production kész"
    Ez az orchestrátor a stratégia ötletét és a mögöttes API-hívásokat mutatja. Valódi deploymenthez kell megfelelő pozícióméretezés, slippage-kontroll, naplózás, monitoring és alapos tesztelés. **Csak demo számlán** futtasd.

→ Forrás: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## Mit csinál

Célallokációt tart több szimbólumon (pl. EURUSD 40% / GBPUSD 30% / USDJPY 30%). A jelenlegi equity-ből számolja ki a megfelelő volument célonként, megnyitja a pozíciókat, majd figyeli minden szimbólum equity-részét. Ha egy szimbólum a `rebalance_threshold` fölé sodródik, trade-el a célok helyreállításához.

## Hogyan működik

1. Beolvassa a számla equity-jét, és cél százalékokból szimbólumonkénti volument számol.
   *(pl. equity $9,600 → EURUSD 40% ≈ 0.64 lot, GBPUSD 30% ≈ 0.48 lot)*
2. Megnyitja a portfólió pozíciókat (egy célonként).
3. P&L-t streamel `stream_position_profits()`-szel, és újraszámolja minden szimbólum jelenlegi részesedését.
4. Ha bármely szimbólum eltérése meghaladja a `rebalance_threshold`-ot, rebalance indul — csökkentse a túlsúlyosakat, növelje az alulsúlyosakat.
5. `duration_minutes` ideig fut, majd kilépéskor minden portfólió pozíciót zár.

## Paraméterek

| Paraméter | Típus | Alapérték | Jelentés |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming és quote-ok. |
| `sugar` | `MT5Sugar` | — | Számlainfó, pozíciók, szimbóluminfó, nyitás/zárás. |
| `targets` | `list[PortfolioTarget]` | — | Célallokáció (lásd lent). |
| `rebalance_threshold` | `float` | `5.0` | Minimális eltérés %, ami rebalance-t indít. |
| `check_interval_ms` | `int` | `5000` | Milyen gyakran ellenőrizze az allokációt (ms). |
| `dry_run` | `bool` | `False` | Rebalance naplózása végrehajtás nélkül. |

`PortfolioTarget` mezők: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` vagy `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` futtatja a loopot.

## Példa forgatókönyv

Cél EURUSD 40% / GBPUSD 30% / USDJPY 30%. Ármozgás után: EURUSD 50%-ra sodródik (+10%), GBPUSD és USDJPY 25%-ra (−5%). Rebalance → EURUSD csökkentése, GBPUSD és USDJPY növelése → vissza 40/30/30-ra.

## Futtatás

```bash
cd examples
python main.py rebalancer    # vagy: portfolio, vagy menüpont [15]
```

## Minimális használat

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget az orchestrátor modulban van (15_portfolio_rebalancer.py)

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

## Használt API-metódusok

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (pozíciózárás `OrderCloseRequest`-tel).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## Megjegyzések

- A volumenek equity-ből és cél százalékokból számolódnak, ezért a demo pozíciók elég nagyok lehetnek (gyakran 0.5–1.0 lot egyenként); 5.0 lot biztonsági plafon érvényes.
- A demo **DEMO-kompatibilis**: egyszerű margin becslést használ (≈ $6,000 / lot), és kihagyja az `order_check()` / `order_calc_margin()`-t.
- A futás végén minden portfólió pozíció automatikusan záródik.

## Lásd még

- [Strategies — áttekintés](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

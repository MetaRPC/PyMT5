# Orchestrator ng Portfolio Rebalancer

> Pinapanatili ang multi-symbol na portfolio sa target weights nito. Kinakalkula ang laki ng posisyon mula sa account equity, binabantayan ang bahagi ng bawat symbol, at nagta-trade para ibalik ang allocation kapag lumampas na sa threshold ang paglihis.

!!! warning "Demonstrasyon lamang — hindi pa handa sa production"
    Ipinapakita ng orchestrator na ito ang ideya ng estratehiya at ang mga API call sa likod nito. Kailangan ng tunay na deployment ang tamang position sizing, slippage control, logging, monitoring, at malawak na testing. Patakbuhin lang sa **demo account**.

→ Source: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## Ano ang ginagawa nito

Pinapanatili ang target allocation sa ilang symbol (hal. EURUSD 40% / GBPUSD 30% / USDJPY 30%). Kinakalkula ang tamang volume para sa bawat target mula sa kasalukuyang equity, binubuksan ang mga posisyon, saka minomonitor ang bahagi ng equity ng bawat symbol. Kapag lumampas ang paglihis ng isang symbol sa `rebalance_threshold`, nagta-trade ito para ibalik ang mga target.

## Paano ito gumagana

1. Binabasa ang account equity at kinakalkula ang volume bawat symbol mula sa target percentage.
   *(hal. equity $9,600 → EURUSD 40% ≈ 0.64 lot, GBPUSD 30% ≈ 0.48 lot)*
2. Binubuksan ang mga posisyon ng portfolio (isa bawat target).
3. Nagi-stream ng P&L sa pamamagitan ng `stream_position_profits()` at muling kinakalkula ang kasalukuyang bahagi ng bawat symbol.
4. Kapag lumampas ang paglihis ng anumang symbol sa `rebalance_threshold`, nagti-trigger ng rebalance — bawasan ang overweight na symbol, dagdagan ang underweight.
5. Tumatakbo sa loob ng `duration_minutes`, saka isinasara ang lahat ng posisyon ng portfolio paglabas.

## Mga parameter

| Parameter | Type | Default | Kahulugan |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming at quotes. |
| `sugar` | `MT5Sugar` | — | Account info, posisyon, symbol info, open/close. |
| `targets` | `list[PortfolioTarget]` | — | Target allocation (tingnan sa ibaba). |
| `rebalance_threshold` | `float` | `5.0` | Minimum na paglihis % na nagti-trigger ng rebalance. |
| `check_interval_ms` | `int` | `5000` | Gaano kadalas suriin ulit ang allocation (ms). |
| `dry_run` | `bool` | `False` | I-log ang rebalance nang hindi nae-execute. |

Mga field ng `PortfolioTarget`: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` o `"SELL"`).

Pinapatakbo ng `await start(duration_minutes=3.0, cancellation_event=None)` ang loop.

## Halimbawang senaryo

Target EURUSD 40% / GBPUSD 30% / USDJPY 30%. Pagkatapos gumalaw ang presyo: EURUSD umakyat sa 50% (+10%), GBPUSD at USDJPY sa 25% bawat isa (−5%). Rebalance → bawasan ang EURUSD, dagdagan ang GBPUSD at USDJPY → balik sa 40/30/30.

## Patakbuhin

```bash
cd examples
python main.py rebalancer    # o: portfolio, o menu item [15]
```

## Pinakamababang paggamit

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# Nasa orchestrator module ang PortfolioTarget (15_portfolio_rebalancer.py)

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

## Mga API method na ginagamit

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (pagsasara ng posisyon via `OrderCloseRequest`).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## Mga tala

- Kinakalkula ang volume mula sa equity at target percentage, kaya medyo malaki ang demo position (madalas 0.5–1.0 lot bawat isa); may safety cap na 5.0 lots.
- **DEMO-compatible** ang demo: simple lang ang margin estimate (≈ $6,000 bawat lot) at nilalaktawan ang `order_check()` / `order_calc_margin()`.
- Awtomatikong isinasara ang lahat ng posisyon ng portfolio kapag natapos ang run.

## Tingnan din

- [Mga Estratehiya — Pangkalahatang-ideya](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
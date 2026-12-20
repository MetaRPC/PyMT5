# Mga Estratehiya — Pangkalahatang-ideya

> Isang pahina para mabilis kang makorenta: aling mga orchestrator ang kasama sa PyMT5 SDK, paano pumili, paano patakbuhin, at mga link sa bawat spec ng estratehiya.

---

!!! warning "Para sa edukasyon at demonstrasyon lamang"
    Bawat orchestrator dito ay **halimbawang demonstrasyon** na nagpapakita ng PyMT5 API at nagsisilbing template para gumawa ng sarili mong mga estratehiya. **Hindi** sila trading system na handa na sa production: pinapasimple ang pagsusuri sa merkado, minimal ang kontrol sa risk, at basic ang execution logic (walang slippage handling, walang deteksyon ng masamang kondisyon).

    **Demo account lang.** Bago ang kahit anong live: unawain ang bawat linya, mag-backtest, mag-forward-test sa demo nang matagal, magdagdag ng tunay na risk management, at magdagdag ng monitoring/alerting. Malaki ang panganib na malugi sa trading; ikaw ang responsable sa sarili mong desisyon.

---

## Mga orchestrator

Lahat ng lima ay nasa [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) at tumatakbo mula sa interactive menu (`examples/main.py`).

| # | Estratehiya | Ano ang ginagawa nito | Pinakamainam para sa | Patakbuhin |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | Sinusundan ang stop-loss sa likod ng panalo; auto-close sa mga trade na natigil o nalulugi. | Hayaang tumakbo ang kita nang ligtas | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | Nagdadagdag ng volume sa mga level — pyramiding o averaging — sa ilalim ng volume cap. | Pag-scale sa isang galaw | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | Grid ng pending order na muling nagtatanim ng level kapag na-fill. | Ranging / umaalog-alog na merkado | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | Tagabantay ng buong account; isinasara ang lahat kapag may limit na nalabag. | Proteksyon ng account | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | Pinapanatili ang multi-symbol allocation sa target weights. | Multi-symbol na portfolio | `python main.py rebalancer` |

## Pumili ayon sa layunin

- **Protektahan ang bukas na panalo** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **Unti-unting palakihin ang posisyon** → [Position Scaler](Orchestrators/PositionScaler.md)
- **Awtomatikong i-trade ang sideways range** → [Grid Trader](Orchestrators/GridTrader.md)
- **Ipatupad ang risk limit sa antas ng account** → [Risk Manager](Orchestrators/RiskManager.md)
- **Mag-hold ng ilang symbol sa nakapirming weights** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## Paano nakakabit ang orchestrator sa SDK

Nakaupo ang mga orchestrator sa ibabaw ng three-layer API — plain Python class lang sila na nagpapatakbo sa `MT5Service` at `MT5Sugar`:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  async loop, stream ng P&L ng posisyon, magdesisyon, mag-trade
        ▼
MT5Sugar      high-level helpers  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    typed facade        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    low-level gRPC
```

Bawat orchestrator ay **async**, minomonitor ang mga posisyon sa pamamagitan ng streaming method (kadalasan `stream_position_profits()`), at graceful ang shutdown sa `Ctrl+C` gamit ang cancellation event. Tingnan ang [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) para sa streaming model.

## Karaniwang pattern sa pagpapatakbo

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) kumonekta
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) i-configure + patakbuhin ang orchestrator
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) idiskonekta
    await account.disconnect()

asyncio.run(main())
```

Pinakamabilis na subukan ang alinman sa mga ito ay ang menu:

```bash
cd examples
python main.py              # interactive menu
python main.py trailing     # o direkta: trailing / scaler / grid / risk / rebalancer
```

## Pinagbabahaging asal

- **Ligtas sa demo:** bawat demo ay nagbubukas ng sariling maliit na test position at isinasara **lang iyon** paglabas.
- **Pips vs points:** kinukuha ang laki ng pip bawat symbol (sa 3/5-digit symbol, 1 pip = 10 points).
- **Dry run:** karamihan sa mga orchestrator ay tumatanggap ng `dry_run=True` para i-log ang planong trade nang hindi hinahawakan ang account.
- **Graceful stop:** kinakansela ng `Ctrl+C` ang stream at nililinis ang pending order/posisyon.

---

## Kaugnay na dokumentasyon

- [MT5Account — Pangkalahatang-ideya](../MT5Account/MT5Account.Master.Overview.md) — low-level gRPC API.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — typed wrapper methods.
- [MT5Sugar — Pangkalahatang-ideya](../MT5Sugar/MT5Sugar.Master.Overview.md) — high-level helpers.
- [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — subscription at cancellation.
- [Sync vs Async](../All_Guides/SYNC_VS_ASYNC.md) — mga pattern na async.
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — magsulat ng sariling estratehiya.

## Mabilis na talon

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)
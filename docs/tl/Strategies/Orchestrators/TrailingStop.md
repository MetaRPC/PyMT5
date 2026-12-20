# Orchestrator ng Trailing Stop

> Awtomatikong pamamahala ng trailing stop-loss na may matalinong auto-close. Nagbubukas ng test position, binabantayan sila nang real time, at inilalapit ang stop-loss sa presyo para i-lock ang kita — habang pinuputol ang mga posisyong natigil o nalulugi.

!!! warning "Demonstrasyon lamang — hindi pa handa sa production"
    Ipinapakita ng orchestrator na ito ang ideya ng estratehiya at ang mga API call sa likod nito. Kailangan ng tunay na deployment ang tamang position sizing, slippage control, logging, monitoring, at malawak na testing. Patakbuhin lang sa **demo account**.

→ Source: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## Ano ang ginagawa nito

Pinapanatili ang protektibong stop-loss na sumusunod sa likod ng kumikitang posisyon para kapag bumalik ang presyo, mapanatili mo ang karamihan sa tubo imbes na ibalik ang lahat. May dalawang safety exit din ito: matigas na cap sa lugi, at timeout na “hindi umubra sa oras.”

Pinamamahalaan **lang** nito ang mga posisyong binuksan nito (naka-track sa ticket), kaya hindi nito hinahawakan ang natitirang bahagi ng account mo.

## Paano ito gumagana

1. Awtomatikong nagbubukas ng 2 test position (BUY + SELL, `0.01` lot bawat isa).
2. Live na nag-stream ng P&L para sa kanila via `stream_position_profits()` bawat segundo.
3. **Mga pagsusuri sa auto-close** (bawat update):
   - lumampas ang lugi sa `max_loss_pips` → isara agad;
   - hindi naabot ang `activation_profit_pips` sa loob ng `max_wait_minutes` → isara.
4. **Aktibasyon ng trailing** (kita ≥ `activation_profit_pips`):
   - nagsisimulang sumunod ang stop sa presyo na `trail_distance_pips` sa likod nito;
   - pabor na direksyon lang ang paggalaw ng stop (hindi ito lumuluwag).
5. Nagpi-print ng detalyadong status na may countdown timer tuwing 30 segundo.
6. Tumatakbo sa loob ng `duration_minutes`, saka nagpi-print ng buod kasama ang kabuuang P&L.

## Mga parameter

| Parameter | Type | Default | Kahulugan |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Typed facade para sa streaming, quotes at `modify_order`. |
| `sugar` | `MT5Sugar` | — | High-level helpers (`buy_market`, `close_position`, `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | Distansyang pinapanatili sa pagitan ng presyo at stop kapag aktibo na ang trailing. |
| `activation_profit_pips` | `float` | `30.0` | Minimum na tubo bago mag-on ang trailing. |
| `update_interval_ms` | `int` | `1000` | Gaano kadalas mag-report ang position stream (ms). |
| `symbols` | `list \| None` | `None` | Limitahan sa mga symbol na ito (`None` = lahat). |
| `dry_run` | `bool` | `False` | I-log ang planong aksyon nang hindi binabago ang order. |
| `max_wait_minutes` | `float` | `2.0` | Auto-close kung hindi kailanman na-activate ang trailing sa loob ng oras na ito. |
| `max_loss_pips` | `float` | `50.0` | Auto-close kapag lumampas ang lugi dito. |
| `managed_tickets` | `list \| None` | `None` | Pamahalaan lang ang mga ticket na ito (`None` = bawat posisyon). |

Pinapatakbo ng `await start(duration_minutes=3.0, cancellation_event=None)` ang loop.

## Halimbawang senaryo

BUY EURUSD sa 1.2000 — trail 20 pips, activation 30 pips, max loss 50 pips, max wait 2 min.

- **Kumikita:** presyo → 1.2040 (+40p) nag-a-activate ng trailing, SL naka-set sa 1.2020. Presyo → 1.2060 (+60p), SL → 1.2040. Presyo bumalik sa 1.2038 → na-trigger ang SL sa 1.2040 = **+40 pips na na-lock**.
- **Walang activation:** presyo umaalog ±10p sa loob ng 2 minuto (hindi umabot ng +30p) → auto-close malapit sa break-even.
- **Malaking lugi:** presyo bumaba sa 1.1950 (−50p) → auto-close sa loss cap.

## Patakbuhin

```bash
cd examples
python main.py trailing      # o: trailingstop, o menu item [11]
```

## Pinakamababang paggamit

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = TrailingStopOrchestrator(
        service, sugar,
        trail_distance_pips=20.0,
        activation_profit_pips=30.0,
        max_loss_pips=50.0,
        max_wait_minutes=2.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Mga API method na ginagamit

- **MT5Service:** `stream_position_profits()` (pangunahin), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## Mga tala

- **Pabor na direksyon lang** ang paglipat ng stop — nila-lock ang tubo, hindi pinalalaki ang risk.
- Kinukuha ang laki ng pip bawat symbol: sa 3/5-digit symbol, 1 pip = 10 points.
- Pinananatili ng streaming (1 s) ang mababang latency; nagti-trigger ang `Ctrl+C` ng graceful shutdown via cancellation event.
- Nilo-log ng `dry_run=True` ang bawat planong modify/close nang hindi hinahawakan ang account — gamitin para ligtas na mapanood ang logic.

## Tingnan din

- [Mga Estratehiya — Pangkalahatang-ideya](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
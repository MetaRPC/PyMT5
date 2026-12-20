# Orchestrator ng Position Scaler

> Nagdadagdag ng volume sa umiiral na posisyon sa mga nakatakdang price level — **pyramiding** sa panalo o **averaging** sa talo — habang sinusunod ang matigas na cap sa kabuuang volume.

!!! warning "Demonstrasyon lamang — hindi pa handa sa production"
    Ipinapakita ng orchestrator na ito ang ideya ng estratehiya at ang mga API call sa likod nito. Kailangan ng tunay na deployment ang tamang position sizing, slippage control, logging, monitoring, at malawak na testing. Patakbuhin lang sa **demo account**.

→ Source: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## Ano ang ginagawa nito

Pinapalaki ang isang base position nang paunti-unti. Tuwing umabot ang presyo sa susunod na naka-configure na level, nagdadagdag ito ng slice ng volume at itinatala na na-trigger na ang level (para hindi magdoble sa parehong level). Laging limitado ang kabuuang exposure sa `max_total_volume`.

## Paano ito gumagana

1. Pumipili ng base position (nagbubukas ng test position kung walang ipinasa) at nagi-stream ng P&L nito via `stream_position_profits()`.
2. Sa bawat update, sinusukat ang tubo/lugi sa pips laban sa naka-configure na `scale_levels_pips`.
3. Kapag naabot ang isang level, nagdadagdag ng `scale_volume_percent` ng base volume — basta mananatili ang bagong total sa ilalim ng `max_total_volume` at pinapayagan ng margin.
4. **Isang beses** lang magti-trigger ang bawat level. May live progress bar at periodic status na nagpapakita ng kabuuang volume at bilang ng scale.

### Dalawang mode

- **Pyramiding** (sumusunod sa trend): nagdadagdag sa **kumikitang** posisyon sa `+30/+60/+90` pips. Mas mababang risk, kailangan ng tunay na trend.
- **Averaging** (mean-reversion): nagdadagdag sa **naluluging** posisyon sa `−30/−60/−90` pips. Mas mataas ang risk — gumamit ng mahigpit na limit.

## Mga parameter

| Parameter | Type | Default | Kahulugan |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming, quotes, account summary. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, margin at symbol helpers, `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` o `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | Mga level ng pip kung saan dadagdagan ang volume. |
| `scale_volume_percent` | `float` | `50.0` | Porsyento ng base volume na idinadagdag bawat level. |
| `max_total_volume` | `float` | `0.50` | Matigas na cap sa pinagsamang volume (lots). |
| `update_interval_ms` | `int` | `1000` | Interval ng position stream (ms). |
| `dry_run` | `bool` | `False` | I-simulate ang pagdadagdag nang walang execution. |

Pinapatakbo ng `await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` ang loop. Kapag walang `base_ticket`, nagbubukas ang demo ng sariling test position.

## Halimbawang senaryo (pyramiding)

BUY EURUSD sa 1.2000, base volume `0.10`, level `+30/+60/+90`, dagdag 50% (`0.05`) bawat level, cap `0.30`:

- presyo → 1.2030 (+30p) → dagdag 0.05 → total 0.15
- presyo → 1.2060 (+60p) → dagdag 0.05 → total 0.20
- presyo → 1.2090 (+90p) → dagdag 0.05 → total 0.25

## Patakbuhin

```bash
cd examples
python main.py scaler        # o: positionscaler, o menu item [12]
```

## Pinakamababang paggamit

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# Nasa orchestrator module ang ScaleType (12_position_scaler.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = PositionScalerOrchestrator(
        service, sugar,
        scale_type=ScaleType.PYRAMIDING,
        scale_levels_pips=[30.0, 60.0, 90.0],
        scale_volume_percent=50.0,
        max_total_volume=0.30,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Mga API method na ginagamit

- **MT5Service:** `stream_position_profits()` (pangunahin), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## Mga tala

- Laging sinusunod ang `max_total_volume`, at sinusuri ang free margin bago magdagdag.
- Nagdadagdag ang **Averaging** sa mga talo — ito ang mas mataas na risk na mode; panatilihing mahigpit ang `max_total_volume`.
- Nagbubukas ang demo ng 2 maliit na test position, ginagamit ang una bilang base at ang pangalawa bilang backup, at isinasara **lang** ang sariling test position paglabas.

## Tingnan din

- [Mga Estratehiya — Pangkalahatang-ideya](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
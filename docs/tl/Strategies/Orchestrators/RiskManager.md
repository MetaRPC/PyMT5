# Orchestrator ng Risk Manager

> Real-time na tagabantay ng account: binabantayan ang kalusugan ng account at **isinasara ang lahat** sa sandaling malabag ang anumang risk limit — drawdown, araw-araw na lugi, margin level, o bilang ng posisyon.

!!! warning "Demonstrasyon lamang — hindi pa handa sa production"
    Ipinapakita ng orchestrator na ito ang ideya ng estratehiya at ang mga API call sa likod nito. Kailangan ng tunay na deployment ang komprehensibong risk management, error handling, logging, monitoring, at malawak na testing. Patakbuhin lang sa **demo account**.

→ Source: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## Ano ang ginagawa nito

Kinukuha ang panimulang balance, saka real time na minomonitor ang **lahat** ng bukas na posisyon. Kapag may threshold na nailampasan, isinasara nito ang bawat posisyon nang sabay-sabay para protektahan ang account mula sa tumataas na drawdown, margin call, at overleveraging. Hindi tulad ng ibang orchestrator, account-wide ang tingin nito imbes na isang estratehiya lang ang pinamamahalaan.

## Paano ito gumagana

1. Nagbubukas ng 2 test position (BUY + SELL, `0.01` lot) para sa demo.
2. Itinatala ang unang account balance.
3. Nagi-stream ng P&L para sa lahat ng posisyon sa pamamagitan ng `stream_position_profits()`.
4. Tuwing ~10 segundo ay ipinapakita: kasalukuyang drawdown, P&L % ng araw, margin level, bilang ng bukas na posisyon, kabuuang P&L.
5. **Awtomatikong proteksyon** — isinasara ang lahat ng posisyon kapag may limit na nalabag:
   - drawdown > `max_drawdown_percent`;
   - araw-araw na lugi > `max_daily_loss_percent`;
   - margin level < `min_margin_level`;
   - bukas na posisyon > `max_positions`.
6. Nilo-log ang bawat paglabag at pagsasara, saka inilalabas ang final risk report. Nililinis ang test position paglabas.

## Mga parameter

Tumatanggap ang constructor ng `service` at optional na `RiskLimits`:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

Mga field ng `RiskLimits`:

| Field | Type | Default | Kahulugan |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | Isara lahat kung ganito kalayo ang pagbaba ng equity mula sa panimulang balance. |
| `max_daily_loss_percent` | `float` | `5.0` | Isara lahat kung lumampas ang lugi ngayong araw dito. |
| `min_margin_level` | `float` | `150.0` | Isara lahat kung bumaba ang margin level sa ibaba nito (%). |
| `max_positions` | `int` | `10` | Isara lahat kung lumampas ang bukas na posisyon dito. |
| `max_risk_per_trade_percent` | `float` | `2.0` | Nakareserba para sa per-trade sizing sa hinaharap. |

Pinapatakbo ng `await start(duration_minutes=3.0)` ang monitor. (Tinatawag ng menu entry ang wrapper na `run_risk_manager_example()` ng module.)

## Halimbawang senaryo

- **Drawdown:** simula $10,000, cap 10%. Equity → $8,900 (−11%) → isara ang lahat ng 3 posisyon.
- **Araw-araw na lugi:** cap 5% ($500). Ngayon −$550 (−5.5%) → isara lahat.
- **Pag-iwas sa margin call:** margin level 140% < 150% → isara para makapagpalaya ng margin.
- **Limit sa posisyon:** 12 bukas > 10 → isara lahat.

## Patakbuhin

```bash
cd examples
python main.py risk          # o: riskmanager, o menu item [14]
```

## Pinakamababang paggamit

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# Nasa orchestrator module ang RiskLimits (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # mas maluwag
        max_daily_loss_percent=3.0,  # mas mahigpit na araw-araw na cap
        min_margin_level=200.0,      # mas mataas na margin buffer
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Mga API method na ginagamit

- **MT5Service:** `stream_position_profits()` (pangunahin), `get_opened_orders()`, `get_account_summary()`, `close_order()` (bulk close kapag may breach, via `OrderCloseRequest`).
- **MT5Sugar:** `buy_market()` / `sell_market()` — ginagamit lang ng demo helper na nagbubukas ng test position (ang orchestrator mismo ay `service` lang ang kailangan).

## Mga tala

- Proteksyon ito sa buong account — kumikilos sa **bawat** bukas na posisyon, hindi lang sa mga binuksan nito (maliban sa demo cleanup ng sarili nitong test trade).
- Sinusuri ang mga threshold sa bawat update ng stream, kaya halos agad ang pagsasara kapag may breach.
- Paresan sa anumang orchestrator sa sarili mong runner para may safety net.

## Tingnan din

- [Mga Estratehiya — Pangkalahatang-ideya](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
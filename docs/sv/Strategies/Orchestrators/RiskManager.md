# Risk Manager Orchestrator

> En realtidsväktare för kontot: den bevakar kontots hälsa och **stänger allt** i samma ögonblick som någon riskgräns överskrids — drawdown, daglig förlust, marginalnivå eller antal positioner.

!!! warning "Endast demonstration — inte produktionsfärdig"
    Denna orkestrerare visar strategiidén och API-anropen bakom den. En verklig driftsättning behöver heltäckande riskhantering, felhantering, loggning, övervakning och omfattande testning. Kör den endast på ett **demokonto**.

→ Källa: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## Vad den gör

Fångar startsaldot och övervakar sedan **alla** öppna positioner i realtid. Om något konfigurerat tröskelvärde korsas stänger den varje position på en gång för att skydda kontot från skenande drawdown, margin calls och överhävstång. Till skillnad från de andra orkestrerarna tar den ett kontovitt perspektiv i stället för att hantera en strategi.

## Hur den fungerar

1. Öppnar 2 testpositioner (BUY + SELL, `0.01` lot) för demon.
2. Registrerar det initiala kontosaldot.
3. Strömmar P&L för alla positioner via `stream_position_profits()`.
4. Ungefär var 10:e sekund skriver den ut: aktuell drawdown, daglig P&L %, marginalnivå, antal öppna positioner, total P&L.
5. **Automatiskt skydd** — stänger alla positioner om någon gräns överskrids:
   - drawdown > `max_drawdown_percent`;
   - daglig förlust > `max_daily_loss_percent`;
   - marginalnivå < `min_margin_level`;
   - öppna positioner > `max_positions`.
6. Loggar varje överträdelse och stängning och skriver sedan ut en slutlig riskrapport. Testpositioner städas upp vid avslut.

## Parametrar

Konstruktorn tar `service` och ett valfritt `RiskLimits`:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

Fält i `RiskLimits`:

| Fält | Typ | Standard | Betydelse |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | Stäng allt om equity faller så här långt från startsaldot. |
| `max_daily_loss_percent` | `float` | `5.0` | Stäng allt om dagens förlust överstiger detta. |
| `min_margin_level` | `float` | `150.0` | Stäng allt om marginalnivån faller under detta (%). |
| `max_positions` | `int` | `10` | Stäng allt om öppna positioner överstiger detta. |
| `max_risk_per_trade_percent` | `float` | `2.0` | Reserverat för framtida storleksberäkning per affär. |

`await start(duration_minutes=3.0)` kör övervakaren. (Menyvalet anropar modulens wrapper `run_risk_manager_example()`.)

## Exempelscenarier

- **Drawdown:** start $10,000, tak 10 %. Equity → $8,900 (−11 %) → stäng alla 3 positioner.
- **Daglig förlust:** tak 5 % ($500). Idag −$550 (−5,5 %) → stäng allt.
- **Förhindra margin call:** marginalnivå 140 % < 150 % → stäng för att frigöra marginal.
- **Positionsgräns:** 12 öppna > 10 → stäng allt.

## Kör den

```bash
cd examples
python main.py risk          # eller: riskmanager, eller menyval [14]
```

## Minimal användning

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits finns i orkestrerarmodulen (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # mer utrymme
        max_daily_loss_percent=3.0,  # strängare dagligt tak
        min_margin_level=200.0,      # högre marginalbuffert
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## API-metoder som används

- **MT5Service:** `stream_position_profits()` (kärna), `get_opened_orders()`, `get_account_summary()`, `close_order()` (massstängning vid överträdelse, via `OrderCloseRequest`).
- **MT5Sugar:** `buy_market()` / `sell_market()` — används endast av demohjälparen som öppnar testpositionerna (orkestreraren själv tar endast `service`).

## Noteringar

- Detta är skydd för hela kontot — den agerar på **varje** öppen position, inte bara de den själv öppnade (förutom demons uppstädning av sina egna testaffärer).
- Tröskelvärden kontrolleras vid varje strömuppdatering, så en överträdelse utlöser en nästan omedelbar stängning.
- Kombinera den med valfri annan orkestrerare i din egen runner för att lägga till ett skyddsnät.

## Se även

- [Strategier — huvudöversikt](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

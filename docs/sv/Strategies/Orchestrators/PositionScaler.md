# Position Scaler Orchestrator

> Lägger till volym i en befintlig position på fördefinierade prisnivåer — antingen **pyramidering** in i en vinnare eller **snittning** in i en förlorare — samtidigt som den respekterar ett hårt tak för total volym.

!!! warning "Endast demonstration — inte produktionsfärdig"
    Denna orkestrerare visar strategiidén och API-anropen bakom den. En verklig driftsättning behöver korrekt positionsstorlek, slippage-kontroll, loggning, övervakning och omfattande testning. Kör den endast på ett **demokonto**.

→ Källa: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## Vad den gör

Skalar en enskild basposition i steg. Varje gång priset når nästa konfigurerade nivå lägger den till en skiva volym och registrerar att nivån har utlösts (så att den aldrig fördubblar på samma nivå). Den totala exponeringen klämms alltid till `max_total_volume`.

## Hur den fungerar

1. Väljer en basposition (öppnar testpositioner om ingen skickas in) och strömmar dess P&L via `stream_position_profits()`.
2. Vid varje uppdatering mäter den vinst/förlust i pips mot de konfigurerade `scale_levels_pips`.
3. När en nivå nås lägger den till `scale_volume_percent` av basvolymen — så länge den nya totalen håller sig under `max_total_volume` och marginalen tillåter det.
4. Varje nivå utlöses **en gång**. En live-förloppsindikator och periodisk status visar total volym och antal skalningar.

### Två lägen

- **Pyramidering** (trendföljande): lägger till i **lönsamma** positioner vid `+30/+60/+90` pips. Lägre risk, kräver en verklig trend.
- **Snittning** (återgång till medelvärde): lägger till i **förlorande** positioner vid `−30/−60/−90` pips. Högre risk — använd strikta gränser.

## Parametrar

| Parameter | Typ | Standard | Betydelse |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Strömning, noteringar, kontosammanfattning. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, marginal- och symbolhjälpare, `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` eller `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | Pip-nivåer där volym läggs till. |
| `scale_volume_percent` | `float` | `50.0` | Procent av basvolymen som läggs till per nivå. |
| `max_total_volume` | `float` | `0.50` | Hårt tak för den sammanlagda volymen (lots). |
| `update_interval_ms` | `int` | `1000` | Intervall för positionsströmmen (ms). |
| `dry_run` | `bool` | `False` | Simulera tillägg utan att exekvera. |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` kör loopen. Om `base_ticket` utelämnas öppnar demon sina egna testpositioner.

## Exempelscenario (pyramidering)

BUY EURUSD vid 1.2000, basvolym `0.10`, nivåer `+30/+60/+90`, lägg till 50 % (`0.05`) per nivå, tak `0.30`:

- pris → 1.2030 (+30p) → lägg till 0.05 → totalt 0.15
- pris → 1.2060 (+60p) → lägg till 0.05 → totalt 0.20
- pris → 1.2090 (+90p) → lägg till 0.05 → totalt 0.25

## Kör den

```bash
cd examples
python main.py scaler        # eller: positionscaler, eller menyval [12]
```

## Minimal användning

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType finns i orkestrerarmodulen (12_position_scaler.py)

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

## API-metoder som används

- **MT5Service:** `stream_position_profits()` (kärna), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## Noteringar

- Respekterar alltid `max_total_volume` och kontrollerar fri marginal innan tillägg.
- **Snittning** lägger till i förlorare — det är läget med högre risk; håll `max_total_volume` snävt.
- Demon öppnar 2 små testpositioner, använder den första som bas och den andra som reserv, och stänger **endast** sina egna testpositioner vid avslut.

## Se även

- [Strategier — huvudöversikt](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

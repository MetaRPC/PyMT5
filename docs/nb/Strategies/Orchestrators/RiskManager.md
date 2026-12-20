# RiskManager-orkestrator

> En kontovokter i sanntid: den følger kontotilstanden og **lukker alt** i det øyeblikket en risikogrense brytes — drawdown, daglig tap, margin-nivå eller antall posisjoner.

!!! warning "Bare demonstrasjon — ikke klar for produksjon"
    Denne orkestratoren viser strategiideen og API-kallene bak. En ekte utrulling trenger omfattende risikostyring, feilhåndtering, logging, overvåking og grundig testing. Kjør den bare på en **demokonto**.

→ Kilde: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## Hva den gjør

Lagrer startsaldoen, og overvåker deretter **alle** åpne posisjoner i sanntid. Hvis en konfigurert terskel krysses, lukker den hver posisjon på én gang for å beskytte kontoen mot løpsk drawdown, margin call og for høy leverage. I motsetning til de andre orkestratorene ser den hele kontoen, i stedet for å styre én strategi.

## Slik virker det

1. Åpner 2 testposisjoner (BUY + SELL, `0.01` lot) for demoen.
2. Registrerer den innledende kontosaldoen.
3. Strømmer P/L for alle posisjoner via `stream_position_profits()`.
4. Omtrent hvert 10. sekund skriver den ut: gjeldende drawdown, daglig P/L i %, margin-nivå, antall åpne posisjoner, total P/L.
5. **Automatisk beskyttelse** — lukker alle posisjoner hvis en grense brytes:
   - drawdown > `max_drawdown_percent`;
   - daglig tap > `max_daily_loss_percent`;
   - margin-nivå < `min_margin_level`;
   - åpne posisjoner > `max_positions`.
6. Logger hvert brudd og hver lukking, og skriver deretter ut en avsluttende risikorapport. Testposisjonene ryddes ved avslutning.

## Parametere

Konstruktøren tar `service` og en valgfri `RiskLimits`:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

Felt i `RiskLimits`:

| Felt | Type | Standard | Betydning |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | Lukk alt hvis egenkapitalen faller så langt fra startsaldoen. |
| `max_daily_loss_percent` | `float` | `5.0` | Lukk alt hvis dagens tap overstiger dette. |
| `min_margin_level` | `float` | `150.0` | Lukk alt hvis margin-nivået faller under dette (%). |
| `max_positions` | `int` | `10` | Lukk alt hvis åpne posisjoner overstiger dette. |
| `max_risk_per_trade_percent` | `float` | `2.0` | Reservert for fremtidig størrelse per handel. |

`await start(duration_minutes=3.0)` kjører overvåkingen. (Menypunktet kaller modulens wrapper `run_risk_manager_example()`.)

## Eksempelscenarioer

- **Drawdown:** start $10 000, tak 10 %. Egenkapital → $8 900 (−11 %) → lukk alle 3 posisjoner.
- **Daglig tap:** tak 5 % ($500). I dag −$550 (−5,5 %) → lukk alt.
- **Forebygging av margin call:** margin-nivå 140 % < 150 % → lukk for å frigjøre margin.
- **Posisjonsgrense:** 12 åpne > 10 → lukk alt.

## Kjør den

```bash
cd examples
python main.py risk          # eller: riskmanager, eller menypunkt [14]
```

## Minimal bruk

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits ligger i orkestratormodulen (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # mer slingringsmonn
        max_daily_loss_percent=3.0,  # strengere daglig tak
        min_margin_level=200.0,      # høyere marginbuffer
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## API-metoder som brukes

- **MT5Service:** `stream_position_profits()` (kjerne), `get_opened_orders()`, `get_account_summary()`, `close_order()` (samlet lukking ved brudd, via `OrderCloseRequest`).
- **MT5Sugar:** `buy_market()` / `sell_market()` — brukes bare av demohjelperen som åpner testposisjonene (orkestratoren selv tar bare `service`).

## Merknader

- Dette er beskyttelse for hele kontoen — den virker på **hver** åpne posisjon, ikke bare dem den åpnet (unntatt demoens opprydding av egne testhandler).
- Terskler sjekkes ved hver strømoppdatering, så et brudd utløser nesten umiddelbar lukking.
- Koble den sammen med en annen orkestrator i din egen kjører for å legge til et sikkerhetsnett.

## Se også

- [Strategier — Oversikt](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

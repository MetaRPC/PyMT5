# Risk Manager -orkestroija

> Reaaliaikainen tilin vartija: se seuraa tilin kuntoa ja **sulkee kaiken** heti, kun jokin riskiraja ylittyy — drawdown, päivittäinen tappio, marginaalitaso tai positioiden määrä.

!!! warning "Vain esittely — ei tuotantovalmis"
    Tämä orkestroija näyttää strategian idean ja sen taustalla olevat API-kutsut. Todellinen käyttöönotto vaatii kattavan riskienhallinnan, virheenkäsittelyn, lokituksen, valvonnan ja perusteellisen testauksen. Suorita sitä vain **demotilillä**.

→ Lähde: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## Mitä se tekee

Tallentaa alkusaldon ja seuraa sitten **kaikkia** avoimia positioita reaaliajassa. Jos jokin määritetty kynnysarvo ylittyy, se sulkee jokaisen position kerralla suojatakseen tiliä karkaavalta drawdownilta, margin call -tilanteilta ja ylivivuttamiselta. Toisin kuin muut orkestroijat, se tarkastelee koko tiliä sen sijaan, että hallitsisi yhtä strategiaa.

## Miten se toimii

1. Avaa demoa varten 2 testipositiota (BUY + SELL, `0.01` lottia).
2. Tallentaa tilin alkusaldon.
3. Suoratoistaa kaikkien positioiden P&L:n `stream_position_profits()`-metodilla.
4. Noin 10 sekunnin välein tulostaa: nykyisen drawdownin, päivittäisen P&L-%:n, marginaalitason, avoimien positioiden määrän ja kokonais-P&L:n.
5. **Automaattinen suojaus** — sulkee kaikki positiot, jos jokin raja ylittyy:
   - drawdown > `max_drawdown_percent`;
   - päivittäinen tappio > `max_daily_loss_percent`;
   - marginaalitaso < `min_margin_level`;
   - avoimet positiot > `max_positions`.
6. Kirjaa jokaisen rikkomuksen ja sulkemisen ja tulostaa sitten lopullisen riskiraportin. Testipositiot siivotaan poistuttaessa.

## Parametrit

Konstruktori ottaa `service`-parametrin ja valinnaisen `RiskLimits`-objektin:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

`RiskLimits`-kentät:

| Kenttä | Tyyppi | Oletus | Merkitys |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | Sulkee kaikki, jos equity laskee näin paljon alkusaldosta. |
| `max_daily_loss_percent` | `float` | `5.0` | Sulkee kaikki, jos tämän päivän tappio ylittää tämän. |
| `min_margin_level` | `float` | `150.0` | Sulkee kaikki, jos marginaalitaso laskee tämän alle (%). |
| `max_positions` | `int` | `10` | Sulkee kaikki, jos avoimet positiot ylittävät tämän. |
| `max_risk_per_trade_percent` | `float` | `2.0` | Varattu tulevaa kauppakohtaista koon määritystä varten. |

`await start(duration_minutes=3.0)` käynnistää valvonnan. (Valikon kohta kutsuu moduulin `run_risk_manager_example()`-wrapperia.)

## Esimerkkiskenaariot

- **Drawdown:** alku $10,000, yläraja 10%. Equity → $8,900 (−11%) → sulje kaikki 3 positiota.
- **Päivittäinen tappio:** yläraja 5% ($500). Tänään −$550 (−5.5%) → sulje kaikki.
- **Margin callin esto:** marginaalitaso 140% < 150% → sulje vapauttaaksesi marginaalia.
- **Positioraja:** 12 avointa > 10 → sulje kaikki.

## Suorita se

```bash
cd examples
python main.py risk          # tai: riskmanager, tai valikon kohta [14]
```

## Minimaalinen käyttö

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits sijaitsee orkestroijan moduulissa (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # enemmän tilaa
        max_daily_loss_percent=3.0,  # tiukempi päivittäinen yläraja
        min_margin_level=200.0,      # suurempi marginaalipuskuri
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Käytetyt API-metodit

- **MT5Service:** `stream_position_profits()` (ydin), `get_opened_orders()`, `get_account_summary()`, `close_order()` (joukkosulkeminen rikkomuksen yhteydessä, `OrderCloseRequest`-viestin kautta).
- **MT5Sugar:** `buy_market()` / `sell_market()` — käyttää vain demo-apufunktio, joka avaa testipositiot (orkestroija itse ottaa vain `service`-parametrin).

## Huomautukset

- Tämä on koko tilin kattava suojaus — se toimii **jokaiseen** avoimeen positioon, ei vain avaamiinsa (lukuun ottamatta demon omien testikauppojen siivousta).
- Kynnysarvot tarkistetaan jokaisella suoratoistopäivityksellä, joten rikkomus laukaisee lähes välittömän sulkemisen.
- Yhdistä se mihin tahansa muuhun orkestroijaan omassa runnerissasi lisätäksesi turvaverkon.

## Katso myös

- [Strategiat — yleiskatsaus](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

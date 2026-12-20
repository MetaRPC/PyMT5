# Trailing Stop -orkestroija

> Automaattinen trailing stop-loss -hallinta älykkäällä automaattisulkemisella. Avaa testipositioita, seuraa niitä reaaliajassa ja siirtää stop-lossia lähemmäs hintaa voiton lukitsemiseksi — ja sulkee samalla positiot, jotka junnaavat paikallaan tai tekevät tappiota.

!!! warning "Vain esittely — ei tuotantovalmis"
    Tämä orkestroija näyttää strategian idean ja sen taustalla olevat API-kutsut. Todellinen käyttöönotto vaatii kunnollisen position koon määrityksen, slippage-hallinnan, lokituksen, valvonnan ja perusteellisen testauksen. Suorita sitä vain **demotilillä**.

→ Lähde: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## Mitä se tekee

Pitää suojaavan stop-lossin seuraamassa voitollista positiota, jotta hinnan kääntyessä säilytät suurimman osan voitosta sen sijaan, että antaisit sen kokonaan takaisin. Se valvoo myös kahta turvapoistumista: kovaa tappiorajaa ja ”ei toteutunut ajoissa” -aikakatkaisua.

Se hallinnoi **vain avaamiaan positioita** (seurattuna ticketin perusteella), joten muu osa tilistäsi jää koskematta.

## Miten se toimii

1. Avaa automaattisesti 2 testipositiota (BUY + SELL, `0.01` lottia kumpikin).
2. Suoratoistaa niiden reaaliaikaisen P&L:n `stream_position_profits()`-metodilla joka sekunti.
3. **Automaattisulkemisen tarkistukset** (joka päivityksellä):
   - tappio ylittää `max_loss_pips` → sulje heti;
   - voitto ei ole saavuttanut `activation_profit_pips`-arvoa `max_wait_minutes`-ajassa → sulje.
4. **Trailingin aktivointi** (voitto ≥ `activation_profit_pips`):
   - stop alkaa seurata hintaa `trail_distance_pips` sen takana;
   - stop liikkuu vain suotuisaan suuntaan (se ei koskaan löysty).
5. Tulostaa yksityiskohtaisen tilan lähtölaskenta-ajastimineen 30 sekunnin välein.
6. Suorittaa `duration_minutes` ajan ja tulostaa sitten yhteenvedon kokonais-P&L:stä.

## Parametrit

| Parametri | Tyyppi | Oletus | Merkitys |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Tyypitetty facade suoratoistoon, noteerauksiin ja `modify_order`-kutsuun. |
| `sugar` | `MT5Sugar` | — | Korkean tason apufunktiot (`buy_market`, `close_position`, `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | Etäisyys, joka pidetään hinnan ja stopin välillä, kun trailing on aktiivinen. |
| `activation_profit_pips` | `float` | `30.0` | Vähimmäisvoitto ennen kuin trailing kytkeytyy päälle. |
| `update_interval_ms` | `int` | `1000` | Kuinka usein positiosuoratoisto raportoi (ms). |
| `symbols` | `list \| None` | `None` | Rajaa näihin symboleihin (`None` = kaikki). |
| `dry_run` | `bool` | `False` | Kirjaa aiotut toimet muokkaamatta toimeksiantoja. |
| `max_wait_minutes` | `float` | `2.0` | Sulkee automaattisesti, jos trailing ei koskaan aktivoidu tässä ajassa. |
| `max_loss_pips` | `float` | `50.0` | Sulkee automaattisesti, kun tappio ylittää tämän. |
| `managed_tickets` | `list \| None` | `None` | Hallinnoi vain näitä ticketejä (`None` = jokainen positio). |

`await start(duration_minutes=3.0, cancellation_event=None)` käynnistää silmukan.

## Esimerkkiskenaario

BUY EURUSD hintaan 1.2000 — trail 20 pips, aktivointi 30 pips, maksimitappio 50 pips, maksimiodotus 2 min.

- **Voitollinen:** hinta → 1.2040 (+40p) aktivoi trailingin, SL asetetaan arvoon 1.2020. Hinta → 1.2060 (+60p), SL → 1.2040. Hinta kääntyy arvoon 1.2038 → SL arvossa 1.2040 laukeaa = **+40 pips lukittu**.
- **Ei aktivointia:** hinta heilahtelee ±10p 2 minuutin ajan (ei koskaan saavuta +30p) → automaattisulkeminen suunnilleen nollatuloksella.
- **Suuri tappio:** hinta putoaa arvoon 1.1950 (−50p) → automaattisulkeminen tappiorajalla.

## Suorita se

```bash
cd examples
python main.py trailing      # tai: trailingstop, tai valikon kohta [11]
```

## Minimaalinen käyttö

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

## Käytetyt API-metodit

- **MT5Service:** `stream_position_profits()` (ydin), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## Huomautukset

- Siirtää stopia **vain** suotuisaan suuntaan — se lukitsee voiton, ei koskaan kasvata riskiä.
- Pipin koko johdetaan symbolikohtaisesti: 3/5-numeroisilla symboleilla 1 pip = 10 points.
- Suoratoisto (1 s) pitää latenssin matalana; `Ctrl+C` käynnistää hallitun sammutuksen peruutustapahtuman kautta.
- `dry_run=True` kirjaa jokaisen aiotun muokkauksen/sulkemisen koskematta tiliin — käytä sitä logiikan turvalliseen tarkkailuun.

## Katso myös

- [Strategiat — yleiskatsaus](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC-suoratoisto](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)

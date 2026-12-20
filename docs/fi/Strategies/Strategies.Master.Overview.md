# Strategiat — yleiskatsaus

> Yksi sivu nopeaan orientoitumiseen: mitkä orkestroijat PyMT5 SDK:n mukana tulevat, miten valita sopiva, miten se suoritetaan ja linkit jokaiseen strategian määrittelyyn.

---

!!! warning "Vain opetus- ja esittelytarkoitukseen"
    Jokainen tässä esitelty orkestroija on **esittelyesimerkki**, joka esittelee PyMT5-API:n ja toimii pohjana omien strategioiden rakentamiseen. Ne **eivät** ole tuotantovalmiita kaupankäyntijärjestelmiä: markkina-analyysi on yksinkertaistettua, riskikontrollit ovat minimaalisia ja suorituslogiikka on perustasoa (ei slippage-käsittelyä, ei epäsuotuisten olosuhteiden havaitsemista).

    **Käytä vain demotilejä.** Ennen mitään oikeaa kaupankäyntiä: ymmärrä jokainen rivi, tee backtest, forward-testaa demolla pitkään, lisää todellinen riskienhallinta ja lisää valvonta/hälytykset. Kaupankäyntiin liittyy merkittävä tappioriski; olet itse vastuussa omista päätöksistäsi.

---

## Orkestroijat

Kaikki viisi sijaitsevat kansiossa [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) ja suoritetaan interaktiivisesta valikosta (`examples/main.py`).

| # | Strategia | Mitä se tekee | Parhaiten sopii | Suorita |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | Seuraa stop-lossia voittajan takana; sulkee automaattisesti junnaavat/tappiolliset kaupat. | Voiton turvalliseen juoksuttamiseen | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | Lisää volyymia tasoilla — pyramidoiden tai keskiarvoistaen — volyymin ylärajan puitteissa. | Liikkeeseen skaalautumiseen | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | Odottavien toimeksiantojen grid, joka kylvää tasot uudelleen niiden täyttyessä. | Sivuttain liikkuville / oskilloiville markkinoille | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | Koko tilin vartija; sulkee kaiken, kun raja ylittyy. | Tilin suojaamiseen | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | Pitää usean symbolin allokaatiot tavoitepainoissaan. | Usean symbolin salkuille | `python main.py rebalancer` |

## Valitse tavoitteen mukaan

- **Suojaa avoin voittaja** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **Rakenna isompi positio askel askeleelta** → [Position Scaler](Orchestrators/PositionScaler.md)
- **Käy automaattisesti kauppaa sivuttaisvaihteluvälillä** → [Grid Trader](Orchestrators/GridTrader.md)
- **Pakota tilitason riskirajat** → [Risk Manager](Orchestrators/RiskManager.md)
- **Pidä useita symboleita kiinteissä painoissa** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## Miten orkestroija sopii SDK:hon

Orkestroijat sijaitsevat kolmikerroksisen API:n päällä — ne ovat tavallisia Python-luokkia, jotka ohjaavat `MT5Service`- ja `MT5Sugar`-kerroksia:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  asynkroninen silmukka, suoratoistaa position P&L:n, päättää, käy kauppaa
        ▼
MT5Sugar      korkean tason apufunktiot  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    tyypitetty facade          (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    matalan tason gRPC
```

Jokainen orkestroija on **asynkroninen**, seuraa positioita suoratoistometodin kautta (useimmiten `stream_position_profits()`) ja sammuu hallitusti `Ctrl+C`-näppäimellä peruutustapahtuman avulla. Katso suoratoistomalli kohdasta [gRPC-suoratoisto](../All_Guides/GRPC_STREAM_MANAGEMENT.md).

## Yleinen suoritusmalli

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) yhdistä
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) määritä + suorita orkestroija
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) katkaise yhteys
    await account.disconnect()

asyncio.run(main())
```

Nopein tapa kokeilla mitä tahansa niistä on valikko:

```bash
cd examples
python main.py              # interaktiivinen valikko
python main.py trailing     # tai suorita yksi suoraan: trailing / scaler / grid / risk / rebalancer
```

## Yhteinen käyttäytyminen

- **Demoturvallinen:** kukin demo avaa omat pienet testipositionsa ja sulkee poistuttaessa **vain ne**.
- **Pips vs. points:** pipin koko johdetaan symbolikohtaisesti (3/5-numeroisilla symboleilla 1 pip = 10 points).
- **Dry run:** useimmat orkestroijat hyväksyvät `dry_run=True` kirjatakseen aiotut kaupat koskematta tiliin.
- **Hallittu pysäytys:** `Ctrl+C` peruuttaa suoratoiston ja siivoaa odottavat toimeksiannot/positiot.

---

## Liittyvä dokumentaatio

- [MT5Account — yleiskatsaus](../MT5Account/MT5Account.Master.Overview.md) — matalan tason gRPC-API.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — tyypitetyt wrapper-metodit.
- [MT5Sugar — yleiskatsaus](../MT5Sugar/MT5Sugar.Master.Overview.md) — korkean tason apufunktiot.
- [gRPC-suoratoisto](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — tilaukset ja peruutus.
- [Synkroninen vs. asynkroninen](../All_Guides/SYNC_VS_ASYNC.md) — asynkroniset mallit.
- [UserCode-sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — kirjoita oma strategiasi.

## Pikasiirtymä

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

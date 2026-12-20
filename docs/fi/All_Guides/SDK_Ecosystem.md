# MetaRPC:n SDK-perhe

> Missä PyMT5 sijaitsee — ja miten se toimii yhdessä **Trade Copierin** ([PyCopier](https://github.com/MetaRPC/PyCopier)) kanssa peilaten strategiaa tilien välillä.

MetaRPC toimittaa kaksi SDK-perhettä. Ne jakavat **saman omistajan API-avaimen**, **saman gRPC-over-TLS-siirron** osoitteeseen `*.mrpc.pro`, saman [mrpc.pro](https://mrpc.pro/explorer/mt5-client)-portaalin ja saman demo-käyttöönoton — mutta ne tekevät eri työt.

| Perhe | Tehtävä | Endpoint | SDK:t |
| ------ | --- | -------- | ---- |
| **Terminal-SDK:t** | käytä **yhtä** trading-tiliä — yhdistä, lue, käy kauppaa, striimaa | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ MT4-variantit) |
| **Copier-SDK:t** | peilaa kauppoja tilien **välillä** (master → seuraajat) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5 on Terminal-SDK.** Kun haluat *replikoida* yhdellä tilillä tapahtuvan muille, tartu **Copier**-SDK:hon — Pythonissa se on **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`).

---

## Miten PyMT5 ja PyCopier liittyvät toisiinsa

|  | **PyMT5** (tämä SDK) | **PyCopier** |
| --- | --- | --- |
| Laajuus | yksi tili | master → seuraaja -**pari** |
| Tekee | `quick_connect`, noteeraukset, `buy_market_with_sltp`, streamit | `start` · `list` · `pause` · `remove` copierille |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| Ajattelee | tickit, positiot, toimeksiannot | riskiperusteinen koon laskenta, pause/resume, kopiointilokit |
| Tyyli | **async** (`await`) | **async** (`await`) |

**Yhdellä lauseella:** PyMT5 on se, missä kaupat *tuotetaan ja havainnoidaan* tilillä; PyCopier on se, miten ne *jaetaan* seuraajille.

Molemmat ovat `asyncio`-natiiveja, joten ne sopivat samaan tapahtumasilmukkaan — voit ohjata masteria PyMT5:llä ja avata copierin PyCopierilla samasta `async def main()`:sta.

---

## Miten copier yhdistää tilit

Copier rekisteröi **kaksi** tiliä — `master`in ja `slave`n — kummankin kuvaa `pycopier.Account`:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Kenttä | Merkitys |
| ----- | ------- |
| `type` | tilin reitti — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker) sekä `*_MTAPI` / `*_MRPC` -variantit. Käyttöönoton on otettava reitti käyttöön. |
| `user` | login (int) |
| `password` | tilin salasana |
| `server` | broker-palvelin / klusteri |
| `id` | yhdistetyn terminaalin/istunnon id — **vaaditaan vain `CT` / `TL` -tyypeille**; MT5:llä jätä se tyhjäksi ja copier yhdistää tunnuksilla. Säilytä sen tarkka muoto, jos sellaisen annat. |

> PyCopierissa **ei ole GUID-silta-apuria** (toisin kuin joissakin sisar-SDK:issa). MT4/MT5:llä copier yhdistää masterin ja slaven itse `user`- / `password`- / `server`-tiedoista — et **anna** sille PyMT5-istuntokahvaa.

---

## Asenna PyCopier

PyCopier on **lähdekoodiasennus** (ei erillistä runtime-latausta), Python **3.10+**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

Sitten:

```python
from pycopier import CopierService, StartRequest, Account
```

### Omistajan avain (`user_key`)

Copier todentaa **omistajan API-avaimellasi**, joka välitetään `user_key`-parametrina (lähetetään `apikey`-gRPC-metadataheaderina):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` on valinnainen ja oletuksena `user_key`.
- Copier **ei hyväksy `TRIAL`:ia** — se tarvitsee oikean omistajan avaimen (tulostettava ASCII, ei välilyöntejä). `CopierService.start` TRIAL-/tyhjällä avaimella heittää `ValueError`-poikkeuksen, ei `ok=False`-vastausta.

---

## Päästä päähän: aja strategia masterilla, replikoi seuraajalle

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # omistajan avain — copier EI hyväksy TRIAL:ia

async def main():
    # 1 · Käytä MASTER-tiliä PyMT5:llä (Terminal-SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... tuota/havainnoi kauppoja masterilla tavalliseen tapaan, esim.:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · Käynnistä copier: MASTER -> FOLLOWER (PyCopier, copy.mrpc.pro:ssa)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # tai "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # desimaali-STRING — lots tai kerroin
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"copier-käynnistys epäonnistui: {rep.error}")
    print(f"copier #{rep.copier_id} käynnissä")

    # 3 · Hallitse sitä
    await svc.pause(rep.copier_id, True)    # tauota
    await svc.pause(rep.copier_id, False)   # jatka (erillistä resume()-metodia ei ole — pause(id, False))
    # await svc.remove(rep.copier_id)       # pura
    await svc.close()

asyncio.run(main())
```

### Sama asia fluent-rakentajalla (`CopierSugar`)

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # tai .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## Copierin ydintoiminnot

Kaikki metodit ovat **asynkronisia** ja palauttavat yksinkertaisia vastausolioita:

| Kutsu | Palauttaa | Huomioita |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | käynnistää master → slave -kopioinnin; ~180 s timeout |
| `await svc.list()` | `ListReply(ok, copiers, error)` | jokaisella `CopierSummary`:lla on `id`, master/slave `type`/`user`/`server`, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` tauottaa, `paused=False` jatkaa |
| `await svc.remove(copier_id)` | `SimpleReply` | poistaa copierin |
| `async for log in svc.stream_trade_logs(copier_id)` | `TradeLog`-stream | elävät kopiointitapahtumat |
| `await svc.close()` | — | sulkee asiakkaan kanavan |

### Riskiperusteinen koon laskenta (`risk_type`)

| `risk_type` | `risk_value` tarkoittaa |
| ----------- | ------------------ |
| `LotMultiplier` (oletus) | kerro masterin lot tällä kertoimella |
| `FixedLot` | avaa aina tämä määrä lotteja seuraajalla |
| `FixedBalanceMultiplier` | skaalaa saldosuhteella (aseta `fixed_master_balance` nimittäjäksi) |

(Kaksi muuta koon laskennan käytäntöä on olemassa, mutta niitä ei dokumentoida tässä.)

---

## Sudenkuopat

- **`start` / `list` / `pause` / `remove` muuntavat gRPC-virheet `ok=False`-vastauksiksi**; *konfiguraatio*virheet (virheellinen/tyhjä/TRIAL-avain) heittävät sen sijaan poikkeuksia — käsittele molemmat.
- **Asiakkaan hävittäminen ei pysäytä palvelinpuolen copieria.** Kutsu `remove()`:a purkaaksesi sellaisen todella; `close()` sulkee vain paikallisen kanavasi.
- **Laskutus voi estää jatkamisen** — `pause(id, False)` voi palata arvolla `ok=False` ja `pause_reason`-syyllä.
- Wrapper tarjoaa **ydin**reitit (`start` / `list` / `pause` / `remove` + trade-log-stream), ei jokaista palvelun REST-reittiä.

---

### Katso myös

- **[PyCopier GitHubissa](https://github.com/MetaRPC/PyCopier)** — lähdekoodi, esimerkit (`examples/list.py`, `examples/sizing_preview.py`) ja viite.
- [Aloitusopas](./GETTING_STARTED.md) · [Ensimmäinen projektisi](./Your_First_Project.md) — PyMT5 (Terminal-SDK) -puoli.
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — omistajan avaimesi ja raa'at protot.

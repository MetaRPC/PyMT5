# 🗺️ PyMT5-projektin kartta

> Koko projekti yhtenä selitettynä puuna, linkkeineen. **Linkit osoittavat osioiden *yleiskatsauksiin*, eivät koskaan yksittäisiin metodisivuihin** — avaa yleiskatsaus porautuaksesi sen metodeihin.

---

## 🧱 Kolme kerrosta

PyMT5 on rakennettu kolmesta toisistaan irrotetusta kerroksesta. Koodisi voi liittyä mille tahansa tasolle.

| Kerros | Lähde | Mitä se tekee | Yleiskatsaus |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Mukavuustoiminnot Servicen päällä: riskiperusteinen koon laskenta, hinnan/volyymin normalisointi, point-offset-apurit, eräkohtainen sulkeminen/peruutus. | [MT5Sugar-yleiskatsaus](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Tyypitetty fasadi: selkeät signatuurit, jotka palauttavat valmista Python-dataa (ei raakaa protoa). Sitä useimmat koodit käyttävät. | [MT5Service-yleiskatsaus](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | Matalan tason gRPC: proto-pyyntö/-vastaus, yhteys/istunto, automaattinen uudelleenyhdistys, streaming. Kaikki muu rakentuu sen päälle. | [MT5Account-yleiskatsaus](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Koodisi  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC-yhdyskäytävä → MT5-terminaali
```

---

## 🌳 Repositorion puu

- **`PyMT5/`** — repositorion juuri (esimerkki-/demoprojekti; itse SDK on tuotava `pymt5`-paketti)
  - **`src/pymt5/`** — paketti, jonka tuot `import`-lauseella
    - `mt5_service.py` — **kerroksen 2** lähde → [MT5Service-yleiskatsaus](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — **kerroksen 3** lähde → [MT5Sugar-yleiskatsaus](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — matalan tason gRPC-kerros
    - `mt5_account.py` — **kerroksen 1** lähde → [MT5Account-yleiskatsaus](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, yhteys- ja uudelleenyritysapurit
    - `*_pb2.py` / `*_pb2_grpc.py` — generoidut gRPC-/protobuf-stubit (raaka sopimus)
  - **`examples/`** — ajettavat demot (numeroitu valikko), käynnistetään `main.py`-tiedostosta
    - `main.py` — interaktiivinen valikko / CLI-suoritin → [Aloitusopas](GETTING_STARTED.md)
    - **`0_common/`** — jaetut apurit (`demo_helpers.py`, `progress_bar.py`) + `settings.json` (MT5-tunnuksesi) · protobuf-inspektori (16) → [Protobuf-inspektori](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [MT5Account-yleiskatsaus](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [MT5Service-yleiskatsaus](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [MT5Sugar-yleiskatsaus](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Strategies-yleiskatsaus](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode-sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — tämä dokumentaatiosivusto (katso kartta alla)
  - **`tests/`** — yksikkötestit
  - `mkdocs.yml` — dokumentaatiosivuston asetukset · `.github/workflows/` — CI

---

## 📚 Dokumentaation puu

- **`docs/`**
  - [Etusivu](../index.md) — aloitussivu
  - **`All_Guides/`** — oppaat (Aloitusopas, Ensimmäinen projektisi, Sanasto, Sync vs Async, gRPC-streaming, ENUMit, paluukoodit, …); selaa niitä vasemmasta navigointipalkista tai [dokumentaatiosivustolla](https://metarpc.github.io/PyMT5/)
  - **`MT5Account/`** — matalan tason gRPC-dokumentaatio → [yleiskatsaus](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(sisällä metodikohtaiset sivut)*
  - **`MT5Service/`** — tyypitetyn fasadin dokumentaatio → [yleiskatsaus](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(sisällä metodikohtaiset sivut)*
  - **`MT5Sugar/`** — mukavuus-API:n dokumentaatio → [yleiskatsaus](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(sisällä metodikohtaiset sivut)*
  - **`Strategies/`** — viisi orkestroijaa → [yleiskatsaus](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(sisällä strategiakohtaiset sivut)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — resurssit ja teema

> Kansiot `MT5Account/`, `MT5Service/`, `MT5Sugar/` ja `Strategies/` sisältävät metodi- ja strategiakohtaiset sivut. Tämä kartta linkittää tarkoituksella vain niiden **yleiskatsauksiin** — jokainen yleiskatsaus toimii hakemistona omiin yksityiskohtasivuihinsa.

---

## 🎯 Mitä kerrosta kannattaa käyttää?

- **Useimmat trading-sovellukset → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** Riskiperusteinen koon laskenta ja automaattinen normalisointi suojaavat sinua off-quote- ja virheellisen volyymin hylkäyksiltä.
- **Mukautettu suoritus → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** Tyypitetyt kutsut, kun hallitset itse koon laskennan ja normalisoinnin.
- **Protokollatason hallinta → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** Raa'at proto-rakenteet ja streamit.

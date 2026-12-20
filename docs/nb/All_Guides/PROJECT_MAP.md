# 🗺️ Prosjektkart

> Hele prosjektet som ett kommentert tre, med lenker. **Lenkene peker til seksjons*oversikter*, aldri til enkeltsider for metoder** — åpne en oversikt for å gå ned i metodene.

---

## 🧱 De tre lagene

PyMT5 er bygget i tre lag som kan brukes hver for seg. Koden din kan gå inn på hvilket som helst nivå.

| Lag | Kilde | Hva det gjør | Oversikt |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Hjelpere oppå Service: risikobasert størrelse, normalisering av pris og volum, hjelpere for punktforskyvning, samlet lukking og kansellering. | [MT5Sugar-oversikt](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Typet grensesnitt: rene signaturer som returnerer ferdig Python-data (ikke rå proto). Det de fleste bruker. | [MT5Service-oversikt](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | Lavnivå gRPC: proto-forespørsel og svar, tilkobling og økt, automatisk ny tilkobling, strømming. Alt annet bygger på det. | [MT5Account-oversikt](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Koden din  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC-gateway → MT5-terminal
```

---

## 🌳 Repositorietreet

- **`PyMT5/`** — rota i repoet (eksempler og demoprosjekt; selve SDK-et er den importerbare pakken `pymt5`)
  - **`src/pymt5/`** — pakken du `import`-erer
    - `mt5_service.py` — kilde for **lag 2** → [MT5Service-oversikt](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — kilde for **lag 3** → [MT5Sugar-oversikt](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — lavnivå gRPC-lag
    - `mt5_account.py` — kilde for **lag 1** → [MT5Account-oversikt](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, hjelpere for tilkobling og nytt forsøk
    - `*_pb2.py` / `*_pb2_grpc.py` — genererte gRPC- og protobuf-stubber (den rå kontrakten)
  - **`examples/`** — kjørbare demoer (den nummererte menyen), startet fra `main.py`
    - `main.py` — interaktiv meny / CLI-kjører → [Kom i gang](GETTING_STARTED.md)
    - **`0_common/`** — delte hjelpere (`demo_helpers.py`, `progress_bar.py`) + `settings.json` (MT5-påloggingsdataene dine) · protobuf-inspektør (16) → [Protobuf-inspektør](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [MT5Account-oversikt](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [MT5Service-oversikt](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [MT5Sugar-oversikt](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Strategioversikt](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode-sandkasse](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — dette dokumentasjonsnettstedet (se kartet under)
  - **`tests/`** — enhetstester
  - `mkdocs.yml` — konfigurasjon for dokumentsiden · `.github/workflows/` — CI

---

## 📚 Dokumentasjonstreet

- **`docs/`**
  - [Hjem](../index.md) — forside
  - **`All_Guides/`** — guidene (Kom i gang, Ditt første prosjekt, Ordliste, Sync og async, gRPC-strøm, ENUM-er, Returkoder, …); bla i venstremenyen eller på [dokumentsiden](https://metarpc.github.io/PyMT5/)
  - **`MT5Account/`** — lavnivå gRPC-dokumentasjon → [oversikt](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(metodesider inni)*
  - **`MT5Service/`** — dokumentasjon for det typede grensesnittet → [oversikt](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(metodesider inni)*
  - **`MT5Sugar/`** — dokumentasjon for hjelpe-API-et → [oversikt](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(metodesider inni)*
  - **`Strategies/`** — de fem orkestratorene → [oversikt](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(strategisider inni)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — ressurser og tema

> Mappene `MT5Account/`, `MT5Service/`, `MT5Sugar/` og `Strategies/` har sider per metode og per strategi. Dette kartet lenker bevisst bare til **oversiktene** — hver oversikt er inngangen til sine egne detaljsider.

---

## 🎯 Hvilket lag bør du bruke?

- **De fleste handelsapper → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** Risikostørrelse og automatisk normalisering beskytter deg mot avvisning på grunn av utdatert kurs og ugyldig volum.
- **Egen utførelse → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** Typede kall når du styrer størrelse og normalisering selv.
- **Kontroll på protokollnivå → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** Rå proto-strukturer og strømmer.

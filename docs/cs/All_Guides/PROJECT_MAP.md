# 🗺️ Mapa projektu PyMT5

> Celý projekt jako jeden anotovaný strom s odkazy. **Odkazy míří na *přehledy* sekcí, nikdy na stránky jednotlivých metod** — otevřete přehled a prokliknete se k jeho metodám.

---

## 🧱 Tři vrstvy

PyMT5 je postaven na třech oddělených vrstvách. Váš kód může vstoupit na kterékoli úrovni.

| Vrstva | Zdroj | Co dělá | Přehled |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Pohodlí nad vrstvou Service: dimenzování podle rizika, normalizace ceny/objemu, pomocné metody pro posun o body, hromadné zavírání/rušení. | [Přehled MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Typovaná fasáda: čisté signatury, které vracejí hotová data Pythonu (žádné surové proto). To, co používá většina kódu. | [Přehled MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | Nízkoúrovňové gRPC: požadavek/odpověď proto, připojení/relace, automatické opětovné připojení, streaming. Vše ostatní na něm staví. | [Přehled MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Your code  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → MT5 terminal
```

---

## 🌳 Strom repozitáře

- **`PyMT5/`** — kořen repozitáře (ukázkový/demo projekt; samotné SDK je importovatelný balíček `pymt5`)
  - **`src/pymt5/`** — balíček, který `import`ujete
    - `mt5_service.py` — zdroj **vrstvy 2** → [Přehled MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — zdroj **vrstvy 3** → [Přehled MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — nízkoúrovňová vrstva gRPC
    - `mt5_account.py` — zdroj **vrstvy 1** → [Přehled MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, pomocníci pro připojení a opakování
    - `*_pb2.py` / `*_pb2_grpc.py` — generované gRPC / protobuf stuby (surový kontrakt)
  - **`examples/`** — spustitelná dema (číslované menu), spouštěná z `main.py`
    - `main.py` — interaktivní menu / CLI runner → [Getting Started](GETTING_STARTED.md)
    - **`0_common/`** — sdílení pomocníci (`demo_helpers.py`, `progress_bar.py`) + `settings.json` (vaše přihlašovací údaje MT5) · protobuf inspector (16) → [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [Přehled MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [Přehled MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [Přehled MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Přehled Strategies](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode Sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — tato dokumentační stránka (viz mapa níže)
  - **`tests/`** — jednotkové testy
  - `mkdocs.yml` — konfigurace dokumentační stránky · `.github/workflows/` — CI

---

## 📚 Strom dokumentace

- **`docs/`**
  - [Home](../index.md) — úvodní stránka
  - **`All_Guides/`** — průvodci (Getting Started, Your First Project, Glossary, Sync vs Async, gRPC Streaming, ENUMs, Return Codes, …); procházejte je v levé navigaci nebo na [dokumentační stránce](https://metarpc.github.io/PyMT5/)
  - **`MT5Account/`** — nízkoúrovňová dokumentace gRPC → [přehled](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(uvnitř stránky jednotlivých metod)*
  - **`MT5Service/`** — dokumentace typované fasády → [přehled](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(uvnitř stránky jednotlivých metod)*
  - **`MT5Sugar/`** — dokumentace pohodlného API → [přehled](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(uvnitř stránky jednotlivých metod)*
  - **`Strategies/`** — pět orchestrátorů → [přehled](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(uvnitř stránky jednotlivých strategií)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — assety a motiv

> Složky `MT5Account/`, `MT5Service/`, `MT5Sugar/` a `Strategies/` obsahují stránky jednotlivých metod / strategií. Tato mapa záměrně odkazuje pouze na jejich **přehledy** — každý přehled je rozcestníkem do svých vlastních podrobných stránek.

---

## 🎯 Kterou vrstvu použít?

- **Většina obchodních aplikací → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** Dimenzování podle rizika a automatická normalizace vás chrání před odmítnutími kvůli off-quote a neplatnému objemu.
- **Vlastní provádění → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** Typovaná volání, když si dimenzování/normalizaci spravujete sami.
- **Kontrola na úrovni protokolu → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** Surové struktury proto a streamy.

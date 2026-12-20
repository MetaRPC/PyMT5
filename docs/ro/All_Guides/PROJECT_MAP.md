# 🗺️ Harta proiectului PyMT5

> Structura proiectului, cu explicații și linkuri. **Linkurile duc la prezentarea fiecărei secțiuni.** De acolo poți ajunge la documentația fiecărei metode.

---

## 🧱 Cele trei straturi

PyMT5 are trei straturi separate. Poți apela direct stratul de care ai nevoie.

| Strat | Fișier sursă | Rol | Prezentare |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Calculează volumul în funcție de risc, ajustează prețul și volumul la valorile admise, calculează distanțe în puncte și permite închiderea pozițiilor sau anularea ordinelor în grup. | [Prezentare MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Oferă metode cu tipuri explicite și returnează date gata de folosit în Python. Este stratul folosit de majoritatea aplicațiilor. | [Prezentare MT5Service](../MT5Service/MT5Service.Overview.md) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | Gestionează cererile și răspunsurile protobuf, conexiunea, sesiunea, reconectarea automată și fluxurile gRPC. Celelalte două straturi se bazează pe el. | [Prezentare MT5Account](../MT5Account/MT5Account.Master.Overview.md) |

```
Codul tău → MT5Sugar → MT5Service → MT5Account → gRPC → gateway MetaRPC → terminal MT5
```

---

## 🌳 Structura depozitului

- **`PyMT5/`** — rădăcina depozitului, cu proiectul demonstrativ și exemplele. SDK-ul poate fi importat ca pachetul `pymt5`.
  - **`src/pymt5/`** — pachetul pe care îl imporți
    - `mt5_service.py` — sursa **stratului 2** → [Prezentare MT5Service](../MT5Service/MT5Service.Overview.md)
    - `mt5_sugar.py` — sursa **stratului 3** → [Prezentare MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)
  - **`package/MetaRpcMT5/`** — stratul gRPC de bază
    - `mt5_account.py` — sursa **stratului 1** → [Prezentare MT5Account](../MT5Account/MT5Account.Master.Overview.md)
    - **`helpers/`** — `errors.py` și funcții auxiliare pentru conectare și reîncercări
    - `*_pb2.py` / `*_pb2_grpc.py` — modulele gRPC și protobuf generate din definițiile protocolului
  - **`examples/`** — exemple executabile, accesibile din meniul numerotat al fișierului `main.py`
    - `main.py` — meniu interactiv și punct de intrare în linia de comandă → [Primii pași](GETTING_STARTED.md)
    - **`0_common/`** — funcții comune (`demo_helpers.py`, `progress_bar.py`), setările contului MT5 în `settings.json` și inspectorul protobuf (16) → [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [Prezentare MT5Account](../MT5Account/MT5Account.Master.Overview.md)
    - **`2_service/`** — `04`–`05` → [Prezentare MT5Service](../MT5Service/MT5Service.Overview.md)
    - **`3_sugar/`** — `06`–`10` → [Prezentare MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)
    - **`4_orchestrators/`** — `11`–`15` → [Prezentarea strategiilor](../Strategies/Strategies.Master.Overview.md)
    - **`5_usercode/`** — `17` → [Mediul de testare UserCode](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — documentația proiectului, descrisă mai jos
  - **`tests/`** — teste unitare
  - `mkdocs.yml` — configurarea site-ului de documentație · `.github/workflows/` — integrare continuă

---

## 📚 Structura documentației

- **`docs/`**
  - [Acasă](../index.md) — pagina principală
  - **`All_Guides/`** — ghiduri pentru primii pași, primul proiect, termeni, programare asincronă, fluxuri gRPC, enumerări, coduri de rezultat și altele. Le găsești în meniul din stânga sau pe [site-ul documentației](https://metarpc.github.io/PyMT5/).
  - **`MT5Account/`** — documentația stratului gRPC de bază → [prezentare](../MT5Account/MT5Account.Master.Overview.md) *(cu pagini pentru fiecare metodă)*
  - **`MT5Service/`** — documentația stratului intermediar cu tipuri explicite → [prezentare](../MT5Service/MT5Service.Overview.md) *(cu pagini pentru fiecare metodă)*
  - **`MT5Sugar/`** — documentația API-ului pentru operații uzuale → [prezentare](../MT5Sugar/MT5Sugar.Master.Overview.md) *(cu pagini pentru fiecare metodă)*
  - **`Strategies/`** — cei cinci orchestratori → [prezentare](../Strategies/Strategies.Master.Overview.md) *(cu o pagină pentru fiecare strategie)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — resurse și temă

> Prezentările din `MT5Account/`, `MT5Service/`, `MT5Sugar/` și `Strategies/` servesc drept cuprins pentru paginile detaliate ale fiecărei secțiuni.

---

## 🎯 Ce strat să folosești?

- **Majoritatea aplicațiilor de tranzacționare → [MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md).** Calculul volumului în funcție de risc și ajustarea valorilor la pașii acceptați reduc respingerile cauzate de cotații sau volume nevalide.
- **Execuție personalizată → [MT5Service](../MT5Service/MT5Service.Overview.md).** Folosește metodele cu tipuri explicite când gestionezi în aplicație calculul volumului și ajustarea valorilor.
- **Control la nivel de protocol → [MT5Account](../MT5Account/MT5Account.Master.Overview.md).** Lucrează direct cu structurile protobuf și fluxurile gRPC.

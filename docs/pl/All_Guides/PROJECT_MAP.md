# 🗺️ Mapa projektu PyMT5

> Cały projekt jako jedno opisane drzewo, z linkami. **Linki prowadzą do *przeglądów* sekcji, nigdy do stron pojedynczych metod** — otwórz przegląd, aby zagłębić się w jego metody.

---

## 🧱 Trzy warstwy

PyMT5 jest zbudowany z trzech rozdzielonych warstw. Twój kod może wejść na dowolnym poziomie.

| Warstwa | Źródło | Co robi | Przegląd |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Udogodnienia na szczycie Service: dobór wielkości wg ryzyka, normalizacja ceny/wolumenu, helpery przesunięć w punktach, wsadowe zamykanie/anulowanie. | [Przegląd MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Typowana fasada: czyste sygnatury zwracające gotowe dane Pythona (bez surowego proto). To, czego używa większość kodu. | [Przegląd MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | Niskopoziomowy gRPC: żądanie/odpowiedź proto, połączenie/sesja, automatyczne ponowne łączenie, streaming. Wszystko inne jest na nim zbudowane. | [Przegląd MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Twój kod  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  brama MetaRPC → terminal MT5
```

---

## 🌳 Drzewo repozytorium

- **`PyMT5/`** — katalog główny repozytorium (projekt z przykładami/demo; sam SDK to importowalny pakiet `pymt5`)
  - **`src/pymt5/`** — pakiet, który importujesz (`import`)
    - `mt5_service.py` — źródło **warstwy 2** → [Przegląd MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — źródło **warstwy 3** → [Przegląd MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — niskopoziomowa warstwa gRPC
    - `mt5_account.py` — źródło **warstwy 1** → [Przegląd MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, helpery połączenia i ponawiania
    - `*_pb2.py` / `*_pb2_grpc.py` — wygenerowane stuby gRPC / protobuf (surowy kontrakt)
  - **`examples/`** — uruchamialne dema (numerowane menu), uruchamiane z `main.py`
    - `main.py` — interaktywne menu / uruchamiacz CLI → [Pierwsze kroki](GETTING_STARTED.md)
    - **`0_common/`** — współdzielone helpery (`demo_helpers.py`, `progress_bar.py`) + `settings.json` (twoje dane logowania MT5) · inspektor protobuf (16) → [Inspektor Protobuf](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [Przegląd MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [Przegląd MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [Przegląd MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Przegląd Strategies](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [Sandbox UserCode](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — ta witryna dokumentacji (zobacz mapę poniżej)
  - **`tests/`** — testy jednostkowe
  - `mkdocs.yml` — konfiguracja witryny dokumentacji · `.github/workflows/` — CI

---

## 📚 Drzewo dokumentacji

- **`docs/`**
  - [Strona główna](../index.md) — strona powitalna
  - **`All_Guides/`** — przewodniki (Pierwsze kroki, Twój pierwszy projekt, Słownik, Sync vs Async, Streaming gRPC, ENUMy, Kody zwrotne, …); przeglądaj je w lewej nawigacji lub w [witrynie dokumentacji](https://metarpc.github.io/PyMT5/)
  - **`MT5Account/`** — dokumentacja niskopoziomowego gRPC → [przegląd](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(strony poszczególnych metod wewnątrz)*
  - **`MT5Service/`** — dokumentacja typowanej fasady → [przegląd](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(strony poszczególnych metod wewnątrz)*
  - **`MT5Sugar/`** — dokumentacja wygodnego API → [przegląd](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(strony poszczególnych metod wewnątrz)*
  - **`Strategies/`** — pięć orkiestratorów → [przegląd](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(strony poszczególnych strategii wewnątrz)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — zasoby i motyw

> Foldery `MT5Account/`, `MT5Service/`, `MT5Sugar/` i `Strategies/` zawierają strony poszczególnych metod / strategii. Z założenia ta mapa linkuje tylko ich **przeglądy** — każdy przegląd jest indeksem do własnych stron szczegółowych.

---

## 🎯 Której warstwy użyć?

- **Większość aplikacji tradingowych → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** Dobór wielkości wg ryzyka i automatyczna normalizacja chronią cię przed odrzuceniami off-quote i nieprawidłowego wolumenu.
- **Niestandardowa realizacja → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** Typowane wywołania, gdy samodzielnie zarządzasz doborem wielkości/normalizacją.
- **Kontrola na poziomie protokołu → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** Surowe struktury proto i strumienie.

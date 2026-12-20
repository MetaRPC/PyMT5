# 🗺️ Χάρτης του έργου PyMT5

> Ολόκληρο το έργο ως ένα σχολιασμένο δέντρο, με συνδέσμους. **Οι σύνδεσμοι οδηγούν σε *επισκοπήσεις* ενοτήτων, ποτέ σε μεμονωμένες σελίδες μεθόδων** — ανοίξτε μια επισκόπηση για να εμβαθύνετε στις μεθόδους της.

---

## 🧱 Τα τρία επίπεδα

Το PyMT5 είναι χτισμένο σε τρία αποσυζευγμένα επίπεδα. Ο κώδικάς σας μπορεί να εισέλθει σε οποιοδήποτε επίπεδο.

| Επίπεδο | Πηγή | Τι κάνει | Επισκόπηση |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Ευκολίες πάνω από το Service: υπολογισμός μεγέθους βάσει κινδύνου, κανονικοποίηση τιμής/όγκου, βοηθητικά για μετατόπιση σε points, μαζικό κλείσιμο/ακύρωση. | [Επισκόπηση MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Τυποποιημένη facade: καθαρές signatures που επιστρέφουν έτοιμα δεδομένα Python (χωρίς raw proto). Αυτό που χρησιμοποιεί ο περισσότερος κώδικας. | [Επισκόπηση MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | gRPC χαμηλού επιπέδου: proto request/reply, connect/session, αυτόματη επανασύνδεση, streaming. Όλα τα υπόλοιπα χτίζονται πάνω σε αυτό. | [Επισκόπηση MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Your code  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → MT5 terminal
```

---

## 🌳 Δέντρο αποθετηρίου

- **`PyMT5/`** — ρίζα του αποθετηρίου (έργο με παραδείγματα/demo· το ίδιο το SDK είναι το εισαγώγιμο πακέτο `pymt5`)
  - **`src/pymt5/`** — το πακέτο που κάνετε `import`
    - `mt5_service.py` — πηγή του **Επιπέδου 2** → [Επισκόπηση MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — πηγή του **Επιπέδου 3** → [Επισκόπηση MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — επίπεδο gRPC χαμηλού επιπέδου
    - `mt5_account.py` — πηγή του **Επιπέδου 1** → [Επισκόπηση MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, βοηθητικά σύνδεσης & επανάληψης
    - `*_pb2.py` / `*_pb2_grpc.py` — παραγόμενα gRPC / protobuf stubs (το raw συμβόλαιο)
  - **`examples/`** — εκτελέσιμα demos (το αριθμημένο μενού), που εκκινούνται από το `main.py`
    - `main.py` — διαδραστικό μενού / εκτελεστής CLI → [Getting Started](GETTING_STARTED.md)
    - **`0_common/`** — κοινά βοηθητικά (`demo_helpers.py`, `progress_bar.py`) + `settings.json` (τα διαπιστευτήριά σας MT5) · protobuf inspector (16) → [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [Επισκόπηση MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [Επισκόπηση MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [Επισκόπηση MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Επισκόπηση Strategies](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode Sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — αυτός ο ιστότοπος τεκμηρίωσης (δείτε τον χάρτη παρακάτω)
  - **`tests/`** — unit tests
  - `mkdocs.yml` — ρύθμιση του ιστότοπου τεκμηρίωσης · `.github/workflows/` — CI

---

## 📚 Δέντρο τεκμηρίωσης

- **`docs/`**
  - [Home](../index.md) — αρχική σελίδα
  - **`All_Guides/`** — οι οδηγοί (Getting Started, Your First Project, Glossary, Sync vs Async, gRPC Streaming, ENUMs, Return Codes, …)· περιηγηθείτε σε αυτούς στην αριστερή πλοήγηση ή στον [ιστότοπο τεκμηρίωσης](https://metarpc.github.io/PyMT5/)
  - **`MT5Account/`** — τεκμηρίωση gRPC χαμηλού επιπέδου → [επισκόπηση](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(σελίδες ανά μέθοδο μέσα)*
  - **`MT5Service/`** — τεκμηρίωση τυποποιημένης facade → [επισκόπηση](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(σελίδες ανά μέθοδο μέσα)*
  - **`MT5Sugar/`** — τεκμηρίωση API ευκολιών → [επισκόπηση](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(σελίδες ανά μέθοδο μέσα)*
  - **`Strategies/`** — οι πέντε orchestrators → [επισκόπηση](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(σελίδες ανά στρατηγική μέσα)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — πόροι & θέμα

> Οι φάκελοι `MT5Account/`, `MT5Service/`, `MT5Sugar/` και `Strategies/` περιέχουν σελίδες ανά μέθοδο / ανά στρατηγική. Σχεδιαστικά, αυτός ο χάρτης συνδέει μόνο τις **επισκοπήσεις** τους — κάθε επισκόπηση είναι το ευρετήριο προς τις δικές της σελίδες λεπτομερειών.

---

## 🎯 Ποιο επίπεδο να χρησιμοποιήσετε;

- **Οι περισσότερες εφαρμογές trading → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** Ο υπολογισμός μεγέθους βάσει κινδύνου και η αυτόματη κανονικοποίηση σάς προστατεύουν από απορρίψεις off-quote και μη έγκυρου όγκου.
- **Προσαρμοσμένη εκτέλεση → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** Τυποποιημένες κλήσεις όταν διαχειρίζεστε μόνοι σας τον υπολογισμό μεγέθους/κανονικοποίηση.
- **Έλεγχος σε επίπεδο πρωτοκόλλου → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** Raw δομές proto και streams.

# Ξεκινώντας με το PyMT5

> **Γρήγορη εγκατάσταση & επισκόπηση** - Αρχίστε να αυτοματοποιείτε το trading σας με το PyMT5 (Python για MetaTrader 5) μέσα σε λεπτά.

---

## 🎯 Τι είναι το PyMT5;

Το **PyMT5** είναι μια βιομηχανικού επιπέδου, type-safe βιβλιοθήκη client σε Python για αλληλεπίδραση με terminals **MetaTrader 5** μέσω υψηλών επιδόσεων **gRPC**. Εξαλείφει τους περίπλοκους C++ DLL wrappers και προσφέρει άμεσο, αξιόπιστο προγραμματιστικό trading.

Είναι οργανωμένο σε **τρία επίπεδα** που μπορείτε να συνδυάζετε ελεύθερα:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — raw gRPC, protobuf in/out, πλήρης έλεγχος.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — τυποποιημένα αντικείμενα, απλά ορίσματα.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — βοηθητικά μίας γραμμής.

Δείτε τον [Χάρτη του έργου](PROJECT_MAP.md) για το πώς ταιριάζουν μεταξύ τους.

### 🌟 Βασικά πλεονεκτήματα

-  **Υψηλή απόδοση (throughput)**: Εγγενές gRPC streaming για price ticks και εκτέλεση συναλλαγών σε κλάσμα του χιλιοστού του δευτερολέπτου.
-  **Αρχιτεκτονική τριών επιπέδων**: gRPC χαμηλού επιπέδου (`MT5Account`), τυποποιημένες μέθοδοι wrapper (`MT5Service`), και ευκολίες υψηλού επιπέδου (`MT5Sugar`).
-  **Ανθεκτική σύνδεση**: Αυτόματη επανασύνδεση, exponential backoff, και διαφανής αποκατάσταση του channel.
-  **Πλήρης κάλυψη**: Ολόκληρο το API του terminal MT5 — λογαριασμός, δεδομένα αγοράς, trading, και streaming σε πραγματικό χρόνο — και στα τρία επίπεδα.

---

## 📦 Εγκατάσταση & λήψεις

Δύο τρόποι να χρησιμοποιήσετε το PyMT5 — πάρτε **το έτοιμο έργο μας**, ή πάρτε **μόνο τα protobuf stubs** και χτίστε τον δικό σας client.

### 1 · Πάρτε το έργο μας (συνιστάται)

Το ολοκληρωμένο πράγμα που φτιάξαμε: τα τρία επίπεδα (`MT5Sugar` / `MT5Service` / `MT5Account`), τους τυποποιημένους wrappers, και τα παραγόμενα stubs — όλα συνδεδεμένα μεταξύ τους. Το τριεπίπεδο SDK έρχεται **μαζί με το αποθετήριο**, οπότε κλωνοποιήστε το και εγκαταστήστε τον client χαμηλού επιπέδου από το `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # εγκαθιστά το MetaRpcMT5 (MT5Account + protobuf stubs)
python examples/read_account.py     # πρώτη εκτέλεση μόνο για ανάγνωση
```

Αυτό σάς δίνει το `MT5Account` (χαμηλού επιπέδου) από το εγκατεστημένο πακέτο `MetaRpcMT5`, **καθώς και** τα `MT5Service` και `MT5Sugar` (τα μεσαία/υψηλά επίπεδα στο `src/pymt5/`) και τα εκτελέσιμα `examples/`.

> 🎓 **Νέος εδώ; Ξεκινήστε με το πλήρες repo (το `git clone` παραπάνω).** Είναι ο καλύτερος τρόπος εισόδου: έχετε και τα **τρία επίπεδα** δίπλα δίπλα (`MT5Account` → `MT5Service` → `MT5Sugar`) και έτοιμα **παραδείγματα γραμμένα πάνω σε καθένα** από αυτά που μπορείτε να εκτελέσετε και να διαβάσετε. Μάθετε το SDK έτσι πρώτα — μόνο αφού νιώσετε άνετα θα πρέπει να σκεφτείτε να χτίσετε το δικό σας από τα raw protos (επιλογή 2 παρακάτω).

> Και οι δύο γραφές import λειτουργούν: `from MetaRpcMT5 import MT5Account` και `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Πάρτε μόνο τα protos και χτίστε το μόνοι σας (raw gRPC)

**Για προχωρημένη χρήση — αφού γνωρίζετε το SDK.** Παραλείψτε τα επίπεδά μας και μιλήστε στο gateway απευθείας από τα παραγόμενα stubs. Τα stubs έρχονται στον φάκελο **`package/MetaRpcMT5/`** (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py`, και τους helpers).

**Κατεβάστε μόνο τον φάκελο `package/`** (όχι ολόκληρο το repo) — για παράδειγμα:

```bash
# A) το γρηγορότερο — πάρτε μόνο τον υποφάκελο (χωρίς ιστορικό git)
npx degit MetaRPC/PyMT5/package package

# B) καθαρό git — sparse-checkout μόνο του package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

Στη συνέχεια εγκαταστήστε το runtime gRPC + protobuf δίπλα του:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

Οι raw πηγές **`.proto`** (για επαναδημιουργία των stubs για άλλη γλώσσα ή έκδοση) βρίσκονται στον **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*.

> ⚠️ **Τα stubs δεν είναι αυτόνομα — πάρτε ολόκληρο τον φάκελο `package/MetaRpcMT5/`, όχι μεμονωμένα αρχεία.** Κάθε `*_pb2.py` κάνει cross-import στα αδέρφια του και στον υποφάκελο `helpers/`. Αυτή η διαδρομή σάς δίνει **raw gRPC χωρίς το 3-layer SDK** — δείτε τον [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 API Key & έλεγχος ταυτότητας

Η σύνδεση στα production endpoints του MetaRPC (`mt5.mrpc.pro:443`) απαιτεί ένα API key:

1. **Εγγραφή**: Δημιουργήστε έναν λογαριασμό δωρεάν στο [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. **Δημιουργία API Key**: Στον πίνακα ελέγχου του MetaRPC Portal στο [https://mrpc.pro/my](https://mrpc.pro/my), πηγαίνετε στο **API Keys** για να δημιουργήσετε και να αντιγράψετε το προσωπικό σας API token.
3. **Ρύθμιση σύνδεσης**: Περάστε το API key / token σας μαζί με τη διεύθυνση του server (`mt5.mrpc.pro:443`) στις ρυθμίσεις σύνδεσής σας — ή ορίστε τη μεταβλητή περιβάλλοντος `MRPC_API_KEY` αντί να το κωδικοποιήσετε απευθείας στον κώδικα.

> 💡 **`TRIAL` / χωρίς key.** Δεν έχετε ακόμη λογαριασμό; Περάστε την κυριολεκτική τιμή `TRIAL` ως key για να συνδεθείτε για μια πρώτη ματιά. Το δικό σας key — δωρεάν από την εγγραφή — είναι για κανονική χρήση.

Θα χρειαστείτε επίσης έναν **demo** λογαριασμό MT5 (login / password / server, π.χ. `MetaQuotes-Demo`) — δείτε το [MT5 for Beginners](MT5_For_Beginners.md) για να δημιουργήσετε έναν (με ένα κλικ για $1, ή δωρεάν μέσω του terminal MT5).

### 🆔 Το Session ID είναι αυτόματο

Ποτέ δεν καλείτε `GetId` ούτε παρέχετε ένα header `id`. Στο `Connect` / `ConnectEx` ο server παράγει ένα GUID session του terminal (`terminalInstanceGuid`) και το SDK το επισυνάπτει — μαζί με το `APIKey` σας — σε κάθε επόμενο request και stream αυτόματα.

---

## 🔌 Σύνδεση & ανάγνωση του λογαριασμού

Ο client χαμηλού επιπέδου είναι το μόνο που χρειάζεστε για να συνδεθείτε και να διαβάσετε:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"Υπόλοιπο: {summary.account_balance}, Equity: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 Μια πρώτη συναλλαγή (demo)

Τυλίξτε τον λογαριασμό σε **Sugar** για trading μίας γραμμής στον demo λογαριασμό σας:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # μικροσκοπική demo θέση
print("άνοιξε #", ticket)
await sugar.close_position(ticket)
```

Τα βοηθητικά trading πετούν exception σε απόρριψη από τον broker — τυλίξτε τα σε `try/except`. Δείτε [Return Codes & το μοντέλο σφαλμάτων](RETURN_CODES_REFERENCE.md).

---

## 🪜 Κατεβαίνοντας ένα επίπεδο

Το Sugar τυλίγει το Service, και το Service τυλίγει το Account — καταφύγετε σε ένα χαμηλότερο επίπεδο όποτε χρειάζεστε κάτι που το ανώτερο δεν εκθέτει:

```python
service = sugar.service          # MT5Service — τυποποιημένα αντικείμενα
account = service.get_account()  # MT5Account — raw protobuf

quote = await service.get_symbol_tick("EURUSD")   # τυποποιημένο tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # raw protobuf *Data
```

---

## 🗺️ Οδικός χάρτης τεκμηρίωσης

Για να αξιοποιήσετε στο έπακρο το PyMT5, ακολουθήστε αυτή την προτεινόμενη σειρά ανάγνωσης:

1.  **[Your First Project](Your_First_Project.md)** - Χτίστε και εκτελέστε ένα λειτουργικό έργο σε 10 λεπτά.
2.  **[Project Map](PROJECT_MAP.md)** - Κατανοήστε τα 3 αρχιτεκτονικά επίπεδα και τη ροή αλληλεπίδρασης.
3.  **[Glossary](GLOSSARY.md)** - Βασική ορολογία MetaTrader 5 και αλγοριθμικού trading.
4.  **[MT5 for Beginners](MT5_For_Beginners.md)** - Βήμα προς βήμα εγκατάσταση του terminal και οδηγός demo λογαριασμού.
5.  **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)** - Εγγραφείτε σε ticks, συναλλαγές, DOM, και ενημερώσεις θέσεων.
6.  **[Return Codes](RETURN_CODES_REFERENCE.md)** - Πλήρης αναφορά των return codes του broker και του gateway.
7.  **[SDK Ecosystem](SDK_Ecosystem.md)** - Πώς το PyMT5 συνδυάζεται με το **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) για να αντικατοπτρίζει συναλλαγές σε πολλούς λογαριασμούς.

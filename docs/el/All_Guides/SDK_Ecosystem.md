# Η οικογένεια SDK της MetaRPC

> Πού βρίσκεται το PyMT5 — και πώς συνδυάζεται με το **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) για να αντικατοπτρίζει μια στρατηγική σε πολλούς λογαριασμούς.

Η MetaRPC προσφέρει δύο οικογένειες SDK. Μοιράζονται το **ίδιο owner API key**, το **ίδιο transport gRPC-over-TLS** προς το `*.mrpc.pro`, το ίδιο portal [mrpc.pro](https://mrpc.pro/explorer/mt5-client) και την ίδια demo διαδικασία onboarding — αλλά κάνουν διαφορετικές δουλειές.

| Οικογένεια | Δουλειά | Endpoint | SDKs |
| ------ | --- | -------- | ---- |
| **Terminal SDKs** | λειτουργούν **έναν** λογαριασμό trading — σύνδεση, ανάγνωση, συναλλαγή, stream | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ παραλλαγές MT4) |
| **Copier SDKs** | αντικατοπτρίζουν συναλλαγές **μεταξύ** λογαριασμών (master → followers) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**Το PyMT5 είναι ένα Terminal SDK.** Όταν θέλετε να *αναπαράγετε* ό,τι συμβαίνει σε έναν λογαριασμό προς άλλους, καταφύγετε στο **Copier** SDK — στην Python αυτό είναι το **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`).

---

## Πώς σχετίζονται το PyMT5 και το PyCopier

|  | **PyMT5** (αυτό το SDK) | **PyCopier** |
| --- | --- | --- |
| Εμβέλεια | ένας λογαριασμός | ένα **ζεύγος** master → follower |
| Κάνει | `quick_connect`, τιμές, `buy_market_with_sltp`, streams | `start` · `list` · `pause` · `remove` ενός copier |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| Σκέφτεται σε | ticks, θέσεις, εντολές | υπολογισμό μεγέθους βάσει κινδύνου, pause/resume, copy logs |
| Στυλ | **async** (`await`) | **async** (`await`) |

**Με μία πρόταση:** το PyMT5 είναι εκεί όπου οι συναλλαγές *παράγονται και παρατηρούνται* σε έναν λογαριασμό· το PyCopier είναι ο τρόπος που *διανέμονται* στους followers.

Και τα δύο είναι `asyncio`-native, οπότε εντάσσονται στο ίδιο event loop — μπορείτε να οδηγείτε τον master με το PyMT5 και να ανοίγετε έναν copier με το PyCopier από το ίδιο `async def main()`.

---

## Πώς ο copier συνδέει τους λογαριασμούς

Ένας copier εγγράφει **δύο** λογαριασμούς — έναν `master` και έναν `slave` — καθένας περιγραφόμενος από ένα `pycopier.Account`:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Πεδίο | Σημασία |
| ----- | ------- |
| `type` | διαδρομή λογαριασμού — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker), καθώς και παραλλαγές `*_MTAPI` / `*_MRPC`. Το deployment πρέπει να έχει ενεργοποιημένη τη διαδρομή. |
| `user` | login (int) |
| `password` | password του λογαριασμού |
| `server` | server / cluster του broker |
| `id` | id συνδεδεμένου terminal/session — **απαιτείται μόνο για `CT` / `TL`**· για MT5 αφήστε το κενό και ο copier συνδέεται με τα διαπιστευτήρια. Διατηρήστε την ακριβή μορφή του αν περάσετε κάποιο. |

> Δεν υπάρχει **βοηθητικό GUID-bridge** στο PyCopier (σε αντίθεση με κάποια αδελφά SDKs). Για MT4/MT5 ο copier συνδέει ο ίδιος τον master και τον slave από τα `user` / `password` / `server` — **δεν** του δίνετε ένα session handle του PyMT5.

---

## Εγκατάσταση του PyCopier

Το PyCopier είναι εγκατάσταση **από πηγαίο κώδικα** (χωρίς ξεχωριστή λήψη runtime), Python **3.10+**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

Στη συνέχεια:

```python
from pycopier import CopierService, StartRequest, Account
```

### Το owner key (`user_key`)

Ο copier πραγματοποιεί έλεγχο ταυτότητας με το **owner API key** σας, που περνιέται ως `user_key` (αποστέλλεται ως το header gRPC metadata `apikey`):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- Το `manager_key` είναι προαιρετικό και από προεπιλογή παίρνει την τιμή του `user_key`.
- **Το `TRIAL` δεν γίνεται δεκτό** από τον copier — χρειάζεται ένα πραγματικό owner key (εκτυπώσιμο ASCII, χωρίς κενά). Το `CopierService.start` με key TRIAL/κενό πετά ένα `ValueError`, όχι μια απάντηση `ok=False`.

---

## Από άκρη σε άκρη: εκτέλεση στρατηγικής στον master, αναπαραγωγή σε έναν follower

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # owner key — το TRIAL ΔΕΝ γίνεται δεκτό από τον copier

async def main():
    # 1 · Λειτουργία του λογαριασμού MASTER με PyMT5 (Terminal SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... παραγωγή/παρατήρηση συναλλαγών στον master ως συνήθως, π.χ.:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · Εκκίνηση copier: MASTER -> FOLLOWER (PyCopier, στο copy.mrpc.pro)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # ή "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # δεκαδικό STRING — lots ή πολλαπλασιαστής
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"αποτυχία εκκίνησης copier: {rep.error}")
    print(f"copier #{rep.copier_id} εκτελείται")

    # 3 · Διαχείρισή του
    await svc.pause(rep.copier_id, True)    # pause
    await svc.pause(rep.copier_id, False)   # resume (δεν υπάρχει ξεχωριστό resume() — pause(id, False))
    # await svc.remove(rep.copier_id)       # κατάργηση
    await svc.close()

asyncio.run(main())
```

### Το ίδιο με τον fluent builder (`CopierSugar`)

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # ή .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## Οι βασικές λειτουργίες του copier

Όλες οι μέθοδοι είναι **async** και επιστρέφουν απλά αντικείμενα απάντησης:

| Κλήση | Επιστρέφει | Σημειώσεις |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | ξεκινά την αντιγραφή master → slave· timeout ~180 s |
| `await svc.list()` | `ListReply(ok, copiers, error)` | κάθε `CopierSummary` έχει `id`, master/slave `type`/`user`/`server`, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` κάνει pause, `paused=False` κάνει resume |
| `await svc.remove(copier_id)` | `SimpleReply` | καταργεί τον copier |
| `async for log in svc.stream_trade_logs(copier_id)` | stream `TradeLog` | ζωντανά συμβάντα αντιγραφής |
| `await svc.close()` | — | κλείνει το channel του client |

### Υπολογισμός μεγέθους βάσει κινδύνου (`risk_type`)

| `risk_type` | τι σημαίνει το `risk_value` |
| ----------- | ------------------ |
| `LotMultiplier` (προεπιλογή) | πολλαπλασιάζει το lot του master με αυτόν τον συντελεστή |
| `FixedLot` | ανοίγει πάντα τόσα lots στον follower |
| `FixedBalanceMultiplier` | κλιμακώνει κατά την αναλογία υπολοίπου (ορίστε το `fixed_master_balance` ως παρονομαστή) |

(Υπάρχουν δύο ακόμη πολιτικές υπολογισμού μεγέθους αλλά δεν τεκμηριώνονται εδώ.)

---

## Παγίδες

- **Τα `start` / `list` / `pause` / `remove` μετατρέπουν τα σφάλματα gRPC σε απαντήσεις `ok=False`**· τα σφάλματα *ρύθμισης* (λανθασμένο/κενό/TRIAL key) πετούν exceptions αντ' αυτού — χειριστείτε και τα δύο.
- **Η απόρριψη του client δεν σταματά έναν copier στην πλευρά του server.** Καλέστε `remove()` για να καταργήσετε πραγματικά έναν· το `close()` κλείνει μόνο το τοπικό σας channel.
- **Η χρέωση μπορεί να μπλοκάρει ένα resume** — ένα `pause(id, False)` μπορεί να επιστρέψει με `ok=False` και ένα `pause_reason`.
- Το wrapper εκθέτει τις **βασικές** διαδρομές (`start` / `list` / `pause` / `remove` + trade-log stream), όχι κάθε REST διαδρομή που έχει η υπηρεσία.

---

### Δείτε επίσης

- **[PyCopier στο GitHub](https://github.com/MetaRPC/PyCopier)** — πηγαίος κώδικας, παραδείγματα (`examples/list.py`, `examples/sizing_preview.py`), και αναφορά.
- [Getting Started](./GETTING_STARTED.md) · [Your First Project](./Your_First_Project.md) — η πλευρά του PyMT5 (Terminal SDK).
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — το owner key σας και τα raw protos.

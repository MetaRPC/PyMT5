# គ្រួសារ SDK របស់ MetaRPC

> PyMT5 ស្ថិតនៅទីណា — និងរបៀបវាដំណើរការជាមួយ **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) ដើម្បីចម្លងយុទ្ធសាស្ត្រឆ្លងគណនី។

MetaRPC មានគ្រួសារ SDK ពីរ។ ពួកវាប្រើ **សោ API ម្ចាស់ដូចគ្នា**, **ការដឹកជញ្ជូន gRPC-over-TLS ដូចគ្នា** ទៅ `*.mrpc.pro`, ផ្ទាំង [mrpc.pro](https://mrpc.pro/explorer/mt5-client) ដូចគ្នា និងការចាប់ផ្តើម demo ដូចគ្នា — ប៉ុន្តែធ្វើការងារខុសគ្នា។

| គ្រួសារ | ការងារ | Endpoint | SDK |
| ------ | --- | -------- | ---- |
| **Terminal SDK** | ដំណើរការ **គណនីជួញមួយ** — ភ្ជាប់, អាន, ជួញ, stream | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ កំណែ MT4) |
| **Copier SDK** | ចម្លងពាណិជ្ជកម្ម **រវាង** គណនី (master → follower) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5 គឺជា Terminal SDK។** នៅពេលអ្នកចង់ *ចម្លង* អ្វីដែលកើតឡើងលើគណនីមួយទៅគណនីផ្សេង សូមប្រើ **Copier** SDK — ក្នុង Python នោះគឺ **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`)។

---

## PyMT5 និង PyCopier ទាក់ទងគ្នាយ៉ាងណា

|  | **PyMT5** (SDK នេះ) | **PyCopier** |
| --- | --- | --- |
| វិសាលភាព | គណនីមួយ | **គូ** master → follower |
| ធ្វើ | `quick_connect`, តម្លៃ, `buy_market_with_sltp`, stream | `start` · `list` · `pause` · `remove` copier |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| ផ្តោតលើ | tick, ទីតាំង, ពាក្យបញ្ជា | ទំហំហានិភ័យ, ផ្អាក/បន្ត, កំណត់ហេតុចម្លង |
| រចនាប័ទ្ម | **async** (`await`) | **async** (`await`) |

**មួយប្រយោគ៖** PyMT5 ជាកន្លែងដែលពាណិជ្ជកម្មត្រូវបាន *បង្កើត និងមើល* លើគណនី។ PyCopier ជារបៀបដែលពួកវាត្រូវបាន *ចែកចាយ* ទៅ follower។

ទាំងពីរជា `asyncio` ពីកំណើត ដូច្នេះចូលក្នុង event loop តែមួយ — អ្នកអាចបើក master ដោយ PyMT5 និងបើក copier ដោយ PyCopier ពី `async def main()` តែមួយ។

---

## Copier ភ្ជាប់គណនីយ៉ាងណា

Copier ចុះឈ្មោះ **គណនីពីរ** — `master` និង `slave` — នីមួយៗពិពណ៌នាដោយ `pycopier.Account`៖

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| វាល | អត្ថន័យ |
| ----- | ------- |
| `type` | ផ្លូវគណនី — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker) បូកកំណែ `*_MTAPI` / `*_MRPC`។ ការដាក់ពង្រាយត្រូវបើកផ្លូវនោះ។ |
| `user` | login (int) |
| `password` | ពាក្យសម្ងាត់គណនី |
| `server` | ម៉ាស៊ីនមេ / cluster របស់ broker |
| `id` | លេខសម្គាល់ terminal/សម័យដែលបានភ្ជាប់ — **ចាំបាច់តែសម្រាប់ `CT` / `TL`**។ សម្រាប់ MT5 ទុកទទេ ហើយ copier ភ្ជាប់តាមព័ត៌មានចូល។ បើបញ្ជូន សូមរក្សាទម្រង់ពិតប្រាកដ។ |

> ក្នុង PyCopier **គ្មានជំនួយភ្ជាប់ GUID** ទេ (ខុសពី SDK ផ្សេងក្នុងគ្រួសារខ្លះ)។ សម្រាប់ MT4/MT5 copier ភ្ជាប់ master និង slave ដោយខ្លួនឯងពី `user` / `password` / `server` — អ្នក **មិន** ប្រគល់ handle សម័យ PyMT5 ឱ្យវាទេ។

---

## ដំឡើង PyCopier

PyCopier ដំឡើង **ពីប្រភព** (គ្មានទាញយក runtime ដាច់ដោយឡែក) Python **3.10+**៖

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

បន្ទាប់មក៖

```python
from pycopier import CopierService, StartRequest, Account
```

### សោម្ចាស់ (`user_key`)

Copier ផ្ទៀងផ្ទាត់ដោយ **សោ API ម្ចាស់** របស់អ្នក បញ្ជូនជា `user_key` (ផ្ញើជា header metadata gRPC `apikey`)៖

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` ជាជម្រើស ហើយលំនាំដើមស្មើ `user_key`។
- **`TRIAL` មិនត្រូវបានទទួល** ដោយ copier — វាត្រូវការសោម្ចាស់ពិត (ASCII ដែលបោះពុម្ពបាន គ្មានចន្លោះ)។ `CopierService.start` លើសោ TRIAL/ទទេ បោះ `ValueError` មិនមែនចម្លើយ `ok=False` ទេ។

---

## ពីដើមដល់ចប់៖ រត់យុទ្ធសាស្ត្រលើ master ចម្លងទៅ follower

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # owner key — TRIAL is NOT accepted by the copier

async def main():
    # 1 · Operate the MASTER account with PyMT5 (Terminal SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... produce/observe trades on the master as usual, e.g.:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · Start a copier: MASTER -> FOLLOWER (PyCopier, on copy.mrpc.pro)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # or "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # decimal STRING — lots or multiplier
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"copier start failed: {rep.error}")
    print(f"copier #{rep.copier_id} running")

    # 3 · Manage it
    await svc.pause(rep.copier_id, True)    # pause
    await svc.pause(rep.copier_id, False)   # resume (there is no separate resume() — pause(id, False))
    # await svc.remove(rep.copier_id)       # tear down
    await svc.close()

asyncio.run(main())
```

### រឿងដូចគ្នាជាមួយ builder (`CopierSugar`)

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # or .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## ប្រតិបត្តិការស្នូលរបស់ copier

វិធីទាំងអស់ជា **async** ហើយត្រឡប់វត្ថុចម្លើយសាមញ្ញ៖

| ការហៅ | ត្រឡប់ | កំណត់សម្គាល់ |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | ចាប់ផ្តើមចម្លង master → slave។ timeout ~180 វិនាទី |
| `await svc.list()` | `ListReply(ok, copiers, error)` | `CopierSummary` នីមួយៗមាន `id`, `type`/`user`/`server` របស់ master/slave, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` ផ្អាក, `paused=False` បន្ត |
| `await svc.remove(copier_id)` | `SimpleReply` | លុប copier |
| `async for log in svc.stream_trade_logs(copier_id)` | stream `TradeLog` | ព្រឹត្តិការណ៍ចម្លងផ្ទាល់ |
| `await svc.close()` | — | បិទ channel របស់ client |

### ទំហំហានិភ័យ (`risk_type`)

| `risk_type` | `risk_value` មានន័យ |
| ----------- | ------------------ |
| `LotMultiplier` (លំនាំដើម) | គុណ lot របស់ master ដោយមេគុណនេះ |
| `FixedLot` | បើកចំនួន lot នេះជានិច្ចលើ follower |
| `FixedBalanceMultiplier` | មាត្រដ្ឋានតាមសមាមាត្រសមតុល្យ (កំណត់ `fixed_master_balance` ជាភាគបែង) |

(មានគោលនយោបាយទំហំពីរទៀត ប៉ុន្តែមិនមានឯកសារនៅទីនេះទេ។)

---

## ចំណុចងាយច្រឡំ

- **`start` / `list` / `pause` / `remove` ប្រែកំហុស gRPC ទៅជាចម្លើយ `ok=False`**។ កំហុស *ការកំណត់* (សោខុស/ទទេ/TRIAL) បោះ exception ជំនួស — ដោះស្រាយទាំងពីរ។
- **ការបោះបង់ client មិនបញ្ឈប់ copier នៅខាងម៉ាស៊ីនមេទេ។** ហៅ `remove()` ដើម្បីរុះពិតប្រាកដ។ `close()` បិទតែ channel ក្នុងមូលដ្ឋាន។
- **ការគិតថ្លៃអាចធ្វើឱ្យបន្តមិនបាន** — `pause(id, False)` អាចត្រឡប់ `ok=False` ជាមួយ `pause_reason`។
- Wrapper បង្ហាញផ្លូវ **ស្នូល** (`start` / `list` / `pause` / `remove` + stream កំណត់ហេតុពាណិជ្ជកម្ម) មិនមែនរាល់ផ្លូវ REST របស់សេវាទេ។

---

### មើលផងដែរ

- **[PyCopier លើ GitHub](https://github.com/MetaRPC/PyCopier)** — ប្រភព, ឧទាហរណ៍ (`examples/list.py`, `examples/sizing_preview.py`) និងឯកសារយោង។
- [ចាប់ផ្តើម](./GETTING_STARTED.md) · [គម្រោងដំបូងរបស់អ្នក](./Your_First_Project.md) — ផ្នែក PyMT5 (Terminal SDK)។
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — សោម្ចាស់ និង proto ឆៅ។

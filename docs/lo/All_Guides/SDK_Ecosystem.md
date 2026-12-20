# ຄອບຄົວ SDK ຂອງ MetaRPC

> ບົດບາດຂອງ PyMT5 ແລະ ວິທີໃຊ້ຮ່ວມກັບ **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) ເພື່ອຄັດລອກ strategy ຂ້າມບັນຊີ.

MetaRPC ມີ SDK ສອງກຸ່ມ. ທັງສອງໃຊ້ **owner API key ດຽວກັນ**, **gRPC-over-TLS transport ດຽວກັນ** ໄປຫາ `*.mrpc.pro`, ໃຊ້ portal [mrpc.pro](https://mrpc.pro/explorer/mt5-client) ແລະ ຂັ້ນຕອນເລີ່ມໃຊ້ demo ຄືກັນ ແຕ່ມີໜ້າທີ່ຕ່າງກັນ.

| ກຸ່ມ | ໜ້າທີ່ | Endpoint | SDKs |
| ------ | --- | -------- | ---- |
| **Terminal SDKs** | ຈັດການບັນຊີຊື້ຂາຍ **ໜຶ່ງບັນຊີ** ເຊື່ອມຕໍ່, ອ່ານຂໍ້ມູນ, ຊື້ຂາຍ ແລະ ຮັບ stream | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ MT4 variants) |
| **Copier SDKs** | ຄັດລອກ trades **ລະຫວ່າງ** ບັນຊີ (master → followers) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5 ແມ່ນ Terminal SDK.** ຖ້າຕ້ອງການ *ຄັດລອກ* ການຊື້ຂາຍຈາກບັນຊີໜຶ່ງໄປຫາບັນຊີອື່ນ ໃຫ້ໃຊ້ **Copier** SDK. ສຳລັບ Python ແມ່ນ **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`).

---

## PyMT5 ແລະ PyCopier ເຮັດວຽກຮ່ວມກັນແນວໃດ

|  | **PyMT5** (SDK ນີ້) | **PyCopier** |
| --- | --- | --- |
| ຂອບເຂດ | ໜຶ່ງບັນຊີ | **ຄູ່** master → follower |
| ການໃຊ້ງານ | `quick_connect`, quotes, `buy_market_with_sltp`, streams | `start` · `list` · `pause` · `remove` copier |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| ຂໍ້ມູນຫຼັກ | ticks, positions, orders | ການກຳນົດຂະໜາດຕາມຄວາມສ່ຽງ, pause/resume, copy logs |
| ຮູບແບບ | **async** (`await`) | **async** (`await`) |

**ສະຫຼຸບສັ້ນໆ:** PyMT5 ໃຊ້ *ເປີດແລະຕິດຕາມ* trades ໃນ account ສ່ວນ PyCopier ໃຊ້ *ຄັດລອກ* trades ໄປຫາ followers.

ທັງສອງໃຊ້ `asyncio` ໂດຍກົງ ຈຶ່ງໃຊ້ event loop ດຽວກັນໄດ້. ທ່ານສາມາດຄວບຄຸມ master ດ້ວຍ PyMT5 ແລະ ເປີດ copier ດ້ວຍ PyCopier ຈາກ `async def main()` ດຽວກັນ.

---

## Copier ເຊື່ອມຕໍ່ accounts ແນວໃດ

Copier ໃຊ້ **ສອງ** accounts ຄື `master` ແລະ `slave` ໂດຍແຕ່ລະ account ອະທິບາຍດ້ວຍ `pycopier.Account`:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Field | ຄວາມໝາຍ |
| ----- | ------- |
| `type` | ປະເພດບັນຊີ — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker) ລວມທັງ `*_MTAPI` / `*_MRPC`. ລະບົບທີ່ deploy ຕ້ອງເປີດໃຊ້ route ນັ້ນ. |
| `user` | login (int) |
| `password` | password ຂອງບັນຊີ |
| `server` | server / cluster ຂອງ broker |
| `id` | id ຂອງ terminal/session ທີ່ເຊື່ອມຕໍ່ — **ຈຳເປັນສະເພາະ `CT` / `TL`**. ສຳລັບ MT5 ໃຫ້ປ່ອຍຫວ່າງ ແລ້ວ copier ຈະເຊື່ອມຕໍ່ດ້ວຍ credentials. ຖ້າສົ່ງ id ໃຫ້ຮັກສາຮູບແບບເດີມ. |

> PyCopier **ບໍ່ມີ GUID-bridge helper** ເຊັ່ນທີ່ມີໃນ SDK ບາງຕົວ. ສຳລັບ MT4/MT5 copier ຈະເຊື່ອມຕໍ່ master ແລະ slave ເອງດ້ວຍ `user` / `password` / `server`. ບໍ່ຕ້ອງສົ່ງ PyMT5 session handle ໃຫ້ມັນ.

---

## ຕິດຕັ້ງ PyCopier

PyCopier **ຕິດຕັ້ງຈາກ source** ໂດຍບໍ່ຕ້ອງດາວໂຫຼດ runtime ແຍກຕ່າງຫາກ. ໃຊ້ Python **3.10+**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

ຈາກນັ້ນ:

```python
from pycopier import CopierService, StartRequest, Account
```

### Owner key (`user_key`) ຂອງເຈົ້າຂອງ

Copier ຢືນຢັນຕົວຕົນດ້ວຍ **owner API key** ຂອງທ່ານ ໂດຍສົ່ງຜ່ານ `user_key` ໃນຮູບແບບ gRPC metadata header `apikey`:

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` ເລືອກໃສ່ໄດ້ ແລະ ມີຄ່າເລີ່ມຕົ້ນເປັນ `user_key`.
- Copier **ບໍ່ຮັບ `TRIAL`** ຕ້ອງໃຊ້ owner key ຈິງ (ASCII ທີ່ພິມໄດ້ ແລະ ບໍ່ມີ whitespace). ຖ້າໃຊ້ TRIAL ຫຼື key ຫວ່າງ `CopierService.start` ຈະເກີດ `ValueError` ແທນ reply `ok=False`.

---

## ຕົວຢ່າງຄົບຂັ້ນຕອນ ໃຊ້ strategy ໃນ master ແລ້ວຄັດລອກໄປຫາ follower

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # owner key — copier ບໍ່ຮັບ TRIAL

async def main():
    # 1 · ຈັດການບັນຊີ MASTER ດ້ວຍ PyMT5 (Terminal SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... ດຳເນີນການ ຫຼື ຕິດຕາມ trades ໃນ master ເຊັ່ນ:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · ເລີ່ມ copier: MASTER -> FOLLOWER (PyCopier, on copy.mrpc.pro)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # ຫຼື "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # STRING ແບບ decimal — lots ຫຼື multiplier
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
    print(f"copier #{rep.copier_id} ກຳລັງເຮັດວຽກ")

    # 3 · ຈັດການ copier
    await svc.pause(rep.copier_id, True)    # ຢຸດຊົ່ວຄາວ
    await svc.pause(rep.copier_id, False)   # ເລີ່ມຄືນ (ໃຊ້ pause(id, False))
    # await svc.remove(rep.copier_id)       # ລຶບ copier
    await svc.close()

asyncio.run(main())
```

### ໃຊ້ fluent builder (`CopierSugar`) ເພື່ອເຮັດແບບດຽວກັນ

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # ຫຼື .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## ການເຮັດວຽກຫຼັກຂອງ copier

ທຸກ method ເປັນ **async** ແລະ ສົ່ງຄືນ reply objects ແບບງ່າຍ:

| Call | ຄ່າທີ່ສົ່ງຄືນ | ໝາຍເຫດ |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | ເລີ່ມຄັດລອກ master → slave ໂດຍມີ timeout ປະມານ 180 ວິນາທີ |
| `await svc.list()` | `ListReply(ok, copiers, error)` | ແຕ່ລະ `CopierSummary` ມີ `id`, master/slave `type`/`user`/`server`, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` ຢຸດຊົ່ວຄາວ, `paused=False` ເລີ່ມຄືນ |
| `await svc.remove(copier_id)` | `SimpleReply` | ລຶບ copier |
| `async for log in svc.stream_trade_logs(copier_id)` | `TradeLog` stream | copy events ແບບ real time |
| `await svc.close()` | — | ປິດ channel ຂອງ client |

### ການກຳນົດຂະໜາດຕາມຄວາມສ່ຽງ (`risk_type`)

| `risk_type` | ຄວາມໝາຍຂອງ `risk_value` |
| ----------- | ------------------ |
| `LotMultiplier` (default) | ຄູນ lot ຂອງ master ດ້ວຍຄ່ານີ້ |
| `FixedLot` | ເປີດຈຳນວນ lots ນີ້ໃນ follower ສະເໝີ |
| `FixedBalanceMultiplier` | ປັບຕາມອັດຕາສ່ວນ balance ໂດຍໃຊ້ `fixed_master_balance` ເປັນຕົວຫານ |

(ມີວິທີກຳນົດຂະໜາດອີກສອງແບບ ເຊິ່ງບໍ່ໄດ້ອະທິບາຍຢູ່ທີ່ນີ້.)

---

## ຂໍ້ຄວນລະວັງ

- **`start` / `list` / `pause` / `remove` ສົ່ງ gRPC errors ກັບມາເປັນ reply `ok=False`**. ຖ້າ configuration ຜິດ (key ບໍ່ຖືກຕ້ອງ, ຫວ່າງ ຫຼື ເປັນ TRIAL) ຈະເກີດ exception. ໃຫ້ຮອງຮັບທັງສອງແບບ.
- **ການປິດ client ບໍ່ໄດ້ຢຸດ copier ໃນ server.** ໃຊ້ `remove()` ເພື່ອລຶບ copier. `close()` ປິດພຽງ channel ໃນເຄື່ອງຂອງທ່ານ.
- **Billing ອາດຂັດຂວາງການເລີ່ມຄືນ**. `pause(id, False)` ອາດສົ່ງ `ok=False` ແລະ `pause_reason` ກັບມາ.
- Wrapper ເປີດໃຫ້ໃຊ້ **routes ຫຼັກ** (`start` / `list` / `pause` / `remove` ແລະ trade-log stream) ເທົ່ານັ້ນ. REST routes ອື່ນຂອງ service ບໍ່ມີຄົບຢູ່ໃນ wrapper.

---

### ເບິ່ງເພີ່ມເຕີມ

- **[PyCopier ໃນ GitHub](https://github.com/MetaRPC/PyCopier)** — source, ຕົວຢ່າງ (`examples/list.py`, `examples/sizing_preview.py`) ແລະ ເອກະສານອ້າງອີງ.
- [ເລີ່ມຕົ້ນ](./GETTING_STARTED.md) · [ໂປຣເຈັກທຳອິດ](./Your_First_Project.md) — ສ່ວນຂອງ PyMT5 (Terminal SDK).
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — owner key ແລະ protos ຕົ້ນສະບັບ.

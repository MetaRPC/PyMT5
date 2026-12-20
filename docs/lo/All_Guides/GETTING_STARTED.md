# ເລີ່ມຕົ້ນໃຊ້ PyMT5

> **ຕັ້ງຄ່າດ່ວນ ແລະ ພາບລວມ** - ເລີ່ມໃຊ້ PyMT5 (Python ສຳລັບ MetaTrader 5) ເພື່ອຄວບຄຸມການຊື້ຂາຍແບບອັດຕະໂນມັດໄດ້ໃນບໍ່ກີ່ນາທີ.

---

## 🎯 PyMT5 ແມ່ນຫຍັງ?

**PyMT5** ແມ່ນ Python client library ທີ່ເໝາະກັບການນຳໄປໃຊ້ຈິງ ແລະ ກວດສອບ type ໄດ້ ສຳລັບຕິດຕໍ່ກັບ terminal **MetaTrader 5** ຜ່ານ **gRPC** ຄວາມໄວສູງ. ມັນຊ່ວຍໃຫ້ຂຽນໂປຣແກຣມຊື້ຂາຍໄດ້ໂດຍກົງ ໂດຍບໍ່ຕ້ອງຈັດການ C++ DLL wrappers ທີ່ຊັບຊ້ອນ.

ມັນແບ່ງເປັນ **ສາມຊັ້ນ** ທີ່ໃຊ້ຮ່ວມກັນໄດ້:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — ໃຊ້ gRPC ໂດຍກົງ, ຮັບສົ່ງ protobuf ແລະ ຄວບຄຸມໄດ້ເຕັມທີ່.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — ໃຊ້ objects ທີ່ມີ type ກຳກັບ ແລະ arguments ແບບງ່າຍ.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — helpers ທີ່ເອີ້ນໄດ້ໃນບັນທັດດຽວ.

ເບິ່ງ [ແຜນຜັງໂປຣເຈັກ](PROJECT_MAP.md) ເພື່ອເຫັນວ່າແຕ່ລະຊັ້ນເຊື່ອມກັນແນວໃດ.

### 🌟 ຂໍ້ດີຫຼັກ

-  **ຮອງຮັບຂໍ້ມູນປະລິມານສູງ** ໃຊ້ gRPC streaming ໂດຍກົງສຳລັບ price ticks ແລະ ການປະຕິບັດລາຍການຊື້ຂາຍທີ່ມີຄວາມຊ້າຕ່ຳກວ່າ millisecond.
-  **ໂຄງສ້າງສາມຊັ້ນ** ມີ low-level gRPC (`MT5Account`), methods ທີ່ມີ type ກຳກັບ (`MT5Service`) ແລະ helpers ລະດັບສູງ (`MT5Sugar`).
-  **ການເຊື່ອມຕໍ່ທົນທານ** ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ, ເພີ່ມເວລາລໍຖ້າແບບ exponential backoff ແລະ ຟື້ນຟູ channel ໂດຍອັດຕະໂນມັດ.
-  **ຄອບຄຸມຄົບຖ້ວນ** ທັງສາມຊັ້ນຮອງຮັບ MT5 terminal API ທັງບັນຊີ, ຂໍ້ມູນຕະຫຼາດ, ການຊື້ຂາຍ ແລະ streaming ແບບ real time.

---

## 📦 ການຕິດຕັ້ງ ແລະ ດາວໂຫຼດ

ໃຊ້ PyMT5 ໄດ້ສອງວິທີ ຄືໃຊ້ **ໂປຣເຈັກທີ່ກຽມໄວ້ແລ້ວ** ຫຼື ເອົາ **ສະເພາະ protobuf stubs** ໄປສ້າງ client ຂອງທ່ານເອງ.

### 1 · ໃຊ້ໂປຣເຈັກທີ່ກຽມໄວ້ (ແນະນຳ)

ໂປຣເຈັກມີທັງສາມຊັ້ນ (`MT5Sugar` / `MT5Service` / `MT5Account`), typed wrappers ແລະ stubs ທີ່ສ້າງແລ້ວ ເຊື່ອມກັນຄົບຖ້ວນ. SDK ຢູ່ **ໃນ repository** ແລ້ວ. ໃຫ້ clone ແລະ ຕິດຕັ້ງ low-level client ຈາກ `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # ຕິດຕັ້ງ MetaRpcMT5 (MT5Account + protobuf stubs)
python examples/read_account.py     # ລອງອ່ານຂໍ້ມູນຄັ້ງທຳອິດ
```

ທ່ານຈະໄດ້ `MT5Account` (low-level) ຈາກ package `MetaRpcMT5` ທີ່ຕິດຕັ້ງ ພ້ອມກັບ `MT5Service` ແລະ `MT5Sugar` (ຊັ້ນ mid/high ໃນ `src/pymt5/`) ແລະ `examples/` ທີ່ເປີດໃຊ້ໄດ້.

> 🎓 **ເພິ່ງເລີ່ມໃຊ້ບໍ? ເລີ່ມຈາກ repo ເຕັມ (ໃຊ້ `git clone` ຂ້າງເທິງ).** ທ່ານຈະໄດ້ **ທັງສາມຊັ້ນ** (`MT5Account` → `MT5Service` → `MT5Sugar`) ແລະ **ຕົວຢ່າງຂອງແຕ່ລະຊັ້ນ** ທີ່ອ່ານ ແລະ ເປີດໃຊ້ໄດ້. ຮຽນຮູ້ SDK ວິທີນີ້ກ່ອນ ແລ້ວຈຶ່ງພິຈາລະນາສ້າງ client ຈາກ protos ເອງ (ວິທີ 2).

> ໃຊ້ import ໄດ້ທັງສອງແບບ `from MetaRpcMT5 import MT5Account` ແລະ `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · ໃຊ້ສະເພາະ protos ແລ້ວສ້າງ client ເອງ (raw gRPC)

**ສຳລັບຜູ້ທີ່ຄຸ້ນກັບ SDK ແລ້ວ.** ສື່ສານກັບ gateway ໂດຍກົງຜ່ານ generated stubs. Stubs ຢູ່ໃນ folder **`package/MetaRpcMT5/`** (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` ແລະ helpers).

**ດາວໂຫຼດສະເພາະ folder `package/`** ໄດ້ດັ່ງຕົວຢ່າງ:

```bash
# A) ວິທີໄວສຸດ ເອົາສະເພາະ subfolder (ບໍ່ມີ git history)
npx degit MetaRPC/PyMT5/package package

# B) ໃຊ້ git ໂດຍ sparse-checkout ສະເພາະ package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

ຈາກນັ້ນຕິດຕັ້ງ gRPC ແລະ protobuf runtime ຄຽງຄູ່ກັນ:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

Source **`.proto`** ສຳລັບສ້າງ stubs ຄືນໃນພາສາ ຫຼື version ອື່ນ ຢູ່ທີ່ **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*.

> ⚠️ **Stubs ໃຊ້ແຍກກັນບໍ່ໄດ້ ໃຫ້ເອົາ folder `package/MetaRpcMT5/` ທັງໝົດ.** ແຕ່ລະ `*_pb2.py` import ໄຟລ໌ອື່ນ ແລະ subfolder `helpers/`. ວິທີນີ້ໃຫ້ໃຊ້ **raw gRPC ໂດຍບໍ່ມີ SDK ສາມຊັ້ນ**. ເບິ່ງ [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 API key ແລະ ການຢືນຢັນຕົວຕົນ

ການເຊື່ອມຕໍ່ກັບ MetaRPC production endpoints (`mt5.mrpc.pro:443`) ຕ້ອງໃຊ້ API key:

1. **ລົງທະບຽນ** ສ້າງບັນຊີຟຣີທີ່ [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. **ສ້າງ API key** ໃນ dashboard ຂອງ MetaRPC Portal ທີ່ [https://mrpc.pro/my](https://mrpc.pro/my), ເຂົ້າໄປທີ່ **API Keys** ເພື່ອສ້າງ ແລະ ຄັດລອກ API token ສ່ວນຕົວ.
3. **ຕັ້ງຄ່າ connection** ສົ່ງ API key / token ພ້ອມທີ່ຢູ່ server (`mt5.mrpc.pro:443`) ໃນການຕັ້ງຄ່າ ຫຼື ກຳນົດ environment variable `MRPC_API_KEY` ເພື່ອບໍ່ຕ້ອງຂຽນ key ໄວ້ໃນ code.

> 💡 **`TRIAL` / ບໍ່ມີ key.** ຖ້າຍັງບໍ່ມີບັນຊີ ໃຫ້ໃຊ້ຄ່າ `TRIAL` ເປັນ key ເພື່ອລອງເຊື່ອມຕໍ່ຄັ້ງທຳອິດ. ສຳລັບການໃຊ້ງານປົກກະຕິ ໃຫ້ໃຊ້ key ຂອງທ່ານທີ່ໄດ້ຟຣີຫຼັງລົງທະບຽນ.

ທ່ານຍັງຕ້ອງມີບັນຊີ MT5 **demo** (login / password / server ເຊັ່ນ `MetaQuotes-Demo`). ເບິ່ງ [MT5 ສຳລັບຜູ້ເລີ່ມຕົ້ນ](MT5_For_Beginners.md) ເພື່ອສ້າງບັນຊີ (ໜຶ່ງຄລິກໃນລາຄາ $1 ຫຼື ສ້າງຟຣີຜ່ານ MT5 terminal).

### 🆔 Session ID ຖືກສ້າງອັດຕະໂນມັດ

ບໍ່ຕ້ອງເອີ້ນ `GetId` ຫຼື ສົ່ງ header `id`. ເມື່ອໃຊ້ `Connect` / `ConnectEx` server ຈະສ້າງ GUID ຂອງ terminal session (`terminalInstanceGuid`) ແລະ SDK ຈະແນບມັນພ້ອມ `APIKey` ໄປກັບທຸກ request ແລະ stream ຕໍ່ຈາກນັ້ນອັດຕະໂນມັດ.

---

## 🔌 ເຊື່ອມຕໍ່ ແລະ ອ່ານຂໍ້ມູນບັນຊີ

ໃຊ້ low-level client ເພື່ອເຊື່ອມຕໍ່ ແລະ ອ່ານຂໍ້ມູນໄດ້ດັ່ງນີ້:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"ຍອດເງິນ: {summary.account_balance}, ມູນຄ່າບັນຊີ: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 ການຊື້ຂາຍຄັ້ງທຳອິດ (demo)

ສ້າງ **MT5Service** ແລະ **MT5Sugar** ຈາກ account ເພື່ອສົ່ງຄຳສັ່ງຊື້ຂາຍໃນບັນຊີ demo ໄດ້ໃນບັນທັດດຽວ:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # position ຂະໜາດນ້ອຍໃນບັນຊີ demo
print("ເປີດແລ້ວ #", ticket)
await sugar.close_position(ticket)
```

ເມື່ອ broker ປະຕິເສດ order, trading helpers ຈະສົ່ງ exception. ໃຫ້ໃຊ້ `try/except` ເພື່ອຈັດການ. ເບິ່ງ [Return Codes ແລະ ຮູບແບບ error](RETURN_CODES_REFERENCE.md).

---

## 🪜 ໃຊ້ຊັ້ນທີ່ຕ່ຳລົງ

Sugar ຄອບ Service ແລະ Service ຄອບ Account. ໃຫ້ໃຊ້ຊັ້ນທີ່ຕ່ຳລົງເມື່ອຊັ້ນເທິງບໍ່ມີຟັງຊັນທີ່ຕ້ອງການ:

```python
service = sugar.service          # MT5Service — objects ທີ່ມີ type ກຳກັບ
account = service.get_account()  # MT5Account — protobuf ໂດຍກົງ

quote = await service.get_symbol_tick("EURUSD")   # tick ທີ່ມີ type ກຳກັບ → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # protobuf *Data ໂດຍກົງ
```

---

## 🗺️ ລຳດັບການອ່ານເອກະສານ

ເພື່ອໃຊ້ PyMT5 ໄດ້ຄົບຖ້ວນ ແນະນຳໃຫ້ອ່ານຕາມລຳດັບນີ້:

1.  **[ໂປຣເຈັກທຳອິດ](Your_First_Project.md)** - ສ້າງ ແລະ ເປີດໃຊ້ໂປຣເຈັກໃນ 10 ນາທີ.
2.  **[ແຜນຜັງໂປຣເຈັກ](PROJECT_MAP.md)** - ເຂົ້າໃຈໂຄງສ້າງສາມຊັ້ນ ແລະ ການສື່ສານລະຫວ່າງຊັ້ນ.
3.  **[ຄຳສັບ](GLOSSARY.md)** - ຄຳສັບສຳຄັນຂອງ MetaTrader 5 ແລະ algorithmic trading.
4.  **[MT5 ສຳລັບຜູ້ເລີ່ມຕົ້ນ](MT5_For_Beginners.md)** - ວິທີຕັ້ງຄ່າ terminal ແລະ ບັນຊີ demo ເທື່ອລະຂັ້ນ.
5.  **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)** - Subscribe ຮັບ ticks, trades, DOM ແລະ ການອັບເດດ positions.
6.  **[Return Codes](RETURN_CODES_REFERENCE.md)** - ລາຍການ return codes ຂອງ broker ແລະ gateway ຢ່າງຄົບຖ້ວນ.
7.  **[ຄອບຄົວ SDK](SDK_Ecosystem.md)** - ວິທີໃຊ້ PyMT5 ຮ່ວມກັບ **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) ເພື່ອຄັດລອກ trades ຂ້າມບັນຊີ.

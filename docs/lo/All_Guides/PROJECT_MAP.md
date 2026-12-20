# 🗺️ ແຜນຜັງໂປຣເຈັກ PyMT5

> ໂຄງສ້າງໂປຣເຈັກທັງໝົດໃນແຜນຜັງດຽວ ພ້ອມຄຳອະທິບາຍ ແລະ links. **Links ນຳໄປຫາ *overviews* ຂອງແຕ່ລະພາກ** ໃຫ້ເປີດ overview ເພື່ອເບິ່ງໜ້າ methods ແຕ່ລະອັນ.

---

## 🧱 ສາມຊັ້ນ

PyMT5 ແບ່ງເປັນສາມຊັ້ນທີ່ແຍກຈາກກັນ. Code ຂອງທ່ານໃຊ້ຊັ້ນໃດກໍໄດ້.

| ຊັ້ນ | Source | ໜ້າທີ່ | Overview |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Helpers ເທິງ Service ສຳລັບຄຳນວນຂະໜາດຕາມ risk, ປັບ price/volume, ຄຳນວນຈາກ point offsets ແລະ ປິດ/ຍົກເລີກແບບ batch. | [ພາບລວມ MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Facade ທີ່ມີ type ກຳກັບ ສົ່ງຄືນຂໍ້ມູນ Python ພ້ອມໃຊ້ໂດຍກົງ. Code ສ່ວນໃຫຍ່ໃຊ້ຊັ້ນນີ້. | [ພາບລວມ MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | Low-level gRPC ສຳລັບ proto request/reply, connect/session, auto-reconnect ແລະ streaming. ຊັ້ນອື່ນໃຊ້ຊັ້ນນີ້ເປັນພື້ນຖານ. | [ພາບລວມ MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Code ຂອງທ່ານ  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → MT5 terminal
```

---

## 🌳 ໂຄງສ້າງ repository

- **`PyMT5/`** — root ຂອງ repo (ໂປຣເຈັກຕົວຢ່າງ; SDK ແມ່ນ package `pymt5` ທີ່ import ໄດ້)
  - **`src/pymt5/`** — package ທີ່ທ່ານ `import`
    - `mt5_service.py` — source **ຊັ້ນ 2** → [ພາບລວມ MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — source **ຊັ້ນ 3** → [ພາບລວມ MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — ຊັ້ນ low-level gRPC
    - `mt5_account.py` — source **ຊັ້ນ 1** → [ພາບລວມ MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, helpers ສຳລັບ connection ແລະ retry
    - `*_pb2.py` / `*_pb2_grpc.py` — gRPC / protobuf stubs ທີ່ສ້າງຂຶ້ນ (contract ໂດຍກົງ)
  - **`examples/`** — demos ທີ່ເປີດໃຊ້ໄດ້ (ເມນູຕາມເລກ) ເລີ່ມຈາກ `main.py`
    - `main.py` — ເມນູແບບ interactive / CLI runner → [Getting Started](GETTING_STARTED.md)
    - **`0_common/`** — helpers ທີ່ໃຊ້ຮ່ວມກັນ (`demo_helpers.py`, `progress_bar.py`) + `settings.json` (ຂໍ້ມູນເຂົ້າລະບົບ MT5 ຂອງທ່ານ) · protobuf inspector (16) → [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [ພາບລວມ MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [ພາບລວມ MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [ພາບລວມ MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [ພາບລວມ Strategies](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode Sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — ເວັບໄຊເອກະສານນີ້ (ເບິ່ງແຜນຜັງດ້ານລຸ່ມ)
  - **`tests/`** — unit tests ສຳລັບທົດສອບແຕ່ລະສ່ວນ
  - `mkdocs.yml` — ການຕັ້ງຄ່າເວັບໄຊເອກະສານ · `.github/workflows/` — CI

---

## 📚 ໂຄງສ້າງເອກະສານ

- **`docs/`**
  - [ໜ້າຫຼັກ](../index.md) — ໜ້າເລີ່ມຕົ້ນ
  - **`All_Guides/`** — ຄູ່ມືຕ່າງໆ (Getting Started, Your First Project, Glossary, Sync vs Async, gRPC Streaming, ENUMs, Return Codes, …) ເບິ່ງໄດ້ຈາກເມນູຊ້າຍ ຫຼື [ເວັບໄຊເອກະສານ](https://metarpc.github.io/PyMT5/)
  - **`MT5Account/`** — ເອກະສານ low-level gRPC → [overview](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(ມີໜ້າຂອງແຕ່ລະ method ຢູ່ພາຍໃນ)*
  - **`MT5Service/`** — ເອກະສານ typed facade → [overview](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(ມີໜ້າຂອງແຕ່ລະ method ຢູ່ພາຍໃນ)*
  - **`MT5Sugar/`** — ເອກະສານ API ສຳລັບເອີ້ນໃຊ້ສະດວກ → [overview](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(ມີໜ້າຂອງແຕ່ລະ method ຢູ່ພາຍໃນ)*
  - **`Strategies/`** — orchestrators ຫ້າຕົວ → [overview](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(ມີໜ້າຂອງແຕ່ລະ strategy ຢູ່ພາຍໃນ)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — assets ແລະ theme

> Folders `MT5Account/`, `MT5Service/`, `MT5Sugar/` ແລະ `Strategies/` ມີໜ້າລາຍລະອຽດຂອງແຕ່ລະ method ຫຼື strategy. ແຜນຜັງນີ້ລິ້ງໄປຫາ **overviews** ເທົ່ານັ້ນ ເພາະແຕ່ລະ overview ເປັນດັດຊະນີໄປຫາໜ້າລາຍລະອຽດ.

---

## 🎯 ຄວນໃຊ້ຊັ້ນໃດ?

- **ແອັບຊື້ຂາຍສ່ວນໃຫຍ່ → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** ການຄຳນວນຕາມ risk ແລະ auto-normalization ຊ່ວຍຫຼຸດການປະຕິເສດເພາະ off-quote ຫຼື volume ບໍ່ຖືກຕ້ອງ.
- **ຄວບຄຸມການສົ່ງ order ເອງ → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** ໃຊ້ calls ທີ່ມີ type ກຳກັບເມື່ອທ່ານຈັດການ sizing/normalization ເອງ.
- **ຄວບຄຸມລະດັບ protocol → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** ໃຊ້ໂຄງສ້າງ proto ແລະ streams ໂດຍກົງ.

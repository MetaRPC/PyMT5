# 🗺️ Peta Projek PyMT5

> Keseluruhan projek sebagai satu pokok beranotasi, dengan pautan. **Pautan menuju ke *gambaran keseluruhan* bahagian, tidak pernah ke halaman kaedah individu** — buka satu gambaran keseluruhan untuk menggali ke dalam kaedahnya.

---

## 🧱 Tiga lapisan

PyMT5 dibina dalam tiga lapisan yang dinyahgandingkan. Kod anda boleh masuk pada mana-mana peringkat.

| Lapisan | Sumber | Apa yang ia lakukan | Gambaran Keseluruhan |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Kemudahan di atas Service: penentuan saiz berasaskan risiko, normalisasi harga/volume, pembantu offset point, tutup/batal berkelompok. | [Gambaran keseluruhan MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Facade bertaip: tandatangan bersih yang mengembalikan data Python sedia (tiada proto mentah). Apa yang kebanyakan kod guna. | [Gambaran keseluruhan MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | gRPC peringkat rendah: request/reply proto, connect/session, sambung semula automatik, penstriman. Segalanya yang lain dibina di atasnya. | [Gambaran keseluruhan MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Kod anda  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  gateway MetaRPC → terminal MT5
```

---

## 🌳 Pokok repositori

- **`PyMT5/`** — root repo (projek examples/demo; SDK itu sendiri ialah pakej `pymt5` yang boleh diimport)
  - **`src/pymt5/`** — pakej yang anda `import`
    - `mt5_service.py` — sumber **Lapisan 2** → [Gambaran keseluruhan MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — sumber **Lapisan 3** → [Gambaran keseluruhan MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — lapisan gRPC peringkat rendah
    - `mt5_account.py` — sumber **Lapisan 1** → [Gambaran keseluruhan MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, pembantu sambungan & cuba semula
    - `*_pb2.py` / `*_pb2_grpc.py` — stub gRPC / protobuf yang dijana (kontrak mentah)
  - **`examples/`** — demo yang boleh dijalankan (menu bernombor), dilancarkan dari `main.py`
    - `main.py` — menu interaktif / pelari CLI → [Bermula](GETTING_STARTED.md)
    - **`0_common/`** — pembantu dikongsi (`demo_helpers.py`, `progress_bar.py`) + `settings.json` (kelayakan MT5 anda) · protobuf inspector (16) → [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [Gambaran keseluruhan MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [Gambaran keseluruhan MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [Gambaran keseluruhan MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Gambaran keseluruhan Strategies](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [Sandbox UserCode](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — laman dokumentasi ini (lihat peta di bawah)
  - **`tests/`** — ujian unit
  - `mkdocs.yml` — konfigurasi laman dokumentasi · `.github/workflows/` — CI

---

## 📚 Pokok dokumentasi

- **`docs/`**
  - [Laman Utama](../index.md) — halaman pendaratan
  - **`All_Guides/`** — para panduan (Bermula, Projek Pertama Anda, Glosari, Sync lwn Async, Penstriman gRPC, ENUMs, Kod Pulangan, …); semak imbasnya dalam nav kiri atau pada [laman dokumentasi](https://metarpc.github.io/PyMT5/)
  - **`MT5Account/`** — dokumen gRPC peringkat rendah → [gambaran keseluruhan](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(halaman per kaedah di dalam)*
  - **`MT5Service/`** — dokumen facade bertaip → [gambaran keseluruhan](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(halaman per kaedah di dalam)*
  - **`MT5Sugar/`** — dokumen API kemudahan → [gambaran keseluruhan](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(halaman per kaedah di dalam)*
  - **`Strategies/`** — lima orchestrator → [gambaran keseluruhan](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(halaman per strategi di dalam)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — aset & tema

> Folder `MT5Account/`, `MT5Service/`, `MT5Sugar/` dan `Strategies/` memegang halaman per kaedah / per strategi. Mengikut reka bentuk, peta ini memaut hanya **gambaran keseluruhan** mereka — setiap gambaran keseluruhan ialah indeks ke dalam halaman butirannya sendiri.

---

## 🎯 Lapisan mana patut anda guna?

- **Kebanyakan aplikasi dagangan → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** Penentuan saiz risiko dan auto-normalisasi melindungi anda daripada penolakan off-quote dan volume tidak sah.
- **Pelaksanaan tersuai → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** Panggilan bertaip apabila anda menguruskan penentuan saiz/normalisasi anda sendiri.
- **Kawalan peringkat protokol → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** Struktur proto mentah dan stream.

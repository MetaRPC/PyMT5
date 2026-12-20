# 🗺️ Peta Proyek PyMT5

> Seluruh proyek sebagai satu pohon beranotasi, dengan tautan. **Tautan mengarah ke *ikhtisar* bagian, tidak pernah ke halaman metode individual** — buka sebuah ikhtisar untuk menelusuri metode-metodenya.

---

## 🧱 Tiga lapis

PyMT5 dibangun dalam tiga lapis yang terpisah. Kode Anda dapat masuk pada level mana pun.

| Lapis | Sumber | Apa fungsinya | Ikhtisar |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Kemudahan di atas Service: penentuan ukuran berbasis risiko, normalisasi harga/volume, helper offset-point, tutup/batal batch. | [Ikhtisar MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Facade bertipe: signature bersih yang mengembalikan data Python siap pakai (tanpa proto mentah). Yang dipakai kebanyakan kode. | [Ikhtisar MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | gRPC tingkat rendah: permintaan/balasan proto, connect/sesi, auto-reconnect, streaming. Semua yang lain dibangun di atasnya. | [Ikhtisar MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Kode Anda  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → MT5 terminal
```

---

## 🌳 Pohon repositori

- **`PyMT5/`** — root repo (proyek contoh/demo; SDK-nya sendiri adalah paket `pymt5` yang dapat di-import)
  - **`src/pymt5/`** — paket yang Anda `import`
    - `mt5_service.py` — sumber **Lapis 2** → [Ikhtisar MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — sumber **Lapis 3** → [Ikhtisar MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — lapis gRPC tingkat rendah
    - `mt5_account.py` — sumber **Lapis 1** → [Ikhtisar MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, helper koneksi & retry
    - `*_pb2.py` / `*_pb2_grpc.py` — stub gRPC / protobuf yang dihasilkan (kontrak mentah)
  - **`examples/`** — demo yang bisa dijalankan (menu bernomor), diluncurkan dari `main.py`
    - `main.py` — menu interaktif / runner CLI → [Memulai](GETTING_STARTED.md)
    - **`0_common/`** — helper bersama (`demo_helpers.py`, `progress_bar.py`) + `settings.json` (kredensial MT5 Anda) · protobuf inspector (16) → [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [Ikhtisar MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [Ikhtisar MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [Ikhtisar MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Ikhtisar Strategi](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [Sandbox UserCode](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — situs dokumentasi ini (lihat peta di bawah)
  - **`tests/`** — unit test
  - `mkdocs.yml` — konfigurasi situs docs · `.github/workflows/` — CI

---

## 📚 Pohon dokumentasi

- **`docs/`**
  - [Beranda](../index.md) — halaman landing
  - **`All_Guides/`** — panduan-panduan (Memulai, Proyek Pertama Anda, Glosarium, Sync vs Async, gRPC Streaming, ENUM, Return Codes, …); jelajahi di navigasi kiri atau di [situs docs](https://metarpc.github.io/PyMT5/)
  - **`MT5Account/`** — dokumentasi gRPC tingkat rendah → [ikhtisar](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(halaman per-metode di dalamnya)*
  - **`MT5Service/`** — dokumentasi facade bertipe → [ikhtisar](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(halaman per-metode di dalamnya)*
  - **`MT5Sugar/`** — dokumentasi API praktis → [ikhtisar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(halaman per-metode di dalamnya)*
  - **`Strategies/`** — lima orchestrator → [ikhtisar](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(halaman per-strategi di dalamnya)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — aset & tema

> Folder `MT5Account/`, `MT5Service/`, `MT5Sugar/` dan `Strategies/` berisi halaman per-metode / per-strategi. Secara sengaja peta ini hanya menautkan **ikhtisar** mereka — setiap ikhtisar adalah indeks ke halaman detailnya sendiri.

---

## 🎯 Lapis mana yang harus Anda pakai?

- **Kebanyakan aplikasi trading → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** Penentuan ukuran risiko dan normalisasi otomatis melindungi Anda dari penolakan off-quote dan volume tidak valid.
- **Eksekusi khusus → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** Panggilan bertipe saat Anda mengelola penentuan ukuran/normalisasi sendiri.
- **Kontrol tingkat protokol → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** Struktur proto mentah dan stream.

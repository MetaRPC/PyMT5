# Keluarga SDK MetaRPC

> Di mana posisi PyMT5 — dan bagaimana ia berpasangan dengan **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) untuk menyalin strategi di beberapa akun.

MetaRPC menyediakan dua keluarga SDK. Mereka berbagi **owner API key yang sama**, **transport gRPC-over-TLS yang sama** ke `*.mrpc.pro`, portal [mrpc.pro](https://mrpc.pro/explorer/mt5-client) yang sama dan onboarding demo yang sama — tetapi melakukan pekerjaan yang berbeda.

| Keluarga | Pekerjaan | Endpoint | SDK |
| ------ | --- | -------- | ---- |
| **Terminal SDK** | mengoperasikan **satu** akun trading — connect, baca, trade, stream | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ varian MT4) |
| **Copier SDK** | menyalin trade **antar** akun (master → follower) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5 adalah Terminal SDK.** Ketika Anda ingin *mereplikasi* apa yang terjadi pada satu akun ke akun lain, gunakan SDK **Copier** — dalam Python itu adalah **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`).

---

## Bagaimana PyMT5 dan PyCopier berhubungan

|  | **PyMT5** (SDK ini) | **PyCopier** |
| --- | --- | --- |
| Cakupan | satu akun | **pasangan** master → follower |
| Melakukan | `quick_connect`, kuotasi, `buy_market_with_sltp`, stream | `start` · `list` · `pause` · `remove` sebuah copier |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| Berpikir dalam | tick, posisi, order | penentuan ukuran risiko, pause/resume, log copy |
| Gaya | **async** (`await`) | **async** (`await`) |

**Satu kalimat:** PyMT5 adalah tempat trade *dihasilkan dan diamati* pada sebuah akun; PyCopier adalah cara mereka *didistribusikan* ke follower.

Keduanya `asyncio`-native, sehingga keduanya masuk ke event loop yang sama — Anda dapat menggerakkan master dengan PyMT5 dan membuka copier dengan PyCopier dari `async def main()` yang sama.

---

## Bagaimana copier menghubungkan akun

Sebuah copier mendaftarkan **dua** akun — sebuah `master` dan sebuah `slave` — masing-masing dijelaskan oleh `pycopier.Account`:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Field | Arti |
| ----- | ------- |
| `type` | rute akun — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker), ditambah varian `*_MTAPI` / `*_MRPC`. Deployment harus mengaktifkan rute tersebut. |
| `user` | login (int) |
| `password` | password akun |
| `server` | server broker / cluster |
| `id` | id terminal/sesi yang terhubung — **hanya diperlukan untuk `CT` / `TL`**; untuk MT5 biarkan kosong dan copier terhubung berdasarkan kredensial. Pertahankan formatnya persis jika Anda memang memberikannya. |

> **Tidak ada helper GUID-bridge** di PyCopier (tidak seperti beberapa SDK sejenis). Untuk MT4/MT5 copier menghubungkan master dan slave sendiri dari `user` / `password` / `server` — Anda **tidak** memberikannya handle sesi PyMT5.

---

## Instal PyCopier

PyCopier adalah **instalasi dari sumber** (tanpa unduhan runtime terpisah), Python **3.10+**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

Lalu:

```python
from pycopier import CopierService, StartRequest, Account
```

### Owner key (`user_key`)

Copier melakukan autentikasi dengan **owner API key** Anda, diteruskan sebagai `user_key` (dikirim sebagai header metadata gRPC `apikey`):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` opsional dan default-nya `user_key`.
- **`TRIAL` tidak diterima** oleh copier — ia membutuhkan owner key asli (ASCII yang dapat dicetak, tanpa whitespace). `CopierService.start` pada key TRIAL/kosong melempar `ValueError`, bukan balasan `ok=False`.

---

## End-to-end: jalankan strategi pada master, replikasi ke follower

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # owner key — TRIAL TIDAK diterima oleh copier

async def main():
    # 1 · Operasikan akun MASTER dengan PyMT5 (Terminal SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... hasilkan/amati trade pada master seperti biasa, mis.:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · Mulai copier: MASTER -> FOLLOWER (PyCopier, di copy.mrpc.pro)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # atau "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # STRING desimal — lots atau multiplier
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"copier gagal dimulai: {rep.error}")
    print(f"copier #{rep.copier_id} berjalan")

    # 3 · Kelola
    await svc.pause(rep.copier_id, True)    # pause
    await svc.pause(rep.copier_id, False)   # resume (tidak ada resume() terpisah — pause(id, False))
    # await svc.remove(rep.copier_id)       # bongkar
    await svc.close()

asyncio.run(main())
```

### Hal yang sama dengan fluent builder (`CopierSugar`)

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # atau .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## Operasi inti copier

Semua metode bersifat **async** dan mengembalikan objek balasan sederhana:

| Panggilan | Mengembalikan | Catatan |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | memulai penyalinan master → slave; timeout ~180 detik |
| `await svc.list()` | `ListReply(ok, copiers, error)` | setiap `CopierSummary` memiliki `id`, `type`/`user`/`server` master/slave, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` mem-pause, `paused=False` me-resume |
| `await svc.remove(copier_id)` | `SimpleReply` | menghapus copier |
| `async for log in svc.stream_trade_logs(copier_id)` | stream `TradeLog` | event copy langsung |
| `await svc.close()` | — | menutup channel client |

### Penentuan ukuran risiko (`risk_type`)

| `risk_type` | arti `risk_value` |
| ----------- | ------------------ |
| `LotMultiplier` (default) | mengalikan lot master dengan faktor ini |
| `FixedLot` | selalu buka sebanyak ini lots pada follower |
| `FixedBalanceMultiplier` | skala berdasarkan rasio saldo (atur `fixed_master_balance` sebagai penyebut) |

(Ada dua kebijakan penentuan ukuran lagi tetapi tidak didokumentasikan di sini.)

---

## Jebakan

- **`start` / `list` / `pause` / `remove` mengubah error gRPC menjadi balasan `ok=False`**; error *konfigurasi* (key buruk/kosong/TRIAL) malah melempar exception — tangani keduanya.
- **Membuang client tidak menghentikan copier sisi server.** Panggil `remove()` untuk benar-benar membongkarnya; `close()` hanya menutup channel lokal Anda.
- **Penagihan dapat memblokir resume** — sebuah `pause(id, False)` bisa kembali dengan `ok=False` dan sebuah `pause_reason`.
- Wrapper mengekspos rute **inti** (`start` / `list` / `pause` / `remove` + stream trade-log), bukan setiap rute REST yang dimiliki layanan.

---

### Lihat juga

- **[PyCopier di GitHub](https://github.com/MetaRPC/PyCopier)** — sumber, contoh (`examples/list.py`, `examples/sizing_preview.py`), dan referensi.
- [Memulai](./GETTING_STARTED.md) · [Proyek Pertama Anda](./Your_First_Project.md) — sisi PyMT5 (Terminal SDK).
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — owner key Anda dan proto mentah.

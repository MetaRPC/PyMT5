# Keluarga SDK MetaRPC

> Di mana PyMT5 berada — dan bagaimana ia berpasangan dengan **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) untuk mencerminkan satu strategi merentas akaun.

MetaRPC menghantar dua keluarga SDK. Mereka berkongsi **kunci API pemilik yang sama**, **pengangkutan gRPC-over-TLS yang sama** ke `*.mrpc.pro`, portal [mrpc.pro](https://mrpc.pro/explorer/mt5-client) yang sama dan onboarding demo yang sama — tetapi mereka melakukan kerja yang berbeza.

| Keluarga | Kerja | Titik Akhir | SDK |
| ------ | --- | -------- | ---- |
| **Terminal SDKs** | mengendalikan **satu** akaun dagangan — sambung, baca, berdagang, striming | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ varian MT4) |
| **Copier SDKs** | mencerminkan dagangan **antara** akaun (master → followers) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5 ialah Terminal SDK.** Apabila anda mahu *mereplikasi* apa yang berlaku pada satu akaun kepada yang lain, capai SDK **Copier** — dalam Python itulah **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`).

---

## Bagaimana PyMT5 dan PyCopier berkaitan

|  | **PyMT5** (SDK ini) | **PyCopier** |
| --- | --- | --- |
| Skop | satu akaun | **pasangan** master → follower |
| Melakukan | `quick_connect`, sebut harga, `buy_market_with_sltp`, stream | `start` · `list` · `pause` · `remove` satu copier |
| Titik Akhir | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| Berfikir dalam | tick, posisi, order | penentuan saiz risiko, pause/resume, log salinan |
| Gaya | **async** (`await`) | **async** (`await`) |

**Satu ayat:** PyMT5 ialah tempat dagangan *dihasilkan dan diperhatikan* pada satu akaun; PyCopier ialah cara ia *diedarkan* kepada followers.

Kedua-duanya adalah `asyncio`-asli, jadi ia dimuatkan ke dalam event loop yang sama — anda boleh memacu master dengan PyMT5 dan membuka satu copier dengan PyCopier daripada `async def main()` yang sama.

---

## Bagaimana copier menyambungkan akaun

Satu copier mendaftarkan **dua** akaun — satu `master` dan satu `slave` — setiap satu diterangkan oleh `pycopier.Account`:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Medan | Maksud |
| ----- | ------- |
| `type` | laluan akaun — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker), ditambah varian `*_MTAPI` / `*_MRPC`. Penempatan mesti mendayakan laluan itu. |
| `user` | login (int) |
| `password` | kata laluan akaun |
| `server` | pelayan / kluster broker |
| `id` | id terminal/sesi yang disambung — **diperlukan hanya untuk `CT` / `TL`**; untuk MT5 biarkan kosong dan copier menyambung mengikut kelayakan. Kekalkan format tepatnya jika anda menghantar satu. |

> **Tiada pembantu GUID-bridge** dalam PyCopier (tidak seperti sesetengah SDK adik-beradik). Untuk MT4/MT5 copier menyambungkan master dan slave sendiri daripada `user` / `password` / `server` — anda **tidak** menyerahkan pemegang sesi PyMT5 kepadanya.

---

## Pasang PyCopier

PyCopier ialah **pemasangan sumber** (tiada muat turun runtime berasingan), Python **3.10+**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

Kemudian:

```python
from pycopier import CopierService, StartRequest, Account
```

### Kunci pemilik (`user_key`)

Copier mengesahkan dengan **kunci API pemilik** anda, dihantar sebagai `user_key` (dihantar sebagai pengepala metadata gRPC `apikey`):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` adalah pilihan dan lalai kepada `user_key`.
- **`TRIAL` tidak diterima** oleh copier — ia memerlukan kunci pemilik sebenar (ASCII boleh cetak, tiada ruang putih). `CopierService.start` pada kunci TRIAL/kosong membangkitkan `ValueError`, bukan balasan `ok=False`.

---

## Hujung ke hujung: jalankan strategi pada master, replikasi ke follower

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # kunci pemilik — TRIAL TIDAK diterima oleh copier

async def main():
    # 1 · Kendalikan akaun MASTER dengan PyMT5 (Terminal SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... hasilkan/perhatikan dagangan pada master seperti biasa, cth.:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · Mulakan copier: MASTER -> FOLLOWER (PyCopier, pada copy.mrpc.pro)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # atau "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # STRING perpuluhan — lots atau pengganda
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"copier start gagal: {rep.error}")
    print(f"copier #{rep.copier_id} berjalan")

    # 3 · Uruskannya
    await svc.pause(rep.copier_id, True)    # pause
    await svc.pause(rep.copier_id, False)   # resume (tiada resume() berasingan — pause(id, False))
    # await svc.remove(rep.copier_id)       # runtuhkan
    await svc.close()

asyncio.run(main())
```

### Perkara sama dengan pembina fasih (`CopierSugar`)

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

## Operasi teras copier

Semua kaedah adalah **async** dan mengembalikan objek balasan yang ringkas:

| Panggilan | Mengembalikan | Nota |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | memulakan penyalinan master → slave; tamat masa ~180 s |
| `await svc.list()` | `ListReply(ok, copiers, error)` | setiap `CopierSummary` mempunyai `id`, `type`/`user`/`server` master/slave, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` menjeda, `paused=False` menyambung semula |
| `await svc.remove(copier_id)` | `SimpleReply` | membuang copier |
| `async for log in svc.stream_trade_logs(copier_id)` | stream `TradeLog` | peristiwa salinan langsung |
| `await svc.close()` | — | menutup saluran klien |

### Penentuan saiz risiko (`risk_type`)

| `risk_type` | maksud `risk_value` |
| ----------- | ------------------ |
| `LotMultiplier` (lalai) | darabkan lot master dengan faktor ini |
| `FixedLot` | sentiasa buka bilangan lots ini pada follower |
| `FixedBalanceMultiplier` | skala mengikut nisbah baki (tetapkan `fixed_master_balance` sebagai penyebut) |

(Dua polisi penentuan saiz lanjut wujud tetapi tidak didokumenkan di sini.)

---

## Perangkap

- **`start` / `list` / `pause` / `remove` menukar error gRPC kepada balasan `ok=False`**; error *konfigurasi* (kunci buruk/kosong/TRIAL) membangkitkan pengecualian sebaliknya — kendalikan kedua-duanya.
- **Melupuskan klien tidak menghentikan copier di sebelah pelayan.** Panggil `remove()` untuk benar-benar meruntuhkan satu; `close()` hanya menutup saluran tempatan anda.
- **Pengebilan boleh menyekat resume** — `pause(id, False)` mungkin kembali dengan `ok=False` dan satu `pause_reason`.
- Pembalut mendedahkan laluan **teras** (`start` / `list` / `pause` / `remove` + stream log dagangan), bukan setiap laluan REST yang dimiliki perkhidmatan.

---

### Lihat juga

- **[PyCopier di GitHub](https://github.com/MetaRPC/PyCopier)** — sumber, contoh (`examples/list.py`, `examples/sizing_preview.py`), dan rujukan.
- [Bermula](./GETTING_STARTED.md) · [Projek Pertama Anda](./Your_First_Project.md) — sebelah PyMT5 (Terminal SDK).
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — kunci pemilik anda dan proto mentah.

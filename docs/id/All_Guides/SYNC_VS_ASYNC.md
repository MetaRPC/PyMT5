# Async di PyMT5 (dan cara membuat sync sendiri)

> **PyMT5 bersifat async-only.** Setiap metode pada `MT5Account`, `MT5Service` dan `MT5Sugar` adalah coroutine yang Anda `await` — tidak ada varian sinkron. Halaman ini menjelaskan *mengapa*, dan menunjukkan cara membungkus API async dalam antarmuka sinkron sendiri jika proyek Anda memerlukannya.

---

## Mengapa async?

SDK berbicara ke terminal melalui **gRPC**, dan beban kerjanya hampir seluruhnya menunggu jaringan. `asyncio` cocok dengan bentuk itu:

- **Streaming bersifat kontinu.** Tick, event trade dan pembaruan keuntungan posisi datang sebagai stream tanpa henti. Sebuah async generator (`async for`) memungkinkan satu thread menangani stream itu dan tetap responsif di antara event — panggilan yang memblokir per pembaruan akan membekukan program.
- **Banyak panggilan tumpang tindih.** Kuotasi, order dan pembacaan akun di beberapa simbol dapat dikeluarkan secara bersamaan dengan `asyncio.gather` alih-alih satu per satu, sehingga round-trip-nya tumpang tindih.
- **Tanpa thread-per-connection.** Satu event loop memultipleks ribuan panggilan yang sedang berjalan tanpa thread pool, yang justru Anda inginkan untuk sebuah bot atau layanan.
- **Ia sesuai dengan transport.** `grpc.aio` (gRPC async) adalah fondasi SDK, sehingga ada satu model eksekusi yang konsisten dari atas ke bawah.

Jadi SDK berkomitmen pada satu model — async — alih-alih mengirim dua API paralel.

```python
summary = await service.get_account_summary()   # ✅ lakukan await
summary = service.get_account_summary()          # ❌ ini adalah objek coroutine, bukan data
```

### Menjalankan async dari skrip biasa

Anda tidak memerlukan framework — bungkus coroutine titik masuk Anda dalam `asyncio.run(...)`:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"Saldo: {summary.balance}, Equity: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

Di Jupyter loop sudah berjalan, jadi Anda `await` langsung di dalam sebuah sel.

---

## Membangun wrapper sinkron sendiri

Terkadang Anda *harus* memanggil dari kode sinkron — basis kode lama, framework web sync, skrip REPL sederhana, atau pustaka yang harus mengekspos API yang memblokir. Anda bisa membungkus PyMT5 sendiri; SDK tidak menghalangi Anda.

### ⚠️ Mengapa bukan sekadar `asyncio.run()` per panggilan

`asyncio.run()` membuat **event loop baru** setiap kali dan menutupnya setelahnya. Channel gRPC SDK terikat ke loop tempat ia dibuat, jadi Anda **tidak bisa** connect di bawah satu `asyncio.run()` lalu menggunakan kembali `account` itu di bawah `asyncio.run()` berikutnya — panggilan kedua berjalan pada loop yang berbeda dan channel-nya rusak.

Oleh karena itu `asyncio.run()` hanya cocok untuk satu coroutine **mandiri** yang connect, bekerja dan disconnect sekaligus:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

def get_balance_once() -> float:
    async def _run():
        account = await create_and_connect_mt5(load_settings())
        try:
            return (await MT5Service(account).get_account_summary()).balance
        finally:
            await account.disconnect()
    return asyncio.run(_run())   # connect + baca + disconnect, sekali jalan

balance = get_balance_once()
```

### ✅ Pola yang dapat digunakan kembali: loop persisten di thread latar belakang

Untuk connect sekali lalu membuat **banyak** panggilan sinkron, jalankan satu event loop di thread daemon dan kirim coroutine ke sana dengan `run_coroutine_threadsafe`. Semuanya — termasuk connect — berjalan pada satu loop itu, sehingga channel tetap valid:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """Menggerakkan API async PyMT5 dari kode sinkron melalui satu loop latar belakang."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """Kirim coroutine ke loop latar belakang dan blokir untuk hasilnya."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- penggunaan: terlihat sinkron, SDK tetap async di baliknya ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # connect DI loop latar belakang
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # panggilan blocking
print(f"Saldo: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # panggilan blocking lain
print(f"Dibuka #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

Setiap `mt5.run(...)` memblokir sampai coroutine selesai dan mengembalikan nilainya (atau melempar ulang exception-nya), sehingga sisa kode Anda bisa murni sinkron.

### Kapan sepadan — dan kapan tidak

- **Sepadan:** skrip sekali pakai, kode perekat di dalam aplikasi sinkron, atau mengekspos helper blocking kecil kepada kolega yang tidak menggunakan `asyncio`.
- **Lewati untuk streaming.** Stream adalah generator `async for`; memaksanya melalui facade sync berarti memblokir pemanggil pada setiap event, yang menggagalkan tujuannya. Konsumsi stream dalam kode async.
- **Lewati untuk konkurensi yang sensitif terhadap kinerja.** Keunggulan async adalah panggilan yang tumpang tindih; wrapper sync menyerialisasikannya kembali. Jika Anda butuh throughput, tulis async.

---

## Ringkasan

- SDK bersifat **async-only** — `await` semuanya; tidak ada metode sync untuk dipanggil.
- Jalankan dari skrip dengan **`asyncio.run(main())`**; `await` langsung di dalam aplikasi async atau Jupyter.
- Butuh antarmuka yang memblokir? Bangun sendiri: `asyncio.run()` untuk satu panggilan mandiri, atau **wrapper loop-latar-belakang persisten** (`run_coroutine_threadsafe`) untuk connect sekali dan membuat banyak panggilan sync.
- Jaga agar **pekerjaan streaming dan konkurensi tinggi tetap di async** — untuk itulah model ini dibuat.

## Lihat juga

- [Memulai](GETTING_STARTED.md) — instalasi dan koneksi pertama.
- [Streaming gRPC](GRPC_STREAM_MANAGEMENT.md) — langganan, pembatalan, rekoneksi.
- [Proyek Pertama Anda](Your_First_Project.md) — skrip lengkap yang dapat dijalankan.

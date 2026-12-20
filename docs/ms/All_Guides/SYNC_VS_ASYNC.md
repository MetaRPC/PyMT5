# Async dalam PyMT5 (dan cara membuat sync sendiri)

> **PyMT5 adalah async sahaja.** Setiap kaedah pada `MT5Account`, `MT5Service` dan `MT5Sugar` ialah coroutine yang anda `await` — tiada varian segerak. Halaman ini menerangkan *mengapa*, dan menunjukkan cara membalut API async dalam antara muka segerak sendiri jika projek anda memerlukannya.

---

## Mengapa async?

SDK bercakap dengan terminal melalui **gRPC**, dan beban kerja hampir keseluruhannya menunggu pada rangkaian. `asyncio` sesuai dengan bentuk itu:

- **Penstriman adalah berterusan.** Tick, peristiwa dagangan dan kemas kini keuntungan posisi tiba sebagai stream yang tidak pernah berakhir. Async generator (`async for`) membolehkan satu thread mengendalikan stream itu dan kekal responsif antara peristiwa — panggilan menyekat setiap kemas kini akan membekukan program.
- **Banyak panggilan bertindih.** Sebut harga, order dan bacaan akaun merentas beberapa simbol boleh dikeluarkan secara serentak dengan `asyncio.gather` dan bukannya satu demi satu, jadi perjalanan pergi-balik mereka bertindih.
- **Tiada thread-per-connection.** Satu event loop memultipleks beribu-ribu panggilan dalam penerbangan tanpa thread pool, iaitu apa yang anda mahukan untuk bot atau perkhidmatan.
- **Ia sepadan dengan pengangkutan.** `grpc.aio` (gRPC async) ialah asas SDK ini dibina, jadi terdapat satu model pelaksanaan yang konsisten dari atas ke bawah.

Jadi SDK komited kepada satu model — async — dan bukannya menghantar dua API selari.

```python
summary = await service.get_account_summary()   # ✅ await ia
summary = service.get_account_summary()          # ❌ ini objek coroutine, bukan data
```

### Menjalankan async daripada skrip biasa

Anda tidak memerlukan rangka kerja — balut coroutine kemasukan anda dalam `asyncio.run(...)`:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"Baki: {summary.balance}, Equity: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

Dalam Jupyter loop sudah berjalan, jadi anda `await` terus dalam sel.

---

## Membina pembalut segerak sendiri

Kadangkala anda *mesti* memanggil daripada kod segerak — pangkalan kod warisan, rangka kerja web sync, skrip REPL ringkas, atau pustaka yang perlu mendedahkan API menyekat. Anda boleh membalut PyMT5 sendiri; SDK tidak menghalang anda.

### ⚠️ Mengapa jangan hanya `asyncio.run()` setiap panggilan

`asyncio.run()` mencipta **event loop baharu** setiap kali dan menutupnya selepas itu. Saluran gRPC SDK terikat kepada loop tempat ia dicipta, jadi anda **tidak boleh** menyambung di bawah satu `asyncio.run()` dan kemudian menggunakan semula `account` itu di bawah `asyncio.run()` yang kemudian — panggilan kedua berjalan pada loop yang berbeza dan saluran itu rosak.

`asyncio.run()` oleh itu baik hanya untuk **satu coroutine kandungan sendiri** yang menyambung, bekerja dan memutuskan sambungan dalam satu masa:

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
    return asyncio.run(_run())   # connect + read + disconnect, satu tembakan

balance = get_balance_once()
```

### ✅ Corak boleh guna semula: loop berterusan dalam thread latar belakang

Untuk menyambung sekali dan kemudian membuat **banyak** panggilan segerak, jalankan satu event loop dalam daemon thread dan serahkan coroutine kepadanya dengan `run_coroutine_threadsafe`. Segalanya — termasuk connect — berjalan pada satu loop itu, jadi saluran kekal sah:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """Pacu API async PyMT5 daripada kod segerak melalui satu loop latar belakang."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """Serahkan coroutine kepada loop latar belakang dan sekat untuk hasilnya."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- penggunaan: kelihatan segerak, SDK kekal async di sebaliknya ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # connect PADA loop latar belakang
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # panggilan menyekat
print(f"Baki: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # satu lagi panggilan menyekat
print(f"Dibuka #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

Setiap `mt5.run(...)` menyekat sehingga coroutine selesai dan mengembalikan nilainya (atau membangkitkan semula pengecualiannya), jadi selebihnya kod anda boleh menjadi segerak biasa.

### Bila ia berbaloi — dan bila ia tidak

- **Berbaloi:** skrip sekali guna, kod gam dalam aplikasi segerak, atau mendedahkan pembantu menyekat kecil kepada rakan sekerja yang tidak menggunakan `asyncio`.
- **Langkau untuk penstriman.** Stream ialah generator `async for`; memaksanya melalui facade sync bermakna menyekat pemanggil pada setiap peristiwa, yang mengalahkan tujuannya. Gunakan stream dalam kod async.
- **Langkau untuk konkurensi sensitif prestasi.** Kemenangan async ialah panggilan bertindih; pembalut sync menyirikannya semula. Jika anda memerlukan daya pemprosesan, tulis async.

---

## Ringkasan

- SDK adalah **async sahaja** — `await` segalanya; tiada kaedah sync untuk dipanggil.
- Jalankannya daripada skrip dengan **`asyncio.run(main())`**; `await` terus di dalam aplikasi async atau Jupyter.
- Perlukan antara muka menyekat? Bina sendiri: `asyncio.run()` untuk satu panggilan kandungan sendiri, atau **pembalut loop latar belakang berterusan** (`run_coroutine_threadsafe`) untuk menyambung sekali dan membuat banyak panggilan sync.
- Kekalkan **kerja penstriman dan konkurensi tinggi dalam async** — itulah tujuan model ini.

## Lihat juga

- [Bermula](GETTING_STARTED.md) — pasang dan sambungan pertama.
- [Penstriman gRPC](GRPC_STREAM_MANAGEMENT.md) — langganan, pembatalan, sambung semula.
- [Projek Pertama Anda](Your_First_Project.md) — skrip lengkap yang boleh dijalankan.

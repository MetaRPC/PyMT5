# Koneksi Cepat ke Cluster MT5 (`quick_connect`)

> **Metode Sugar:** Cara termudah untuk terhubung ke server MT5 berdasarkan nama cluster.

**Informasi API:**

* **Metode:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **Mengembalikan:** None (memunculkan exception saat gagal)
* **Lapisan:** HIGH (MT5Sugar)

---

## Tanda Tangan Metode

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | Ya | - | Pengenal cluster MT5 (mis. "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | Tidak | `30` | Detik untuk menunggu terminal menjadi siap |
| `**kwargs` | - | Tidak | - | Dicadangkan untuk opsi koneksi yang kompatibel ke depan |

---

## Nilai Kembalian

| Tipe | Deskripsi |
|------|-------------|
| `None` | Tidak mengembalikan apa pun saat berhasil, memunculkan exception saat gagal |

**Memunculkan:**

- `RuntimeError` jika kredensial tidak dapat diakses di MT5Account
- `Exception` jika koneksi ke cluster gagal

---

## 🏛️ Esensial

**Apa yang dilakukannya:**

- Terhubung ke server MT5 menggunakan nama cluster
- Menggunakan kredensial dari MT5Account
- Memvalidasi koneksi dengan terminal
- Menunggu hingga 30 detik agar terminal siap
- Memperbarui GUID sesi dari server

**Perilaku utama:**

- Metode koneksi paling sederhana (cukup nama cluster)
- Menggunakan connect_by_server_name secara internal
- Memblokir hingga terminal siap atau timeout
- Sempurna untuk menghubungkan ulang atau berganti akun

---

## ⚡ Di Balik Layar

```
MT5Sugar.quick_connect()
    ↓ memvalidasi kredensial
    ↓ memanggil
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ Terminal MT5
    ↓ menunggu terminal siap (timeout 30 detik)
    ↓ memperbarui GUID sesi
```

**Rantai panggilan:**

1. Sugar mengakses MT5Account yang mendasarinya
2. Memvalidasi bahwa atribut user dan password ada
3. Memanggil Account.connect_by_server_name() dengan nama cluster
4. Account mengirim permintaan gRPC ConnectEx ke terminal
5. Terminal memvalidasi kredensial dan terhubung
6. Menunggu terminal_is_alive dengan timeout 30 detik
7. Memperbarui GUID sesi dari balasan server
8. Mengembalikan saat berhasil atau memunculkan exception

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## Kapan Digunakan

**Gunakan `quick_connect()` ketika:**

- Koneksi pertama ke server MT5
- Menghubungkan ulang setelah terputus
- Berganti antara cluster demo/live
- Koneksi sederhana tanpa pengaturan yang rumit

**Jangan gunakan ketika:**

- Membutuhkan parameter koneksi kustom
- Tidak mengetahui nama cluster
- Menginginkan koneksi non-blocking

---

## 🔗 Contoh

### Contoh 1: Koneksi Dasar

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # Buat account dengan kredensial
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Terhubung ke cluster demo FxPro
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("Berhasil terhubung")

    # Periksa koneksi
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")
```

### Contoh 2: Terhubung dengan Timeout Kustom

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Beri waktu hingga 60 detik agar terminal menjadi siap
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("Terhubung")
```

### Contoh 3: Koneksi Ulang Otomatis saat Gagal

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"Percobaan koneksi {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("Berhasil terhubung")
            break

        except Exception as e:
            print(f"Percobaan {attempt} gagal: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 detik
                print(f"Mencoba lagi dalam {wait_time} detik...")
                await asyncio.sleep(wait_time)
            else:
                print("Semua percobaan koneksi gagal")
                raise

    # Verifikasi koneksi
    if await sugar.ping():
        print("Server responsif")
```

---

## Jebakan Umum

**Jebakan 1: Nama cluster salah**
```python
# ERROR: Nama cluster tidak ada atau salah ketik
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # Tanda hubung salah
except Exception as e:
    print(e)  # Koneksi gagal
```

**Solusi:** Gunakan nama cluster yang tepat dari broker
```python
# Dapatkan nama cluster dari dokumentasi broker Anda
await sugar.quick_connect("FxPro-MT5 Demo")  # Benar
```

**Jebakan 2: Kredensial tidak diatur**
```python
# ERROR: MT5Account dibuat tanpa kredensial
account = MT5Account(id_=uuid4())  # Tanpa user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**Solusi:** Selalu gunakan create() dengan kredensial
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**Jebakan 3: Tidak menangani kegagalan koneksi**

```python
# Tanpa penanganan error
await sugar.quick_connect("FxPro-MT5 Demo")
# Jika gagal, program akan crash
```

**Solusi:** Bungkus dalam try-except
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("Terhubung")
except Exception as e:
    print(f"Koneksi gagal: {e}")
    # Tangani dengan baik
```

---

## Tips Pro

**Tip 1: Simpan nama cluster di config**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**Tip 2: Verifikasi koneksi setelah terhubung**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# Verifikasi channel dan server sekaligus
assert sugar.is_connected(), "Channel tidak terhubung"
assert await sugar.ping(), "Server tidak merespons"

print("Terhubung penuh dan terverifikasi")
```

**Tip 3: Berganti antara demo dan live**
```python
# Terhubung ke demo
await sugar.quick_connect("FxPro-MT5 Demo")
print("Trading di DEMO")

# Nanti: beralih ke live (jika menggunakan akun berbeda)
# Catatan: Perlu membuat MT5Account baru dengan kredensial live
# quick_connect() menggunakan kredensial yang ada
```

**Tip 4: Gunakan konteks untuk pembersihan otomatis**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # Lakukan operasi trading
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")

    finally:
        # Bersihkan jika perlu
        print("Sesi berakhir")
```

---

## 📚 Lihat Juga

- [is_connected](is_connected.md) - Memeriksa status koneksi
- [ping](ping.md) - Menguji responsivitas server

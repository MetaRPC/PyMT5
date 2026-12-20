# Melakukan Ping ke Server MT5 (`ping`)

> **Metode Sugar:** Menguji responsivitas server dengan permintaan ringan.

**Informasi API:**

* **Metode:** `sugar.ping(timeout: float = 5.0)`
* **Mengembalikan:** `True` jika server merespons, `False` jika tidak
* **Lapisan:** HIGH (MT5Sugar)

---

## Tanda Tangan Metode

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 Parameter Input

| Parameter | Tipe | Wajib | Default | Deskripsi |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | Tidak | `5.0` | Timeout dalam detik untuk percobaan ping |

---

## Nilai Kembalian

| Tipe | Deskripsi |
|------|-------------|
| `bool` | `True` jika server merespons dalam batas timeout, `False` jika tidak |

---

## 🏛️ Esensial

**Apa yang dilakukannya:**

- Mengirim permintaan ringan ke server MT5
- Menunggu balasan dalam periode timeout
- Menguji kesehatan server yang sebenarnya (bukan hanya status channel)
- Mengembalikan False saat timeout atau error apa pun

**Perilaku utama:**

- Menggunakan get_symbols_total() sebagai permintaan ping
- Timeout default 5 detik
- Menangkap TimeoutError dan semua exception
- Tidak mengubah status apa pun

---

## ⚡ Di Balik Layar

```
MT5Sugar.ping()
    ↓ membungkus dengan asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ memanggil
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ Terminal MT5
```

**Rantai panggilan:**

1. Sugar membungkus permintaan dengan konteks asyncio.timeout
2. Memanggil Service.get_symbols_total() dengan selected_only=True
3. Service meneruskan ke Account.symbols_total()
4. Account mengirim permintaan gRPC ke terminal
5. Jika ada balasan dalam batas timeout, mengembalikan True
6. Jika timeout atau exception, mengembalikan False

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## Kapan Digunakan

**Gunakan `ping()` ketika:**

- Menguji responsivitas server yang sebenarnya
- Memvalidasi koneksi setelah timeout
- Pemeriksaan kesehatan dalam sistem pemantauan
- Sebelum operasi kritis

**Jangan gunakan ketika:**

- Hanya membutuhkan status channel (gunakan `is_connected()`)
- Melakukan operasi yang sebenarnya (tidak perlu ping terlebih dahulu)
- Pemeriksaan berfrekuensi tinggi (terlalu banyak overhead)

---

## 🔗 Contoh

### Contoh 1: Ping Server Dasar

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ping server
    responsive = await sugar.ping()

    if responsive:
        print("Server responsif")
    else:
        print("Server tidak merespons")

# Output:
# Server responsif
```

### Contoh 2: Ping dengan Timeout Kustom

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ping cepat dengan timeout 2 detik
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("Server merespons dalam 2 detik")
    else:
        print("Server lambat atau tidak merespons")
```

### Contoh 3: Monitor Kesehatan Koneksi

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # Periksa channel dan server sekaligus
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Kesehatan: OK")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Kesehatan: GAGAL ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("Menghubungkan ulang...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## Jebakan Umum

**Jebakan 1: Menggunakan untuk setiap operasi**
```python
# BURUK: Ping sebelum setiap operasi
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # Terlalu banyak overhead!
```

**Solusi:** Ping secara berkala, bukan sebelum setiap operasi
```python
# Ping sekali di awal
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Lalu lakukan operasi tanpa ping
for _ in range(100):
    balance = await sugar.get_balance()
```

**Jebakan 2: Timeout terlalu pendek**
```python
# ERROR: timeout 0.1 detik terlalu pendek
responsive = await sugar.ping(timeout=0.1)
# Dapat gagal bahkan dengan koneksi yang baik
```

**Solusi:** Gunakan timeout yang wajar (2-5 detik)
```python
# Beri cukup waktu untuk perjalanan bolak-balik jaringan
responsive = await sugar.ping(timeout=3.0)
```

**Jebakan 3: Tidak menangani hasil False**
```python
# Tidak ada tindakan saat ping gagal
if not await sugar.ping():
    pass  # Apa selanjutnya?
```

**Solusi:** Terapkan logika pemulihan
```python
if not await sugar.ping():
    print("Ping gagal - mencoba menghubungkan ulang")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"Gagal menghubungkan ulang: {e}")
```

---

## Tips Pro

**Tip 1: Kombinasikan dengan is_connected untuk pemeriksaan lengkap**

```python
# Pemeriksaan koneksi lengkap
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # Pemeriksaan channel cepat
    server_ok = await sugar.ping()     # Pengujian server yang sebenarnya

    return channel_ok and server_ok

# Gunakan sebelum operasi kritis
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**Tip 2: Gunakan timeout bertahap**
```python
# Coba ping cepat dulu, lalu yang lebih lama
async def smart_ping(sugar):
    # Percobaan cepat (1 detik)
    if await sugar.ping(timeout=1.0):
        return True

    # Percobaan lebih lambat (5 detik)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**Tip 3: Catat latensi ping**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("Ping: timeout")

    return responsive
```

---

## 📚 Lihat Juga

- [is_connected](is_connected.md) - Memeriksa status channel
- [quick_connect](quick_connect.md) - Terhubung ke cluster MT5

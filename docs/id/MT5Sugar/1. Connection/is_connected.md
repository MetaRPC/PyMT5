# Memeriksa Status Koneksi (`is_connected`)

> **Metode Sugar:** Memeriksa apakah koneksi gRPC ke server MT5 aktif.

**Informasi API:**

* **Metode:** `sugar.is_connected()`
* **Mengembalikan:** `True` jika terhubung, `False` jika tidak
* **Lapisan:** HIGH (MT5Sugar)
* **Tipe:** Metode sinkron (tanpa async/await)

---

## Tanda Tangan Metode

```python
def is_connected(self) -> bool
```

---

## 🔽 Parameter Input

Tidak ada

---

## Nilai Kembalian

| Tipe | Deskripsi |
|------|-------------|
| `bool` | `True` jika channel gRPC dalam keadaan READY atau IDLE, `False` jika tidak |

---

## 🏛️ Esensial

**Apa yang dilakukannya:**

- Memeriksa status konektivitas channel gRPC
- Mengembalikan True untuk keadaan READY atau IDLE
- Mengembalikan False jika channel tidak tersedia atau dalam keadaan error
- Tidak mencoba untuk terhubung (pemeriksaan non-blocking)

**Perilaku utama:**

- Metode sinkron (tidak perlu await)
- Aman dipanggil kapan saja (menangkap exception)
- Tidak mengubah status koneksi
- Mengembalikan False pada setiap exception

---

## ⚡ Di Balik Layar

```
MT5Sugar.is_connected()
    ↓ mengakses
MT5Service.get_account()
    ↓ memeriksa status channel
grpc.Channel.get_state(try_to_connect=False)
    ↓ mengembalikan
ChannelConnectivity enum (READY/IDLE/...)
```

**Rantai panggilan:**

1. Sugar mengakses MT5Account yang mendasarinya dari service
2. Memeriksa apakah account memiliki atribut channel
3. Memanggil channel.get_state() dengan try_to_connect=False
4. Membandingkan status dengan READY atau IDLE
5. Mengembalikan True jika terhubung, False jika tidak
6. Menangkap semua exception dan mengembalikan False

**File terkait:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## Kapan Digunakan

**Gunakan `is_connected()` ketika:**

- Memeriksa koneksi sebelum operasi
- Menerapkan pemantauan kesehatan koneksi
- Memvalidasi status sebelum operasi kritis
- Membangun logika percobaan ulang koneksi

**Jangan gunakan ketika:**

- Anda ingin melakukan ping ke server (gunakan `ping()`)
- Perlu menguji responsivitas server yang sebenarnya
- Ingin membangun koneksi (gunakan quick_connect())

---

## 🔗 Contoh

### Contoh 1: Pemeriksaan Koneksi Dasar

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# Buat instance MT5Sugar
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# Periksa koneksi (tidak perlu await - sinkron)
if sugar.is_connected():
    print("Terhubung ke server MT5")
else:
    print("Tidak terhubung")

# Output:
# Terhubung ke server MT5
```

### Contoh 2: Operasi Bersyarat

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Terhubung terlebih dahulu
    await sugar.quick_connect("FxPro-MT5 Demo")

    # Periksa sebelum operasi
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")
    else:
        print("Tidak dapat memperoleh saldo - tidak terhubung")
```

### Contoh 3: Loop Pemantauan Koneksi

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Pantau koneksi setiap 10 detik
    while True:
        if sugar.is_connected():
            print("Koneksi OK")
        else:
            print("Koneksi terputus - menghubungkan ulang...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## Jebakan Umum

**Jebakan 1: Tertukar dengan ping**
```python
# is_connected() hanya memeriksa status channel, bukan kesehatan server
if sugar.is_connected():
    # Channel terbuka, tetapi server mungkin tidak merespons
    pass
```

**Solusi:** Gunakan ping() untuk pemeriksaan kesehatan server yang sebenarnya
```python
# Periksa status channel
channel_ok = sugar.is_connected()

# Periksa responsivitas server
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("Terhubung penuh dan responsif")
```

**Jebakan 2: Menggunakan await (metode ini sinkron)**
```python
# ERROR: is_connected() BUKAN async
connected = await sugar.is_connected()  # SyntaxError
```

**Solusi:** Panggil tanpa await
```python
# Benar: panggilan sinkron
connected = sugar.is_connected()
```

**Jebakan 3: Mengira False berarti kegagalan permanen**
```python
if not sugar.is_connected():
    print("Koneksi hilang permanen")
    # Belum tentu benar - mungkin hanya sedang inisialisasi
```

**Solusi:** Kombinasikan dengan logika percobaan ulang
```python
if not sugar.is_connected():
    print("Tidak terhubung - mencoba untuk terhubung")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## Tips Pro

**Tip 1: Pemeriksaan awal cepat**
```python
# Periksa sebelum operasi kritis
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Lanjutkan dengan operasi
balance = await sugar.get_balance()
```

**Tip 2: Gunakan dalam assertion untuk debugging**
```python
# Pastikan koneksi dalam pengujian
assert sugar.is_connected(), "Harus terhubung sebelum pengujian"

# Jalankan operasi pengujian
await sugar.buy_market(volume=0.01)
```

**Tip 3: Catat perubahan status koneksi**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("Koneksi dipulihkan")
        else:
            print("Koneksi terputus")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 Lihat Juga

- [ping](ping.md) - Menguji responsivitas server
- [quick_connect](quick_connect.md) - Terhubung ke cluster MT5

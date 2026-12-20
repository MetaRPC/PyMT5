# Semak Status Sambungan (`is_connected`)

> **Kaedah Sugar:** Menyemak sama ada sambungan gRPC ke pelayan MT5 aktif.

**Maklumat API:**

* **Kaedah:** `sugar.is_connected()`
* **Pulangan:** `True` jika bersambung, `False` jika sebaliknya
* **Lapisan:** TINGGI (MT5Sugar)
* **Jenis:** Kaedah segerak (tiada async/await)

---

## Tandatangan Kaedah

```python
def is_connected(self) -> bool
```

---

## 🔽 Parameter Input

Tiada

---

## Nilai Pulangan

| Jenis | Penerangan |
|------|-------------|
| `bool` | `True` jika saluran gRPC adalah READY atau IDLE, `False` jika sebaliknya |

---

## 🏛️ Perkara Asas

**Apa yang dilakukannya:**

- Menyemak keadaan ketersambungan saluran gRPC
- Mengembalikan True untuk keadaan READY atau IDLE
- Mengembalikan False jika saluran tidak tersedia atau dalam keadaan ralat
- Tidak cuba untuk bersambung (pemeriksaan tanpa sekatan)

**Tingkah laku utama:**

- Kaedah segerak (tiada await diperlukan)
- Selamat dipanggil bila-bila masa (menangkap exception)
- Tidak mengubah keadaan sambungan
- Mengembalikan False pada sebarang exception

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.is_connected()
    ↓ mengakses
MT5Service.get_account()
    ↓ menyemak keadaan saluran
grpc.Channel.get_state(try_to_connect=False)
    ↓ mengembalikan
ChannelConnectivity enum (READY/IDLE/...)
```

**Rantaian panggilan:**

1. Sugar mengakses MT5Account asas daripada service
2. Menyemak sama ada akaun mempunyai atribut channel
3. Memanggil channel.get_state() dengan try_to_connect=False
4. Membandingkan keadaan dengan READY atau IDLE
5. Mengembalikan True jika bersambung, False jika sebaliknya
6. Menangkap semua exception dan mengembalikan False

**Fail berkaitan:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## Bila Hendak Guna

**Guna `is_connected()` apabila:**

- Menyemak sambungan sebelum operasi
- Melaksanakan pemantauan kesihatan sambungan
- Mengesahkan keadaan sebelum operasi kritikal
- Membina logik cuba semula sambungan

**Jangan guna apabila:**

- Anda mahu ping pelayan (guna `ping()`)
- Perlu menguji responsif sebenar pelayan
- Mahu mewujudkan sambungan (guna quick_connect())

---

## 🔗 Contoh

### Contoh 1: Pemeriksaan Sambungan Asas

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# Cipta tika MT5Sugar
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# Semak sambungan (tiada await diperlukan - segerak)
if sugar.is_connected():
    print("Bersambung ke pelayan MT5")
else:
    print("Tidak bersambung")

# Output:
# Bersambung ke pelayan MT5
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

    # Sambung dahulu
    await sugar.quick_connect("FxPro-MT5 Demo")

    # Semak sebelum operasi
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Baki: ${balance}")
    else:
        print("Tidak dapat baki - tidak bersambung")
```

### Contoh 3: Gelung Pemantauan Sambungan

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

    # Pantau sambungan setiap 10 saat
    while True:
        if sugar.is_connected():
            print("Sambungan OK")
        else:
            print("Sambungan terputus - menyambung semula...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## Perangkap Lazim

**Perangkap 1: Mengelirukan dengan ping**
```python
# is_connected() hanya menyemak keadaan saluran, bukan kesihatan pelayan
if sugar.is_connected():
    # Saluran terbuka, tetapi pelayan mungkin tidak bertindak balas
    pass
```

**Penyelesaian:** Guna ping() untuk pemeriksaan kesihatan pelayan sebenar
```python
# Semak keadaan saluran
channel_ok = sugar.is_connected()

# Semak responsif pelayan
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("Bersambung sepenuhnya dan responsif")
```

**Perangkap 2: Menggunakan await (ia segerak)**
```python
# RALAT: is_connected() BUKAN async
connected = await sugar.is_connected()  # SyntaxError
```

**Penyelesaian:** Panggil tanpa await
```python
# Betul: panggilan segerak
connected = sugar.is_connected()
```

**Perangkap 3: Menganggap False bermaksud kegagalan kekal**
```python
if not sugar.is_connected():
    print("Sambungan terputus secara kekal")
    # Tidak semestinya benar - mungkin hanya sedang memulakan
```

**Penyelesaian:** Gabungkan dengan logik cuba semula
```python
if not sugar.is_connected():
    print("Tidak bersambung - cuba menyambung")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## Petua Pro

**Petua 1: Pemeriksaan pra-terbang pantas**
```python
# Semak sebelum operasi kritikal
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Teruskan dengan operasi
balance = await sugar.get_balance()
```

**Petua 2: Guna dalam assertion untuk nyahpepijat**
```python
# Pastikan sambungan dalam ujian
assert sugar.is_connected(), "Mesti bersambung sebelum ujian"

# Jalankan operasi ujian
await sugar.buy_market(volume=0.01)
```

**Petua 3: Log perubahan keadaan sambungan**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("Sambungan dipulihkan")
        else:
            print("Sambungan terputus")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 Lihat Juga

- [ping](ping.md) - Uji responsif pelayan
- [quick_connect](quick_connect.md) - Sambung ke kluster MT5

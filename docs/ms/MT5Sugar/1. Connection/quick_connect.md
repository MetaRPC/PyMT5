# Sambung Pantas ke Kluster MT5 (`quick_connect`)

> **Kaedah Sugar:** Cara termudah untuk bersambung ke pelayan MT5 mengikut nama kluster.

**Maklumat API:**

* **Kaedah:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **Pulangan:** None (membangkitkan exception apabila gagal)
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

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

| Parameter | Jenis | Diperlukan | Lalai | Penerangan |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | Ya | - | Pengecam kluster MT5 (cth., "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | Tidak | `30` | Saat untuk menunggu terminal menjadi sedia |
| `**kwargs` | - | Tidak | - | Dikhaskan untuk pilihan sambungan serasi ke hadapan |

---

## Nilai Pulangan

| Jenis | Penerangan |
|------|-------------|
| `None` | Tidak mengembalikan apa-apa apabila berjaya, membangkitkan exception apabila gagal |

**Membangkitkan:**

- `RuntimeError` jika kelayakan tidak boleh diakses dalam MT5Account
- `Exception` jika sambungan ke kluster gagal

---

## 🏛️ Perkara Asas

**Apa yang dilakukannya:**

- Bersambung ke pelayan MT5 menggunakan nama kluster
- Menggunakan kelayakan daripada MT5Account
- Mengesahkan sambungan dengan terminal
- Menunggu sehingga 30 saat untuk terminal sedia
- Mengemas kini GUID sesi daripada pelayan

**Tingkah laku utama:**

- Kaedah sambungan paling ringkas (hanya nama kluster)
- Menggunakan connect_by_server_name secara dalaman
- Menyekat sehingga terminal sedia atau tamat masa
- Sesuai untuk menyambung semula atau menukar akaun

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.quick_connect()
    ↓ mengesahkan kelayakan
    ↓ memanggil
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ Terminal MT5
    ↓ menunggu terminal sedia (tamat masa 30s)
    ↓ mengemas kini GUID sesi
```

**Rantaian panggilan:**

1. Sugar mengakses MT5Account asas
2. Mengesahkan atribut user dan password wujud
3. Memanggil Account.connect_by_server_name() dengan nama kluster
4. Account menghantar permintaan gRPC ConnectEx ke terminal
5. Terminal mengesahkan kelayakan dan bersambung
6. Menunggu terminal_is_alive dengan tamat masa 30 saat
7. Mengemas kini GUID sesi daripada balasan pelayan
8. Mengembalikan apabila berjaya atau membangkitkan exception

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## Bila Hendak Guna

**Guna `quick_connect()` apabila:**

- Sambungan pertama ke pelayan MT5
- Menyambung semula selepas terputus
- Bertukar antara kluster demo/live
- Sambungan ringkas tanpa persediaan rumit

**Jangan guna apabila:**

- Perlukan parameter sambungan tersuai
- Tidak tahu nama kluster
- Mahu sambungan tanpa sekatan

---

## 🔗 Contoh

### Contoh 1: Sambungan Asas

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # Cipta akaun dengan kelayakan
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Sambung ke kluster demo FxPro
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("Berjaya bersambung")

    # Semak sambungan
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Baki: ${balance}")
```

### Contoh 2: Sambung dengan Tamat Masa Tersuai

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Benarkan sehingga 60 saat untuk terminal menjadi sedia
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("Bersambung")
```

### Contoh 3: Sambung Semula Automatik apabila Gagal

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
            print(f"Percubaan sambungan {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("Berjaya bersambung")
            break

        except Exception as e:
            print(f"Percubaan {attempt} gagal: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 saat
                print(f"Cuba semula dalam {wait_time} saat...")
                await asyncio.sleep(wait_time)
            else:
                print("Semua percubaan sambungan gagal")
                raise

    # Sahkan sambungan
    if await sugar.ping():
        print("Pelayan responsif")
```

---

## Perangkap Lazim

**Perangkap 1: Nama kluster salah**
```python
# RALAT: Nama kluster tidak wujud atau tersilap taip
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # Sempang salah
except Exception as e:
    print(e)  # Connection failed
```

**Penyelesaian:** Guna nama kluster tepat daripada broker
```python
# Dapatkan nama kluster daripada dokumentasi broker anda
await sugar.quick_connect("FxPro-MT5 Demo")  # Betul
```

**Perangkap 2: Kelayakan tidak ditetapkan**
```python
# RALAT: MT5Account dicipta tanpa kelayakan
account = MT5Account(id_=uuid4())  # Tiada user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**Penyelesaian:** Sentiasa guna create() dengan kelayakan
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**Perangkap 3: Tidak mengendalikan kegagalan sambungan**

```python
# Tiada pengendalian ralat
await sugar.quick_connect("FxPro-MT5 Demo")
# Jika gagal, program ranap
```

**Penyelesaian:** Balut dalam try-except
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("Bersambung")
except Exception as e:
    print(f"Sambungan gagal: {e}")
    # Kendalikan dengan baik
```

---

## Petua Pro

**Petua 1: Simpan nama kluster dalam config**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**Petua 2: Sahkan sambungan selepas connect**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# Sahkan kedua-dua saluran dan pelayan
assert sugar.is_connected(), "Saluran tidak bersambung"
assert await sugar.ping(), "Pelayan tidak bertindak balas"

print("Bersambung sepenuhnya dan disahkan")
```

**Petua 3: Bertukar antara demo dan live**
```python
# Sambung ke demo
await sugar.quick_connect("FxPro-MT5 Demo")
print("Berdagang pada DEMO")

# Kemudian: tukar ke live (jika menggunakan akaun berbeza)
# Nota: Perlu cipta MT5Account baharu dengan kelayakan live
# quick_connect() menggunakan kelayakan sedia ada
```

**Petua 4: Guna konteks untuk pembersihan automatik**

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

        # Lakukan operasi dagangan
        balance = await sugar.get_balance()
        print(f"Baki: ${balance}")

    finally:
        # Pembersihan jika perlu
        print("Sesi tamat")
```

---

## 📚 Lihat Juga

- [is_connected](is_connected.md) - Semak status sambungan
- [ping](ping.md) - Uji responsif pelayan

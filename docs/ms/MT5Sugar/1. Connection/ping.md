# Ping Pelayan MT5 (`ping`)

> **Kaedah Sugar:** Menguji responsif pelayan dengan permintaan ringan.

**Maklumat API:**

* **Kaedah:** `sugar.ping(timeout: float = 5.0)`
* **Pulangan:** `True` jika pelayan bertindak balas, `False` jika sebaliknya
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 Parameter Input

| Parameter | Jenis | Diperlukan | Lalai | Penerangan |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | Tidak | `5.0` | Tamat masa dalam saat untuk percubaan ping |

---

## Nilai Pulangan

| Jenis | Penerangan |
|------|-------------|
| `bool` | `True` jika pelayan bertindak balas dalam tamat masa, `False` jika sebaliknya |

---

## 🏛️ Perkara Asas

**Apa yang dilakukannya:**

- Menghantar permintaan ringan ke pelayan MT5
- Menunggu balasan dalam tempoh tamat masa
- Menguji kesihatan sebenar pelayan (bukan sekadar keadaan saluran)
- Mengembalikan False apabila tamat masa atau sebarang ralat

**Tingkah laku utama:**

- Menggunakan get_symbols_total() sebagai permintaan ping
- Tamat masa lalai 5 saat
- Menangkap TimeoutError dan semua exception
- Tidak mengubah sebarang keadaan

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.ping()
    ↓ membalut dengan asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ memanggil
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ Terminal MT5
```

**Rantaian panggilan:**

1. Sugar membalut permintaan dengan konteks asyncio.timeout
2. Memanggil Service.get_symbols_total() dengan selected_only=True
3. Service memajukan ke Account.symbols_total()
4. Account menghantar permintaan gRPC ke terminal
5. Jika balasan dalam tamat masa, mengembalikan True
6. Jika tamat masa atau exception, mengembalikan False

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## Bila Hendak Guna

**Guna `ping()` apabila:**

- Menguji responsif sebenar pelayan
- Mengesahkan sambungan selepas tamat masa
- Pemeriksaan kesihatan dalam sistem pemantauan
- Sebelum operasi kritikal

**Jangan guna apabila:**

- Hanya perlukan keadaan saluran (guna `is_connected()`)
- Melakukan operasi sebenar (tidak perlu ping dahulu)
- Pemeriksaan kekerapan tinggi (terlalu banyak overhead)

---

## 🔗 Contoh

### Contoh 1: Ping Pelayan Asas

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

    # Ping pelayan
    responsive = await sugar.ping()

    if responsive:
        print("Pelayan responsif")
    else:
        print("Pelayan tidak bertindak balas")

# Output:
# Pelayan responsif
```

### Contoh 2: Ping dengan Tamat Masa Tersuai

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

    # Ping pantas dengan tamat masa 2 saat
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("Pelayan bertindak balas dalam 2 saat")
    else:
        print("Pelayan perlahan atau tidak bertindak balas")
```

### Contoh 3: Pemantau Kesihatan Sambungan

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
        # Semak kedua-dua saluran dan pelayan
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Kesihatan: OK")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Kesihatan: FAIL ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("Menyambung semula...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## Perangkap Lazim

**Perangkap 1: Menggunakannya untuk setiap operasi**
```python
# BURUK: Ping sebelum setiap operasi
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # Terlalu banyak overhead!
```

**Penyelesaian:** Ping secara berkala, bukan sebelum setiap operasi
```python
# Ping sekali pada permulaan
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Kemudian lakukan operasi tanpa ping
for _ in range(100):
    balance = await sugar.get_balance()
```

**Perangkap 2: Tamat masa terlalu pendek**
```python
# RALAT: tamat masa 0.1 saat terlalu pendek
responsive = await sugar.ping(timeout=0.1)
# Mungkin gagal walaupun dengan sambungan baik
```

**Penyelesaian:** Guna tamat masa munasabah (2-5 saat)
```python
# Beri masa cukup untuk perjalanan rangkaian pergi-balik
responsive = await sugar.ping(timeout=3.0)
```

**Perangkap 3: Tidak mengendalikan keputusan False**
```python
# Tiada tindakan apabila ping gagal
if not await sugar.ping():
    pass  # Sekarang apa?
```

**Penyelesaian:** Laksanakan logik pemulihan
```python
if not await sugar.ping():
    print("Ping gagal - cuba menyambung semula")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"Sambung semula gagal: {e}")
```

---

## Petua Pro

**Petua 1: Gabungkan dengan is_connected untuk pemeriksaan penuh**

```python
# Pemeriksaan sambungan lengkap
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # Pemeriksaan saluran pantas
    server_ok = await sugar.ping()     # Ujian pelayan sebenar

    return channel_ok and server_ok

# Guna sebelum operasi kritikal
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**Petua 2: Guna tamat masa berperingkat**
```python
# Cuba ping pantas dahulu, kemudian lebih lama
async def smart_ping(sugar):
    # Percubaan pantas (1 saat)
    if await sugar.ping(timeout=1.0):
        return True

    # Percubaan lebih perlahan (5 saat)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**Petua 3: Log kependaman ping**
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

- [is_connected](is_connected.md) - Semak keadaan saluran
- [quick_connect](quick_connect.md) - Sambung ke kluster MT5

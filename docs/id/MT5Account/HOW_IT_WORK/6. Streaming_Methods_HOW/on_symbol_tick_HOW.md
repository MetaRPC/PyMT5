## on_symbol_tick — Cara kerjanya

---

## 📌 Ikhtisar

`on_symbol_tick()` adalah metode streaming tingkat rendah yang dirancang untuk menerima **data tick mentah secara real-time** untuk satu atau beberapa simbol.

Metode ini menyediakan akses ke setiap tick pasar (bid / ask), tetapi **tidak melakukan perhitungan apa pun atau memelihara keadaan**. Semua metrik turunan, analitik, dan logika trading diimplementasikan secara eksklusif di sisi pengguna.

Dalam contoh ini, stream tick digunakan untuk **mengumpulkan statistik spread bid-ask** selama periode waktu yang tetap.

---

## Method Signature

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

Fitur utama:

* metode streaming asynchronous (`async for`)
* mengembalikan stream pembaruan tick
* tidak memiliki mekanisme berhenti bawaan
* masa hidup sepenuhnya dikontrol oleh pengguna

---

## 🧩 Contoh Kode — Melacak statistik spread bid-ask

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== Statistik Spread ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  Tick diterima: {len(values)}")
            print(f"  Spread rata-rata: {avg_spread * 10000:.1f} pips")
            print(f"  Spread min: {min(values) * 10000:.1f} pips")
            print(f"  Spread maks: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Penyiapan Penyimpanan Data

```python
spreads = defaultdict(list)
```

Sebuah struktur dibuat untuk mengakumulasi data pengguna:

* key — nama simbol trading
* value — daftar nilai spread yang direkam

Metode `on_symbol_tick()` **tidak mengagregasi atau menyimpan histori**, sehingga semua statistik dikumpulkan secara manual.

---

### 2️⃣ Pengelolaan Masa Hidup Stream

```python
cancel_event = asyncio.Event()
```

Stream tidak memiliki mekanisme penghentian bawaan.

Masa hidup stream sepenuhnya dikontrol oleh pengguna melalui `cancellation_event`.

---

### 3️⃣ Penghentian Berbasis Timer Asynchronous

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

Coroutine pembantu:

* berjalan paralel dengan pemrosesan tick
* menunggu interval waktu yang ditentukan
* menghentikan stream dengan benar tanpa exception

---

### 4️⃣ Berlangganan Stream Tick

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

Pada tahap ini:

* langganan dibuat untuk simbol yang ditentukan
* server mulai mengirim pembaruan tick
* setiap iterasi loop sesuai dengan satu tick pasar

Metode mengembalikan **stream event**, bukan keadaan pasar.

---

### 5️⃣ Pemrosesan Tick di Sisi Pengguna

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

Di sinilah semua logika bisnis dieksekusi:

* perhitungan nilai turunan
* agregasi data
* penyiapan analitik

API berperan secara eksklusif sebagai sumber data dalam proses ini.

---

### 6️⃣ Penghentian Stream dan Pasca-Pemrosesan

Setelah `cancel_event` diatur:

* stream data berhenti dengan benar
* kode pengguna melanjutkan ke analisis
* setiap perhitungan yang diperlukan dilakukan

---

### 7️⃣ Pasca-Pemrosesan dan Output Statistik

```python
print("\n=== Statistik Spread ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  Tick diterima: {len(values)}")
    print(f"  Spread rata-rata: {avg_spread * 10000:.1f} pips")
    print(f"  Spread min: {min(values) * 10000:.1f} pips")
    print(f"  Spread maks: {max(values) * 10000:.1f} pips")
```

Pada tahap ini, stream sudah selesai, dan kode bekerja **secara eksklusif dengan data yang terakumulasi**.

Yang dilakukan di sini:

* iterasi melalui semua simbol yang tick-nya diterima
* analisis nilai spread yang dikumpulkan
* perhitungan metrik agregat

---

#### Jumlah Tick yang Diterima

```python
len(values)
```

Menunjukkan:

* berapa banyak event pasar yang diterima
* kepadatan stream aktual
* penilaian tidak langsung atas likuiditas simbol untuk periode yang dipilih

---

#### Spread Rata-rata

```python
avg_spread = sum(values) / len(values)
```

Nilai rata-rata dihitung **setelah stream selesai**:

* API tidak menyediakan agregat siap pakai
* perhitungan dilakukan di sisi pengguna
* formula dapat dimodifikasi untuk kebutuhan apa pun

Konversi ke pips:

```python
avg_spread * 10000
```

— ini adalah konvensi pengguna, bukan bagian dari API.

---

#### Spread Minimum dan Maksimum

```python
min(values)
max(values)
```

Memungkinkan untuk:

* menilai rentang fluktuasi spread
* mengidentifikasi nilai ekstrem
* membandingkan perilaku simbol yang berbeda

---

## Model Tanggung Jawab Akhir

**`on_symbol_tick()`**:

* mengirimkan event pasar mentah
* tidak menginterpretasikan data
* tidak mengelola masa hidup
* tidak menyimpan histori

**Kode pengguna**:

* mengelola langganan
* menentukan durasi pemrosesan
* menghitung metrik
* membangun analitik atau strategi

---

## Ringkasan

Contoh ini mengilustrasikan pola streaming data mentah:

**berlangganan → terima tick mentah → akumulasi data → hitung statistik**

Poin utama:

* `on_symbol_tick()` mengirimkan tick pasar mentah (bid/ask), bukan metrik turunan
* setiap tick adalah event pasar atomik
* kode pengguna bertanggung jawab untuk:
  * menyimpan histori tick
  * menghitung nilai turunan (spread, rata-rata, min/max)
  * menentukan masa hidup stream
  * pasca-pemrosesan data yang terakumulasi

API berperan murni sebagai sumber data, sementara semua analitik, agregasi, dan interpretasi tetap sepenuhnya di sisi pengguna.

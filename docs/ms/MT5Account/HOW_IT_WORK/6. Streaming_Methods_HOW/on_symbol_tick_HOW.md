## on_symbol_tick — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

`on_symbol_tick()` ialah kaedah penstriman peringkat rendah yang direka untuk menerima **data tick mentah dalam masa nyata** bagi satu atau berbilang simbol.

Kaedah ini menyediakan akses kepada setiap tick pasaran (bid / ask), tetapi **tidak melakukan sebarang pengiraan atau mengekalkan keadaan**. Semua metrik terbitan, analitik, dan logik dagangan dilaksanakan secara eksklusif di sisi pengguna.

Dalam contoh ini, strim tick digunakan untuk **mengumpulkan statistik spread bid-ask** sepanjang tempoh masa yang tetap.

---

## Tandatangan Kaedah

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

Ciri utama:

* kaedah penstriman tak segerak (`async for`)
* mengembalikan strim kemas kini tick
* tidak mempunyai mekanisme berhenti terbina dalam
* jangka hayat dikawal sepenuhnya oleh pengguna

---

## 🧩 Contoh Kod — Jejak statistik spread bid-ask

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
            print(f"  Spread purata: {avg_spread * 10000:.1f} pips")
            print(f"  Spread min: {min(values) * 10000:.1f} pips")
            print(f"  Spread maks: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Penyediaan Penyimpanan Data

```python
spreads = defaultdict(list)
```

Satu struktur dicipta untuk mengumpulkan data pengguna:

* kunci — nama simbol dagangan
* nilai — senarai nilai spread yang direkodkan

Kaedah `on_symbol_tick()` **tidak mengagregat atau menyimpan sejarah**, jadi semua statistik dikumpulkan secara manual.

---

### 2️⃣ Pengurusan Jangka Hayat Strim

```python
cancel_event = asyncio.Event()
```

Strim tidak mempunyai mekanisme penamatan terbina dalam.

Jangka hayat strim dikawal sepenuhnya oleh pengguna melalui `cancellation_event`.

---

### 3️⃣ Penamatan Berasaskan Pemasa Tak Segerak

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

Coroutine pembantu:

* berjalan selari dengan pemprosesan tick
* menunggu selang masa yang ditentukan
* menamatkan strim dengan betul tanpa pengecualian

---

### 4️⃣ Melanggan Strim Tick

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

Pada peringkat ini:

* langganan dicipta untuk simbol yang ditentukan
* pelayan mula menghantar kemas kini tick
* setiap pengulangan gelung sepadan dengan satu tick pasaran

Kaedah mengembalikan **strim peristiwa**, bukan keadaan pasaran.

---

### 5️⃣ Pemprosesan Tick di Sisi Pengguna

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

Di sinilah semua logik perniagaan dilaksanakan:

* pengiraan nilai terbitan
* pengagregatan data
* penyediaan analitik

API bertindak secara eksklusif sebagai sumber data dalam proses ini.

---

### 6️⃣ Penamatan Strim dan Pasca-pemprosesan

Selepas `cancel_event` ditetapkan:

* strim data ditamatkan dengan betul
* kod pengguna beralih kepada analisis
* sebarang pengiraan yang diperlukan dilakukan

---

### 7️⃣ Pasca-pemprosesan dan Output Statistik

```python
print("\n=== Statistik Spread ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  Tick diterima: {len(values)}")
    print(f"  Spread purata: {avg_spread * 10000:.1f} pips")
    print(f"  Spread min: {min(values) * 10000:.1f} pips")
    print(f"  Spread maks: {max(values) * 10000:.1f} pips")
```

Pada peringkat ini, strim sudah selesai, dan kod berfungsi **secara eksklusif dengan data yang dikumpulkan**.

Yang berikut dilakukan di sini:

* pengulangan melalui semua simbol yang mana tick diterima
* analisis nilai spread yang dikumpulkan
* pengiraan metrik teragregat

---

#### Bilangan Tick yang Diterima

```python
len(values)
```

Menunjukkan:

* berapa banyak peristiwa pasaran diterima
* ketumpatan strim sebenar
* penilaian tidak langsung kecairan simbol bagi tempoh yang dipilih

---

#### Spread Purata

```python
avg_spread = sum(values) / len(values)
```

Nilai purata dikira **selepas strim selesai**:

* API tidak menyediakan agregat sedia pakai
* pengiraan dilakukan di sisi pengguna
* formula boleh diubah suai untuk sebarang keperluan

Penukaran kepada pips:

```python
avg_spread * 10000
```

— ini ialah konvensyen pengguna, bukan sebahagian daripada API.

---

#### Spread Minimum dan Maksimum

```python
min(values)
max(values)
```

Membolehkan untuk:

* menilai julat turun naik spread
* mengenal pasti nilai ekstrem
* membandingkan kelakuan simbol yang berbeza

---

## Model Tanggungjawab Akhir

**`on_symbol_tick()`**:

* menyampaikan peristiwa pasaran mentah
* tidak mentafsir data
* tidak mengurus jangka hayat
* tidak menyimpan sejarah

**Kod pengguna**:

* mengurus langganan
* menentukan tempoh pemprosesan
* mengira metrik
* membina analitik atau strategi

---

## Ringkasan

Contoh ini menggambarkan corak penstriman data mentah:

**langgan → terima tick mentah → kumpul data → kira statistik**

Perkara utama:

* `on_symbol_tick()` menyampaikan tick pasaran mentah (bid/ask), bukan metrik terbitan
* setiap tick ialah peristiwa pasaran atom
* kod pengguna bertanggungjawab untuk:
  * menyimpan sejarah tick
  * mengira nilai terbitan (spread, purata, min/maks)
  * menentukan jangka hayat strim
  * pasca-pemprosesan data yang dikumpulkan

API bertindak semata-mata sebagai sumber data, manakala semua analitik, pengagregatan, dan tafsiran kekal sepenuhnya di sisi pengguna.

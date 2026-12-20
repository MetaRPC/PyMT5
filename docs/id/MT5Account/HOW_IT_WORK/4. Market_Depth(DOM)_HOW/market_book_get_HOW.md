## market_book_get — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara menggunakan metode asynchronous tingkat rendah `market_book_get()` untuk mendapatkan **snapshot Depth of Market (DOM) saat ini** dan melakukan **perhitungan likuiditas kustom** menurut sisi BUY dan SELL.

Dalam skenario ini, DOM digunakan sebagai sumber keadaan pasar sesaat, sementara semua analitik dan interpretasi dilakukan di sisi klien.

---

## Method Signature

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Poin utama:

* metode ini bersifat asynchronous dan dipanggil dengan `await`
* mengembalikan **snapshot DOM saat ini**, bukan aliran pembaruan
* tidak mengagregasi atau menganalisis data
* mengasumsikan bahwa langganan DOM sudah terbuka

---

## 🧩 Contoh Kode — Menghitung Total Likuiditas

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # 1. Membuka DOM
        await account.market_book_add(symbol)

        # 2. Mendapatkan snapshot DOM saat ini
        dom_data = await account.market_book_get(symbol)

        # 3. Menghitung total volume per sisi
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Total level DOM: {len(dom_data.mql_book_infos)}")
        print(f"  Volume sisi BUY: {buy_volume:.2f} lots")
        print(f"  Volume sisi SELL: {sell_volume:.2f} lots")
        print(f"  Total Volume: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Likuiditas sisi BUY kuat")
            elif sell_percent > 60:
                print("  [SIGNAL] Likuiditas sisi SELL kuat")
            else:
                print("  [SIGNAL] Likuiditas seimbang")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

Contoh ini mendemonstrasikan perhitungan likuiditas lengkap tingkat pengguna berdasarkan data DOM.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Membuka DOM

```python
await account.market_book_add(symbol)
```

Pada langkah ini:

* terminal mulai memelihara order book untuk simbol
* tanpa panggilan ini, `market_book_get` mungkin mengembalikan data kosong

---

### 2️⃣ Mendapatkan Snapshot DOM

```python
dom_data = await account.market_book_get(symbol)
```

Metode mengembalikan:

* sebuah daftar level order `mql_book_infos`
* setiap elemen merepresentasikan satu level order book

Ini adalah **snapshot sesaat**, bukan aliran.

---

### 3️⃣ Memisahkan Order berdasarkan Sisi

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

Order type menentukan sisi pasar:

* SELL — penawaran likuiditas
* BUY — permintaan likuiditas

Interpretasi tipe dilakukan oleh pengguna.

---

### 4️⃣ Agregasi Volume

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

Pada langkah ini:

* volume dijumlahkan menurut sisi
* API tidak melakukan agregasi

---

### 5️⃣ Analitik Tingkat Pengguna

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

Nilai ambang batas:

* dipilih oleh pengguna
* tidak memiliki nilai tetap di API

---

## Peran Metode Tingkat Rendah

Batas tanggung jawab yang jelas:

**`market_book_get()`**:

* mengembalikan keadaan order book saat ini
* tidak menyimpan riwayat
* tidak menghitung likuiditas
* tidak menghasilkan sinyal

**Kode pengguna**:

* mengagregasi volume
* menghitung persentase
* menginterpretasikan keseimbangan penawaran dan permintaan

---

## Ringkasan

Contoh ini mengilustrasikan pola analisis DOM:

> **dapatkan snapshot order book → agregasi level → evaluasi likuiditas → tarik kesimpulan**

Metode `market_book_get()` menyediakan data DOM mentah, sementara semua analitik dan sinyal sepenuhnya dibentuk di sisi pengguna.

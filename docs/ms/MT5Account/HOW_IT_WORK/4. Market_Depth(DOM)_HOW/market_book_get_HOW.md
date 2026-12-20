## market_book_get — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara menggunakan kaedah tak segerak peringkat rendah `market_book_get()` untuk mendapatkan **syot kilat Depth of Market (DOM) semasa** dan melakukan **pengiraan kecairan tersuai** mengikut sisi BUY dan SELL.

Dalam senario ini, DOM digunakan sebagai sumber keadaan pasaran serta-merta, manakala semua analitik dan tafsiran dilakukan di sisi klien.

---

## Tandatangan Kaedah

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Perkara utama:

* kaedah ini tak segerak dan dipanggil dengan `await`
* mengembalikan **syot kilat DOM semasa**, bukan strim kemas kini
* tidak mengagregat atau menganalisis data
* mengandaikan bahawa langganan DOM sudah dibuka

---

## 🧩 Contoh Kod — Mengira Jumlah Kecairan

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

        # 1. Buka DOM
        await account.market_book_add(symbol)

        # 2. Dapatkan syot kilat DOM semasa
        dom_data = await account.market_book_get(symbol)

        # 3. Kira jumlah volum mengikut sisi
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Jumlah aras DOM: {len(dom_data.mql_book_infos)}")
        print(f"  Volum sisi BUY: {buy_volume:.2f} lots")
        print(f"  Volum sisi SELL: {sell_volume:.2f} lots")
        print(f"  Jumlah volum: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Kecairan sisi BUY yang kuat")
            elif sell_percent > 60:
                print("  [SIGNAL] Kecairan sisi SELL yang kuat")
            else:
                print("  [SIGNAL] Kecairan seimbang")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

Contoh ini menunjukkan pengiraan kecairan peringkat pengguna yang lengkap berdasarkan data DOM.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Membuka DOM

```python
await account.market_book_add(symbol)
```

Pada langkah ini:

* terminal mula mengekalkan buku order bagi simbol
* tanpa panggilan ini, `market_book_get` mungkin mengembalikan data kosong

---

### 2️⃣ Mendapatkan Syot Kilat DOM

```python
dom_data = await account.market_book_get(symbol)
```

Kaedah mengembalikan:

* senarai aras order `mql_book_infos`
* setiap elemen mewakili satu aras buku order

Ini ialah **syot kilat serta-merta**, bukan strim.

---

### 3️⃣ Memisahkan Order mengikut Sisi

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

Jenis order menentukan sisi pasaran:

* SELL — tawaran kecairan
* BUY — permintaan kecairan

Tafsiran jenis dilakukan oleh pengguna.

---

### 4️⃣ Pengagregatan Volum

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

Pada langkah ini:

* volum dijumlahkan mengikut sisi
* API tidak melakukan pengagregatan

---

### 5️⃣ Analitik Peringkat Pengguna

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

Nilai ambang:

* dipilih oleh pengguna
* tidak mempunyai nilai tetap dalam API

---

## Peranan Kaedah Peringkat Rendah

Sempadan tanggungjawab yang jelas:

**`market_book_get()`**:

* mengembalikan keadaan buku order semasa
* tidak menyimpan sejarah
* tidak mengira kecairan
* tidak menjana isyarat

**Kod pengguna**:

* mengagregat volum
* mengira peratusan
* mentafsir keseimbangan penawaran dan permintaan

---

## Ringkasan

Contoh ini menggambarkan corak analisis DOM:

> **dapatkan syot kilat buku order → agregat aras → nilai kecairan → buat kesimpulan**

Kaedah `market_book_get()` menyediakan data DOM mentah, manakala semua analitik dan isyarat dibentuk sepenuhnya di sisi pengguna.

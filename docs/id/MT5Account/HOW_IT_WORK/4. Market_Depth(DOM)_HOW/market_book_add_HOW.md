## market_book_add / market_book_get / market_book_release — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan **siklus hidup lengkap bekerja dengan Depth of Market (DOM)**:

1. berlangganan DOM untuk sebuah simbol
2. secara periodik mengambil keadaan order book saat ini
3. menampilkan level order
4. menutup langganan dengan benar

Di sini DOM digunakan sebagai **keadaan pasar langsung** yang diperbarui dari waktu ke waktu, sementara metode tingkat rendah berfungsi sebagai sumber data dan operasi kontrol.

---

## Metode yang Digunakan

Contoh ini menggunakan tiga metode tingkat rendah:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

Peran mereka:

* `market_book_add` — membuka DOM dan mendaftarkan langganan
* `market_book_get` — mengembalikan snapshot order book saat ini
* `market_book_release` — menutup DOM dan melepaskan resource

---

## 🧩 Contoh Kode — Berlangganan dan Memantau DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Berlangganan dan memantau DOM untuk durasi tertentu"""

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
        # 1. Berlangganan DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Tidak dapat berlangganan DOM {symbol}")
            return

        print(f"[SUBSCRIBED] Memantau DOM {symbol} selama {duration} detik\n")

        start_time = asyncio.get_event_loop().time()

        # 2. Membaca snapshot DOM secara periodik
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # bersihkan layar

            print(f"=== {symbol} Market Depth ===")
            print(f"Total level: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Tipe':<10} {'Harga':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. Berhenti berlangganan DOM
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Berhenti memantau DOM {symbol}")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Berlangganan DOM

```python
result = await account.market_book_add(symbol)
```

Pada langkah ini:

* terminal membuka order book untuk simbol
* server mulai mempertahankan keadaan DOM
* sebuah flag keberhasilan operasi dikembalikan

Tanpa langkah ini, `market_book_get` tidak akan bekerja.

---

### 2️⃣ Loop Pemantauan

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

Loop:

* berjalan selama waktu yang ditentukan
* secara teratur meminta keadaan DOM saat ini
* tidak menyimpan riwayat — hanya snapshot saat ini

---

### 3️⃣ Mendapatkan Keadaan Order Book Saat Ini

```python
dom_data = await account.market_book_get(symbol)
```

Metode mengembalikan:

* daftar level order
* setiap level berisi price, volume, dan tipe

Ini adalah **snapshot keadaan pasar pada saat tertentu**.

---

### 4️⃣ Menampilkan Level

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

Kode pengguna:

* memilih berapa banyak level yang ditampilkan
* menginterpretasikan order type (BUY / SELL)
* memformat output

API tidak berpartisipasi dalam visualisasi.

---

### 5️⃣ Menutup Langganan

```python
await account.market_book_release(symbol)
```

Penting:

* DOM harus ditutup secara eksplisit
* ini melepaskan resource di server dan terminal
* tanpa ini, langganan akan tetap aktif

---

## Peran Metode Tingkat Rendah

Batas tanggung jawab yang jelas:

**`market_book_add`**:

* membuka DOM
* mendaftarkan langganan

**`market_book_get`**:

* mengembalikan snapshot order book saat ini
* tidak melakukan streaming data

**`market_book_release`**:

* menutup DOM
* melepaskan resource

**Kode pengguna**:

* menentukan frekuensi polling
* memformat data
* memutuskan berapa lama memantau pasar

---

## Ringkasan

Contoh ini mengilustrasikan pola DOM standar:

> **berlangganan → ambil keadaan secara teratur → proses → berhenti berlangganan dengan benar**

Metode tingkat rendah mengontrol akses DOM, sementara semua logika pemantauan dan penggunaan data tetap berada di sisi pengguna.

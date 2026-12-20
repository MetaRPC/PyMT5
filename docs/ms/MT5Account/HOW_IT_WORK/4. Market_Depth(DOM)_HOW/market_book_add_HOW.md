## market_book_add / market_book_get / market_book_release — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan **kitaran hayat lengkap bekerja dengan Depth of Market (DOM)**:

1. melanggan DOM bagi satu simbol
2. mendapatkan keadaan buku order semasa secara berkala
3. memaparkan aras order
4. menutup langganan dengan betul

Di sini DOM digunakan sebagai **keadaan pasaran langsung** yang dikemas kini dari semasa ke semasa, manakala kaedah peringkat rendah berfungsi sebagai sumber data dan operasi kawalan.

---

## Kaedah yang Digunakan

Contoh ini menggunakan tiga kaedah peringkat rendah:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

Peranan mereka:

* `market_book_add` — membuka DOM dan mendaftarkan langganan
* `market_book_get` — mengembalikan syot kilat buku order semasa
* `market_book_release` — menutup DOM dan melepaskan sumber

---

## 🧩 Contoh Kod — Langgan dan Pantau DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Langgan dan pantau DOM untuk tempoh tertentu"""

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
        # 1. Langgan DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Tidak dapat melanggan DOM {symbol}")
            return

        print(f"[SUBSCRIBED] Memantau DOM {symbol} selama {duration} saat\n")

        start_time = asyncio.get_event_loop().time()

        # 2. Baca syot kilat DOM secara berkala
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # bersihkan skrin

            print(f"=== Kedalaman Pasaran {symbol} ===")
            print(f"Jumlah aras: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Jenis':<10} {'Harga':<15} {'Volum':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. Nyahlanggan daripada DOM
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Berhenti memantau DOM {symbol}")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Melanggan DOM

```python
result = await account.market_book_add(symbol)
```

Pada langkah ini:

* terminal membuka buku order bagi simbol
* pelayan mula mengekalkan keadaan DOM
* satu bendera kejayaan operasi dikembalikan

Tanpa langkah ini, `market_book_get` tidak akan berfungsi.

---

### 2️⃣ Gelung Pemantauan

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

Gelung:

* berjalan untuk masa yang ditentukan
* kerap meminta keadaan DOM semasa
* tidak menyimpan sejarah — hanya syot kilat semasa

---

### 3️⃣ Mendapatkan Keadaan Buku Order Semasa

```python
dom_data = await account.market_book_get(symbol)
```

Kaedah mengembalikan:

* senarai aras order
* setiap aras mengandungi harga, volum, dan jenis

Ini ialah **syot kilat keadaan pasaran pada masa semasa**.

---

### 4️⃣ Memaparkan Aras

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

Kod pengguna:

* memilih berapa banyak aras untuk dipaparkan
* mentafsir jenis order (BUY / SELL)
* memformat output

API tidak mengambil bahagian dalam visualisasi.

---

### 5️⃣ Menutup Langganan

```python
await account.market_book_release(symbol)
```

Penting:

* DOM mesti ditutup secara eksplisit
* ini melepaskan sumber pada pelayan dan terminal
* tanpa ini, langganan akan kekal aktif

---

## Peranan Kaedah Peringkat Rendah

Sempadan tanggungjawab yang jelas:

**`market_book_add`**:

* membuka DOM
* mendaftarkan langganan

**`market_book_get`**:

* mengembalikan syot kilat buku order semasa
* tidak menstrim data

**`market_book_release`**:

* menutup DOM
* melepaskan sumber

**Kod pengguna**:

* menentukan kekerapan tinjauan
* memformat data
* memutuskan berapa lama untuk memantau pasaran

---

## Ringkasan

Contoh ini menggambarkan corak DOM standard:

> **langgan → dapatkan keadaan secara berkala → proses → nyahlanggan dengan betul**

Kaedah peringkat rendah mengawal akses DOM, manakala semua logik pemantauan dan penggunaan data kekal di sisi pengguna.

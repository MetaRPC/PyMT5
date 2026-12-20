## market_book_release — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Kaedah `market_book_release()` direka untuk **menamatkan kerja dengan Depth of Market (DOM) secara eksplisit** bagi satu simbol.

Ia tidak wujud untuk mendapatkan data atau analisis pasaran, tetapi untuk **pengurusan kitaran hayat DOM yang betul sebagai satu sumber**.

Kaedah ini mesti dipanggil **sentiasa** apabila kerja dengan buku order selesai.

---

## Mengapa market_book_release wujud

DOM **bukan permintaan sekali sahaja**, tetapi satu sumber aktif:

* ia dibuka dengan memanggil `market_book_add()`
* dikekalkan oleh pelayan dan terminal
* menggunakan sumber
* wujud dari semasa ke semasa

`market_book_release()` diperlukan untuk **memberitahu sistem secara eksplisit** bahawa:

> "Buku order ini tidak lagi diperlukan, sumber boleh dibebaskan"

Tanpa panggilan ini, DOM dianggap aktif.

---

## Tandatangan Kaedah

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Perkara utama:

* kaedah ini tak segerak
* berfungsi dalam sambungan yang sudah ditubuhkan
* tidak mengembalikan data pasaran
* tidak menutup sambungan ke pelayan

---

## 🧩 Contoh Kod — Nyahlanggan Terjamin melalui Context Manager

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Gagal melanggan DOM {symbol}")

        print(f"[SUBSCRIBED] DOM {symbol}")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] DOM {symbol}")
```

Contoh ini menunjukkan corak penggunaan yang betul untuk `market_book_release()`.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Membuka DOM

```python
await account.market_book_add(symbol)
```

DOM dipindahkan ke keadaan aktif:

* terminal mula mengekalkan buku order
* data menjadi tersedia melalui `market_book_get()`

---

### 2️⃣ Bekerja dengan Buku Order Dalam Context

```python
yield
```

Dalam blok ini:

* DOM dijamin terbuka
* anda boleh meminta keadaannya dengan selamat
* kod pengguna boleh ditamatkan dalam apa jua cara

---

### 3️⃣ Nyahlanggan Automatik

```python
await account.market_book_release(symbol)
```

Kod ini dilaksanakan **sentiasa**:

* pada keluar biasa
* pada `return`
* pada pengecualian

Ini ialah jaminan utama pelepasan sumber yang betul.

---

## Apa market_book_release lakukan dan TIDAK lakukan

**Lakukan:**

* menutup DOM bagi simbol
* melepaskan sumber terminal dan pelayan
* menamatkan langganan buku order

**TIDAK Lakukan:**

* tidak menutup sambungan
* tidak menamatkan sesi dagangan
* tidak mempengaruhi simbol lain
* tidak mengembalikan data

---

## Peranan Kaedah Peringkat Rendah

Sempadan tanggungjawab yang jelas:

**`market_book_release()`**:

* mengurus kitaran hayat DOM
* menamatkan kerja sumber

**Kod pengguna**:

* memutuskan bila DOM tidak lagi diperlukan
* menjamin panggilan pelepasan
* mentakrifkan seni bina (try/finally, context manager, dsb.)

---

## Ringkasan

Kaedah `market_book_release()` dicipta untuk satu tujuan tertentu:

> **menamatkan kerja dengan buku order secara eksplisit dan selamat**

Ia bukan pilihan dan harus dianggap sebagai **langkah wajib** dalam sebarang kerja dengan DOM.

Corak penggunaan yang betul:

> **buka DOM → kerja → sentiasa lepaskan sumber**

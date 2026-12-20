## market_book_release — Cara kerjanya

---

## 📌 Ikhtisar

Metode `market_book_release()` dirancang untuk **mengakhiri pekerjaan dengan Depth of Market (DOM) secara eksplisit** untuk sebuah simbol.

Metode ini tidak ada untuk pengambilan data atau analisis pasar, melainkan untuk **pengelolaan siklus hidup DOM yang benar sebagai sebuah resource**.

Metode ini harus dipanggil **selalu** ketika pekerjaan dengan order book selesai.

---

## Mengapa market_book_release ada

DOM **bukan permintaan sekali pakai**, melainkan sebuah resource aktif:

* dibuka dengan memanggil `market_book_add()`
* dipelihara oleh server dan terminal
* mengonsumsi resource
* ada seiring waktu

`market_book_release()` diperlukan untuk **memberi tahu sistem secara eksplisit** bahwa:

> "Order book ini tidak lagi diperlukan, resource dapat dibebaskan"

Tanpa panggilan ini, DOM dianggap aktif.

---

## Method Signature

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Poin utama:

* metode ini bersifat asynchronous
* bekerja dalam koneksi yang sudah terbentuk
* tidak mengembalikan data pasar
* tidak menutup koneksi ke server

---

## 🧩 Contoh Kode — Berhenti Berlangganan Terjamin via Context Manager

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Gagal berlangganan DOM {symbol}")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")
```

Contoh ini mendemonstrasikan pola penggunaan yang benar untuk `market_book_release()`.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Membuka DOM

```python
await account.market_book_add(symbol)
```

DOM dipindahkan ke keadaan aktif:

* terminal mulai memelihara order book
* data menjadi tersedia melalui `market_book_get()`

---

### 2️⃣ Bekerja dengan Order Book Di Dalam Context

```python
yield
```

Dalam blok ini:

* DOM dijamin terbuka
* Anda dapat dengan aman meminta keadaannya
* kode pengguna dapat berakhir dengan cara apa pun

---

### 3️⃣ Berhenti Berlangganan Otomatis

```python
await account.market_book_release(symbol)
```

Kode ini dieksekusi **selalu**:

* pada keluar normal
* pada `return`
* pada exception

Ini adalah jaminan kunci pelepasan resource yang benar.

---

## Apa yang Dilakukan dan TIDAK Dilakukan market_book_release

**Dilakukan:**

* menutup DOM untuk simbol
* melepaskan resource terminal dan server
* mengakhiri langganan order book

**TIDAK Dilakukan:**

* tidak menutup koneksi
* tidak mengakhiri sesi trading
* tidak memengaruhi simbol lain
* tidak mengembalikan data

---

## Peran Metode Tingkat Rendah

Batas tanggung jawab yang jelas:

**`market_book_release()`**:

* mengelola siklus hidup DOM
* mengakhiri pekerjaan resource

**Kode pengguna**:

* memutuskan kapan DOM tidak lagi diperlukan
* menjamin panggilan release
* mendefinisikan arsitektur (try/finally, context manager, dll.)

---

## Ringkasan

Metode `market_book_release()` dibuat untuk satu tujuan spesifik:

> **mengakhiri pekerjaan dengan order book secara eksplisit dan aman**

Metode ini tidak opsional dan harus dianggap sebagai **langkah wajib** dalam pekerjaan apa pun dengan DOM.

Pola penggunaan yang benar:

> **buka DOM → bekerja → selalu lepaskan resource**

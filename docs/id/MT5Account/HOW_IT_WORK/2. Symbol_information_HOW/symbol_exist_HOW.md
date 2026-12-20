## symbol_exist — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini mendemonstrasikan cara memeriksa **apakah sebuah simbol trading ada di terminal** menggunakan metode asynchronous tingkat rendah `symbol_exist()`.

Metode ini digunakan untuk validasi dasar data masukan: sebelum berlangganan, sebelum trading, atau sebelum memuat parameter simbol.

Metode ini hanya menjawab satu pertanyaan:

> *Apakah simbol dengan nama ini dikenal oleh terminal?*

---

## Method Signature

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Poin utama:

* Metode ini bersifat asynchronous dan harus dipanggil dengan `await`
* `symbol` — nama simbol sebagai string (misalnya, `"EURUSD"`)
* `deadline` dan `cancellation_event` mengontrol waktu eksekusi
* Metode mengembalikan sebuah objek dengan informasi tentang keberadaan simbol

---

## 🧩 Contoh Kode — Memeriksa Beberapa Simbol

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'ada' if exists else 'tidak ditemukan'}")

    return results
```

Dalam contoh ini, `symbol_exist()` digunakan untuk memeriksa daftar simbol secara berurutan.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Iterasi Melalui Daftar Simbol

```python
for symbol in symbols:
```

Fungsi beriterasi melalui daftar string, di mana setiap string adalah nama simbol trading.

Pemeriksaan dilakukan **secara berurutan**, untuk setiap simbol secara terpisah.

---

### 2️⃣ Memeriksa Keberadaan Simbol

```python
data = await account.symbol_exist(symbol=symbol)
```

Pada langkah ini, satu panggilan asynchronous dieksekusi.

* Nama simbol diteruskan ke metode
* Terminal memeriksa apakah simbol tersebut dikenal
* Hasilnya dikembalikan sebagai objek balasan

Metode tidak melempar error jika simbol tidak ditemukan — informasi ini dikembalikan dalam data balasan.

---

### 3️⃣ Mengekstrak Hasil Pemeriksaan

```python
results[symbol] = data.exists
```

Objek balasan berisi field `exists`.

* `True` — simbol ada
* `False` — simbol tidak ditemukan

Hanya fakta ini yang disimpan ke dictionary, tanpa informasi simbol tambahan.

---

### 4️⃣ Memproses Hasil

```python
for symbol, exists in results.items():
```

Setelah semua pemeriksaan selesai, hasil diproses secara terpisah.

Ini memungkinkan:

* Pertama mengumpulkan data
* Kemudian membuat keputusan atau menampilkan informasi

---

### 5️⃣ Menampilkan Informasi

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'ada' if exists else 'tidak ditemukan'}")
```

Logika aplikasi biasa digunakan di sini:

* Sebuah status yang mudah dibaca manusia dibentuk
* Nama simbol dan hasil pemeriksaan ditampilkan

Kode ini tidak memengaruhi pemeriksaan itu sendiri — hanya untuk kemudahan.

---

## Ringkasan

Dalam contoh ini, `symbol_exist()` digunakan sebagai cara sederhana untuk memverifikasi kebenaran nama simbol.

Metode ini dipanggil untuk setiap simbol secara terpisah, mengembalikan informasi tentang keberadaannya, dan semua logika pemrosesan hasil tetap berada di sisi kode pemanggil.

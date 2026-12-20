## symbol_info_integer — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini mendemonstrasikan cara mengambil **properti integer dari simbol trading** menggunakan metode asynchronous tingkat rendah `symbol_info_integer()`.

Metode ini digunakan untuk membaca parameter simbol yang direpresentasikan di MetaTrader sebagai integer: jumlah angka desimal, Spread, trading mode, dan karakteristik numerik lainnya.

Setiap pemanggilan metode meminta **satu properti integer tertentu dari satu simbol**.

---

## Method Signature

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Poin utama:

* Metode ini bersifat asynchronous dan harus dipanggil dengan `await`
* `symbol` — nama simbol trading (misalnya, `"EURUSD"`)
* `property` menentukan **properti integer simbol mana** yang akan diambil
* `deadline` dan `cancellation_event` mengontrol waktu eksekusi
* Metode mengembalikan sebuah objek dengan nilai properti integer

---

## 🧩 Contoh Kode — Mendapatkan Digits dan Spread

```python
# Mendapatkan digits (angka desimal)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")

# Mendapatkan spread dalam points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")
```

Dalam contoh ini, `symbol_info_integer()` digunakan untuk mengambil parameter yang secara langsung memengaruhi perhitungan harga dan kondisi trading simbol.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Meminta Jumlah Angka Desimal

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

Pada langkah ini, satu panggilan asynchronous dieksekusi.

* Nama simbol diteruskan ke metode
* Argumen kedua menentukan tipe properti integer (`SYMBOL_DIGITS`)
* Terminal mengembalikan objek balasan dengan hasilnya

Nilai numeriknya sendiri terletak di field `result.value`.

---

### 2️⃣ Menggunakan Nilai yang Diambil

```python
print(f"Digits: {result.value}")
```

* `result.value` — jumlah angka desimal
* Tipe nilai — `int`
* Nilai dapat digunakan langsung dalam perhitungan harga

Tidak ada panggilan API tambahan yang terjadi pada tahap ini.

---

### 3️⃣ Meminta Spread

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

Metode dipanggil lagi untuk simbol yang sama, tetapi dengan properti yang berbeda.

Penting:

* Setiap panggilan mengambil **tepat satu properti**
* Nilai tidak di-cache secara otomatis
* Setiap properti diminta dengan panggilan terpisah

---

### 4️⃣ Bekerja dengan Nilai Spread

```python
print(f"Spread: {spread_result.value} points")
```

* `spread_result.value` — Spread dalam points
* Nilainya adalah integer
* Digunakan langsung, tanpa konversi

---

## Ringkasan

Dalam contoh ini, `symbol_info_integer()` digunakan sebagai sumber parameter integer simbol trading.

Metode ini dipanggil secara terpisah untuk setiap properti yang diperlukan, dan semua logika untuk menggunakan nilai yang diambil tetap berada di sisi kode pemanggil.

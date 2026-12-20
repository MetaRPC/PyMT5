## symbol_info_integer — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara mendapatkan **sifat integer bagi simbol dagangan** menggunakan kaedah tak segerak peringkat rendah `symbol_info_integer()`.

Kaedah ini digunakan untuk membaca parameter simbol yang diwakili dalam MetaTrader sebagai integer: bilangan tempat perpuluhan, spread, mod dagangan, dan ciri berangka lain.

Setiap panggilan kaedah meminta **satu sifat integer tertentu bagi satu simbol**.

---

## Tandatangan Kaedah

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Perkara utama:

* Kaedah ini tak segerak dan mesti dipanggil dengan `await`
* `symbol` — nama simbol dagangan (contohnya, `"EURUSD"`)
* `property` menentukan **sifat integer yang mana bagi simbol** untuk didapatkan
* `deadline` dan `cancellation_event` mengawal masa pelaksanaan
* Kaedah ini mengembalikan objek dengan nilai sifat integer

---

## 🧩 Contoh Kod — Mendapatkan Digits dan Spread

```python
# Dapatkan digits (tempat perpuluhan)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")

# Dapatkan spread dalam points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")
```

Dalam contoh ini, `symbol_info_integer()` digunakan untuk mendapatkan parameter yang secara langsung mempengaruhi pengiraan harga dan syarat dagangan simbol.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Meminta Bilangan Tempat Perpuluhan

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

Pada langkah ini, satu panggilan tak segerak dilaksanakan.

* Nama simbol dihantar ke kaedah
* Argumen kedua menentukan jenis sifat integer (`SYMBOL_DIGITS`)
* Terminal mengembalikan objek balasan dengan hasilnya

Nilai berangka itu sendiri terletak dalam medan `result.value`.

---

### 2️⃣ Menggunakan Nilai yang Didapatkan

```python
print(f"Digits: {result.value}")
```

* `result.value` — bilangan tempat perpuluhan
* Jenis nilai — `int`
* Nilai boleh digunakan secara langsung dalam pengiraan harga

Tiada panggilan API tambahan berlaku pada peringkat ini.

---

### 3️⃣ Meminta Spread

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

Kaedah dipanggil semula untuk simbol yang sama, tetapi dengan sifat yang berbeza.

Penting:

* Setiap panggilan mendapatkan **tepat satu sifat**
* Nilai tidak disimpan dalam cache secara automatik
* Setiap sifat diminta dengan panggilan yang berasingan

---

### 4️⃣ Bekerja dengan Nilai Spread

```python
print(f"Spread: {spread_result.value} points")
```

* `spread_result.value` — spread dalam points
* Nilai ialah integer
* Digunakan secara langsung, tanpa penukaran

---

## Ringkasan

Dalam contoh ini, `symbol_info_integer()` digunakan sebagai sumber parameter integer simbol dagangan.

Kaedah ini dipanggil secara berasingan untuk setiap sifat yang diperlukan, dan semua logik untuk menggunakan nilai yang didapatkan kekal di sisi kod pemanggil.

## symbol_info_double — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini mendemonstrasikan cara mengambil **properti numerik dari simbol trading** menggunakan metode asynchronous tingkat rendah `symbol_info_double()`.

Metode ini digunakan untuk membaca parameter simbol yang direpresentasikan di MetaTrader sebagai angka floating-point: swap, Spread, langkah harga, jarak minimum, dan karakteristik trading lainnya.

Setiap pemanggilan metode meminta **satu properti numerik tertentu dari satu simbol**.

---

## Method Signature

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Poin utama:

* Metode ini bersifat asynchronous dan harus dipanggil dengan `await`
* `symbol` — nama simbol trading (misalnya, `"GBPUSD"`)
* `property` menentukan **properti numerik simbol mana** yang akan diambil
* `deadline` dan `cancellation_event` mengontrol waktu eksekusi
* Metode mengembalikan sebuah objek dengan nilai properti numerik

---

## 🧩 Contoh Kode — Mendapatkan Kadar Swap untuk Sebuah Simbol

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # Mendapatkan long swap
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Mendapatkan short swap
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap untuk {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

Dalam contoh ini, `symbol_info_double()` digunakan untuk mengambil nilai swap untuk posisi long dan short pada satu simbol.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Meminta Properti Numerik Simbol

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

Pada langkah ini, satu panggilan asynchronous dieksekusi.

* Nama simbol diteruskan ke metode
* Argumen kedua menentukan tipe properti numerik
* Sebuah permintaan ke terminal dieksekusi

Hasilnya adalah objek balasan yang berisi nilai properti.

---

### 2️⃣ Panggilan Berulang untuk Properti Lain

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

Metode dipanggil lagi, tetapi dengan nilai `property` yang berbeda.

Penting:

* Setiap panggilan meminta **tepat satu properti**
* Nilai tidak di-cache
* Setiap parameter diambil dengan permintaan terpisah

---

### 3️⃣ Mengekstrak Nilai Numerik

```python
long_swap_data.value
short_swap_data.value
```

Objek yang dikembalikan berisi field `value`.

* Field ini menyimpan nilai properti numerik
* Tipe nilai adalah `float`

Setelah mengekstrak `.value`, Anda dapat bekerja dengan angka tersebut sebagai nilai Python biasa.

---

### 4️⃣ Menggunakan Data yang Diambil

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

Nilai yang diambil digabungkan ke dalam sebuah dictionary.

Ini dilakukan semata-mata untuk kemudahan kode pemanggil — metode `symbol_info_double()`:

* Tidak menggabungkan properti
* Tidak menginterpretasikan nilai
* Tidak mengetahui bagaimana nilai tersebut akan digunakan

---

## Ringkasan

Dalam contoh ini, `symbol_info_double()` digunakan sebagai sumber parameter numerik simbol trading.

Metode ini dipanggil sebanyak properti yang perlu diambil, dan semua logika pemrosesan dan penggabungan data dilakukan di sisi pengguna.

## symbol_info_double — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara mendapatkan **sifat berangka bagi simbol dagangan** menggunakan kaedah tak segerak peringkat rendah `symbol_info_double()`.

Kaedah ini digunakan untuk membaca parameter simbol yang diwakili dalam MetaTrader sebagai nombor titik terapung: swap, spread, langkah harga, jarak minimum, dan ciri dagangan lain.

Setiap panggilan kaedah meminta **satu sifat berangka tertentu bagi satu simbol**.

---

## Tandatangan Kaedah

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Perkara utama:

* Kaedah ini tak segerak dan mesti dipanggil dengan `await`
* `symbol` — nama simbol dagangan (contohnya, `"GBPUSD"`)
* `property` menentukan **sifat berangka yang mana bagi simbol** untuk didapatkan
* `deadline` dan `cancellation_event` mengawal masa pelaksanaan
* Kaedah ini mengembalikan objek dengan nilai sifat berangka

---

## 🧩 Contoh Kod — Mendapatkan Kadar Swap untuk Simbol

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # Dapatkan swap long
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Dapatkan swap short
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

Dalam contoh ini, `symbol_info_double()` digunakan untuk mendapatkan nilai swap bagi posisi long dan short untuk satu simbol.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Meminta Sifat Berangka Simbol

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

Pada langkah ini, satu panggilan tak segerak dilaksanakan.

* Nama simbol dihantar ke kaedah
* Argumen kedua menentukan jenis sifat berangka
* Satu permintaan ke terminal dilaksanakan

Hasilnya ialah objek balasan yang mengandungi nilai sifat.

---

### 2️⃣ Panggilan Berulang untuk Sifat Lain

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

Kaedah dipanggil semula, tetapi dengan nilai `property` yang berbeza.

Penting:

* Setiap panggilan meminta **tepat satu sifat**
* Nilai tidak disimpan dalam cache
* Setiap parameter didapatkan dengan permintaan yang berasingan

---

### 3️⃣ Mengekstrak Nilai Berangka

```python
long_swap_data.value
short_swap_data.value
```

Objek yang dikembalikan mengandungi medan `value`.

* Medan ini memegang nilai sifat berangka
* Jenis nilai ialah `float`

Selepas mengekstrak `.value`, anda boleh bekerja dengan nombor sebagai nilai Python biasa.

---

### 4️⃣ Menggunakan Data yang Didapatkan

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

Nilai yang didapatkan digabungkan ke dalam satu kamus.

Ini dilakukan semata-mata untuk kemudahan kod pemanggil — kaedah `symbol_info_double()`:

* Tidak menggabungkan sifat
* Tidak mentafsir nilai
* Tidak tahu bagaimana ia akan digunakan

---

## Ringkasan

Dalam contoh ini, `symbol_info_double()` digunakan sebagai sumber parameter berangka simbol dagangan.

Kaedah ini dipanggil sebanyak jumlah sifat yang perlu didapatkan, dan semua logik pemprosesan dan penggabungan data dilaksanakan di sisi pengguna.

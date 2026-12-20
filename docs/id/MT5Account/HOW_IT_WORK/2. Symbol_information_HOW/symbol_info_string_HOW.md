## symbol_info_string — Cara kerjanya (SYMBOL_PATH)

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara menggunakan metode asynchronous tingkat rendah `symbol_info_string()` untuk mengambil properti string dari sebuah simbol dan menguraikannya di tingkat kode aplikasi.

Contoh ini menggunakan properti `SYMBOL_PATH`, yang mendeskripsikan lokasi simbol dalam hierarki Market Watch terminal MetaTrader.

---

## Method Signature

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Poin utama:

* Metode ini bersifat asynchronous dan dipanggil dengan `await`
* `symbol` — nama simbol trading
* `property` menentukan properti string simbol mana yang akan diambil
* Metode mengembalikan sebuah objek yang berisi nilai properti string

---

## 🧩 Contoh Kode — Mengambil dan menguraikan path simbol

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"Path Simbol: {path}")
print(f"Hierarki: {' > '.join(folders)}")
```

Dalam contoh ini, metode `symbol_info_string()` digunakan untuk mengambil path simbol, setelah itu string tersebut diuraikan menjadi level-level terpisah.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Meminta Properti String Simbol

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

Pada langkah ini:

* satu panggilan asynchronous dilakukan
* nama simbol dan tipe properti string diteruskan ke terminal
* sebuah objek balasan dikembalikan

Metode itu sendiri tidak menginterpretasikan nilai — ia hanya mengembalikan string yang terkait dengan simbol.

---

### 2️⃣ Mengekstrak Nilai

```python
path = result.value
```

Di sini:

* `result.value` — string Python biasa
* contoh nilai:

```
Forex\\Majors\\EURUSD
```

Setelah baris ini, pekerjaan API selesai, hanya nilai lokal yang digunakan selanjutnya.

---

### 3️⃣ Menguraikan String Menjadi Level

```python
folders = path.split("\\")
```

Pemisah level adalah karakter `\\`.

Hasilnya adalah daftar string:

```python
["Forex", "Majors", "EURUSD"]
```

Penguraian string dilakukan sepenuhnya di sisi kode pengguna.

---

### 4️⃣ Representasi yang Mudah Dibaca Manusia

```python
print(f"Hierarki: {' > '.join(folders)}")
```

Langkah ini tidak terkait dengan API.

Ini hanya diperlukan untuk:

* tampilan visual hierarki
* debugging
* output antarmuka

---

## Apa Arti SYMBOL_PATH

`SYMBOL_PATH` adalah deskripsi string tentang **di mana simbol berada dalam pohon Market Watch** terminal MetaTrader.

Elemen terakhir dari path selalu sesuai dengan simbol itu sendiri, sementara semua elemen sebelumnya adalah grup tempat simbol ditampilkan.

Sebagai contoh:

```
Forex\\Majors\\EURUSD
```

berarti:

> simbol `EURUSD` berada dalam grup `Majors`, yang berada dalam grup `Forex`

---

## Catatan Penting

Struktur `SYMBOL_PATH`:

* tidak terstandardisasi
* dapat berbeda antar broker
* dapat memiliki kedalaman yang berbeda

Oleh karena itu, path harus dianggap sebagai **metadata deskriptif**, bukan sebagai format yang ketat.

---

## Ringkasan

Dalam contoh ini, `symbol_info_string()` digunakan untuk mengambil properti string dari sebuah simbol dan menguraikannya dalam kode aplikasi.

Metode mengembalikan string tanpa interpretasi, sementara semua logika untuk menganalisis dan menggunakan nilai sepenuhnya berada di sisi pengguna.

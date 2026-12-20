## symbol_info_string — Cara ia berfungsi (SYMBOL_PATH)

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara menggunakan kaedah tak segerak peringkat rendah `symbol_info_string()` untuk mendapatkan sifat string bagi satu simbol dan menghuraikannya pada peringkat kod aplikasi.

Contoh ini menggunakan sifat `SYMBOL_PATH`, yang menerangkan lokasi simbol dalam hierarki Market Watch terminal MetaTrader.

---

## Tandatangan Kaedah

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Perkara utama:

* Kaedah ini tak segerak dan dipanggil dengan `await`
* `symbol` — nama simbol dagangan
* `property` menentukan sifat string yang mana bagi simbol untuk didapatkan
* Kaedah ini mengembalikan objek yang mengandungi nilai sifat string

---

## 🧩 Contoh Kod — Mendapatkan dan menghuraikan laluan simbol

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"Laluan Simbol: {path}")
print(f"Hierarki: {' > '.join(folders)}")
```

Dalam contoh ini, kaedah `symbol_info_string()` digunakan untuk mendapatkan laluan simbol, selepas itu string dihuraikan kepada peringkat berasingan.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Meminta Sifat String Simbol

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

Pada langkah ini:

* satu panggilan tak segerak dilakukan
* nama simbol dan jenis sifat string dihantar ke terminal
* satu objek balasan dikembalikan

Kaedah itu sendiri tidak mentafsir nilai — ia hanya mengembalikan string yang dikaitkan dengan simbol.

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

Selepas baris ini, kerja API selesai, hanya nilai setempat digunakan seterusnya.

---

### 3️⃣ Menghuraikan String kepada Peringkat

```python
folders = path.split("\\")
```

Pemisah peringkat ialah aksara `\\`.

Hasilnya ialah senarai string:

```python
["Forex", "Majors", "EURUSD"]
```

Penghuraian string dilakukan sepenuhnya di sisi kod pengguna.

---

### 4️⃣ Perwakilan Boleh Dibaca Manusia

```python
print(f"Hierarki: {' > '.join(folders)}")
```

Langkah ini tidak berkaitan dengan API.

Ia hanya diperlukan untuk:

* paparan visual hierarki
* penyahpepijatan
* output antara muka

---

## Apa Maksud SYMBOL_PATH

`SYMBOL_PATH` ialah penerangan string tentang **di mana simbol terletak dalam pokok Market Watch** terminal MetaTrader.

Elemen terakhir laluan sentiasa sepadan dengan simbol itu sendiri, manakala semua elemen sebelumnya ialah kumpulan di mana ia dipaparkan.

Contohnya:

```
Forex\\Majors\\EURUSD
```

bermaksud:

> simbol `EURUSD` terletak dalam kumpulan `Majors`, yang berada dalam kumpulan `Forex`

---

## Nota Penting

Struktur `SYMBOL_PATH`:

* tidak diseragamkan
* mungkin berbeza antara broker
* mungkin mempunyai kedalaman yang berbeza

Oleh itu, laluan harus dianggap sebagai **metadata deskriptif**, bukan sebagai format yang tegas.

---

## Ringkasan

Dalam contoh ini, `symbol_info_string()` digunakan untuk mendapatkan sifat string bagi satu simbol dan menghuraikannya dalam kod aplikasi.

Kaedah ini mengembalikan string tanpa tafsiran, manakala semua logik untuk menganalisis dan menggunakan nilai adalah sepenuhnya di sisi pengguna.

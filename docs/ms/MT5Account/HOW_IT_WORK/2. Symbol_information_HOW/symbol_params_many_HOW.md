## symbol_params_many — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara menggunakan kaedah tak segerak peringkat rendah `symbol_params_many()` untuk mendapatkan **parameter bagi semua simbol** menggunakan pemuatan penghalamanan.

Kaedah `symbol_params_many()` direka untuk mendapatkan maklumat berkelompok bagi berbilang simbol sekaligus. Oleh kerana bilangan simbol boleh besar, API menggunakan **penghalamanan**.

---

## Tandatangan Kaedah

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Perkara utama:

* Kaedah ini tak segerak dan dipanggil dengan `await`
* Parameter permintaan dihantar melalui objek `SymbolParamsManyRequest`
* Tetapan penghalamanan ditentukan dalam permintaan
* Kaedah ini mengembalikan satu halaman data setiap panggilan

---

## 🧩 Contoh Kod — Mengulang melalui semua halaman

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"Halaman {page_number}: Mendapatkan {len(data.symbol_infos)} simbol")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Jumlah simbol didapatkan: {len(all_symbols)}")
    return all_symbols
```

Dalam contoh ini, kaedah `symbol_params_many()` digunakan di dalam satu gelung untuk mendapatkan semua halaman secara berurutan.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Memulakan Parameter Penghalamanan

```python
page_number = 0
items_per_page = 100
```

* `page_number` menentukan nombor halaman (penomboran bermula dari `0`)
* `items_per_page` menentukan bilangan maksimum simbol setiap halaman

Saiz halaman dipilih oleh pengguna berdasarkan keseimbangan antara kelajuan dan jumlah data.

---

### 2️⃣ Membentuk Permintaan

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

Pada setiap langkah gelung:

* satu objek permintaan baharu dicipta
* parameter halaman semasa ditetapkan di dalamnya

Kaedah ini tidak menyimpan keadaan penghalamanan — semua pengurusan halaman adalah di sisi kod pengguna.

---

### 3️⃣ Mendapatkan Satu Halaman Data

```python
data = await account.symbol_params_many(request)
```

Pada langkah ini:

* satu panggilan tak segerak dilakukan
* pelayan mengembalikan satu halaman simbol
* balasan mengandungi:

  * senarai parameter simbol bagi halaman semasa
  * jumlah bilangan simbol (`symbols_total`)

---

### 4️⃣ Mengumpulkan Hasil

```python
all_symbols.extend(data.symbol_infos)
```

Data yang didapatkan ditambah ke senarai keseluruhan.

API tidak mengagregat halaman secara automatik — ini dilakukan secara manual dalam kod pengguna.

---

### 5️⃣ Syarat Keluar Gelung

```python
if len(all_symbols) >= data.symbols_total:
    break
```

Gelung ditamatkan apabila:

* bilangan simbol yang dikumpulkan mencapai jumlah kiraan

---

```python
if len(data.symbol_infos) == 0:
    break
```

Semakan keselamatan tambahan:

* jika pelayan mengembalikan halaman kosong
* permintaan lanjut tidak masuk akal

---

### 6️⃣ Beralih ke Halaman Seterusnya

```python
page_number += 1
```

Selepas memproses halaman semasa, nombor ditambah dan gelung diteruskan.

---

## Peranan Kaedah Peringkat Rendah

Sempadan tanggungjawab yang jelas:

**`symbol_params_many()`**:

* mengembalikan satu halaman parameter simbol
* melaporkan jumlah bilangan simbol
* tidak mengurus penghalamanan
* tidak mengagregat data

**`get_all_symbols()`**:

* mengurus nombor halaman
* mengumpulkan hasil
* menentukan syarat penamatan
* membentuk senarai akhir

---

## Ringkasan

Contoh ini menunjukkan corak standard bekerja dengan kaedah peringkat rendah berpenghalamanan:

> **minta halaman → proses data → semak syarat → minta halaman seterusnya**

Kaedah `symbol_params_many()` menyediakan akses kepada data mengikut halaman, manakala semua logik pengulangan dan pengagregatan dilaksanakan di sisi kod pengguna.

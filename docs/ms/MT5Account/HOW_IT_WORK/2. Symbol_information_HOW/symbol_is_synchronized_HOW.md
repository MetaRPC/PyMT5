## symbol_is_synchronized — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara menggunakan kaedah tak segerak peringkat rendah `symbol_is_synchronized()` untuk menentukan **sama ada simbol sedia untuk digunakan**, dan cara melaksanakan penantian penyegerakan simbol dengan pelayan berdasarkannya.

Penyegerakan simbol bermaksud bahawa:

* terminal telah memuatkan data bagi instrumen
* simbol tersedia untuk mendapatkan sebut harga, sesi, dan tick

Sebelum penyegerakan selesai, banyak kaedah pasaran mungkin mengembalikan data kosong atau tidak betul.

---

## Tandatangan Kaedah

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Perkara utama:

* Kaedah ini tak segerak dan dipanggil dengan `await`
* `symbol` — nama simbol dagangan
* Kaedah ini mengembalikan objek dengan bendera penyegerakan
* Kaedah ini tidak memulakan penyegerakan, ia hanya melaporkan keadaan semasa

---

## 🧩 Contoh Kod — Menunggu penyegerakan simbol

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} sudah disegerakkan")
        return True

    print(f"Memilih {symbol}...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} disegerakkan selepas {attempt + 1} percubaan")
            return True

        print(f"Percubaan {attempt + 1}/{max_retries}: masih menunggu...")

    print(f"Gagal menyegerakkan {symbol} selepas {max_retries} percubaan")
    return False
```

Contoh ini menunjukkan corak biasa: **semak → mulakan → tunggu → semak semula**.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Menyemak Keadaan Penyegerakan Semasa

```python
result = await account.symbol_is_synchronized(symbol)
```

Pada langkah ini:

* satu panggilan tak segerak dilakukan
* pelayan melaporkan sama ada simbol disegerakkan
* hasilnya tersedia dalam medan `result.synchronized`

Jika nilainya `True`, tiada kerja tambahan diperlukan.

---

### 2️⃣ Memilih Simbol dalam Terminal

```python
await account.symbol_select(symbol, True)
```

Jika simbol belum lagi disegerakkan:

* ia dipilih (ditambah) secara paksa ke Market Watch
* ini memulakan proses pemuatan data bagi simbol

Penting: penyegerakan tidak berlaku serta-merta.

---

### 3️⃣ Semakan Berulang dengan Penantian

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

Penantian dengan kelewatan yang meningkat dilaksanakan:

* percubaan pertama — selepas 0.5 saat
* kelewatan secara beransur-ansur meningkat selepas itu

Ini membolehkan pelayan menyelesaikan pemuatan data.

---

### 4️⃣ Menyemak Hasil Selepas Penantian

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

Selepas setiap jeda:

* semakan semula dilakukan
* jika penyegerakan selesai, fungsi mengembalikan `True`

---

### 5️⃣ Mengendalikan Penyegerakan Gagal

```python
print(f"Gagal menyegerakkan {symbol} selepas {max_retries} percubaan")
return False
```

Jika selepas semua percubaan simbol tidak disegerakkan:

* ia dianggap tidak tersedia
* tiada kerja lanjut dengannya dilakukan

---

## Peranan Kaedah Peringkat Rendah

Sempadan tanggungjawab yang jelas:

**`symbol_is_synchronized()`**:

* melaporkan keadaan penyegerakan simbol semasa
* tidak memulakan pemuatan data
* tidak menunggu penyegerakan selesai

**`ensure_symbol_synchronized()`**:

* memutuskan apa yang perlu dilakukan apabila penyegerakan tiada
* memulakan pemilihan simbol
* melaksanakan penantian dan percubaan semula
* membuat keputusan akhir

---

## Ringkasan

Contoh ini menggambarkan corak biasa bekerja dengan keadaan dalam API peringkat rendah:

> **semak keadaan → mulakan tindakan → semak semula → keputusan**

Kaedah `symbol_is_synchronized()` menyediakan hanya maklumat tentang keadaan semasa, manakala semua logik untuk menunggu dan mengurus proses penyegerakan dilaksanakan di sisi kod pengguna.

## symbol_is_synchronized — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara menggunakan metode asynchronous tingkat rendah `symbol_is_synchronized()` untuk menentukan **apakah sebuah simbol siap untuk digunakan**, dan cara mengimplementasikan penungguan sinkronisasi simbol dengan server berdasarkan metode tersebut.

Sinkronisasi simbol berarti bahwa:

* terminal telah memuat data untuk instrumen
* simbol tersedia untuk mengambil kuotasi, sesi, dan tick

Sebelum sinkronisasi selesai, banyak metode pasar mungkin mengembalikan data kosong atau tidak benar.

---

## Method Signature

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Poin utama:

* Metode ini bersifat asynchronous dan dipanggil dengan `await`
* `symbol` — nama simbol trading
* Metode mengembalikan sebuah objek dengan flag sinkronisasi
* Metode tidak memulai sinkronisasi, ia hanya melaporkan keadaan saat ini

---

## 🧩 Contoh Kode — Menunggu sinkronisasi simbol

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} sudah tersinkronisasi")
        return True

    print(f"Memilih {symbol}...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} tersinkronisasi setelah {attempt + 1} percobaan")
            return True

        print(f"Percobaan {attempt + 1}/{max_retries}: masih menunggu...")

    print(f"Gagal menyinkronkan {symbol} setelah {max_retries} percobaan")
    return False
```

Contoh ini mendemonstrasikan pola yang khas: **periksa → mulai → tunggu → periksa ulang**.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Memeriksa Keadaan Sinkronisasi Saat Ini

```python
result = await account.symbol_is_synchronized(symbol)
```

Pada langkah ini:

* satu panggilan asynchronous dilakukan
* server melaporkan apakah simbol tersinkronisasi
* hasilnya tersedia di field `result.synchronized`

Jika nilainya `True`, tidak diperlukan pekerjaan tambahan.

---

### 2️⃣ Memilih Simbol di Terminal

```python
await account.symbol_select(symbol, True)
```

Jika simbol belum tersinkronisasi:

* simbol dipilih (ditambahkan) secara paksa ke Market Watch
* ini memulai proses pemuatan data untuk simbol

Penting: sinkronisasi tidak terjadi secara instan.

---

### 3️⃣ Pemeriksaan Berulang dengan Penungguan

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

Penungguan dengan penundaan yang meningkat diimplementasikan:

* percobaan pertama — setelah 0.5 detik
* penundaan secara bertahap meningkat setelahnya

Ini memungkinkan server menyelesaikan pemuatan data.

---

### 4️⃣ Memeriksa Hasil Setelah Penungguan

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

Setelah setiap jeda:

* pemeriksaan ulang dilakukan
* jika sinkronisasi selesai, fungsi mengembalikan `True`

---

### 5️⃣ Menangani Sinkronisasi yang Gagal

```python
print(f"Gagal menyinkronkan {symbol} setelah {max_retries} percobaan")
return False
```

Jika setelah semua percobaan simbol tidak tersinkronisasi:

* simbol dianggap tidak tersedia
* tidak ada pekerjaan lebih lanjut dengannya yang dilakukan

---

## Peran Metode Tingkat Rendah

Batas tanggung jawab yang jelas:

**`symbol_is_synchronized()`**:

* melaporkan keadaan sinkronisasi simbol saat ini
* tidak memulai pemuatan data
* tidak menunggu sinkronisasi selesai

**`ensure_symbol_synchronized()`**:

* memutuskan apa yang harus dilakukan ketika sinkronisasi tidak ada
* memulai pemilihan simbol
* mengimplementasikan penungguan dan percobaan ulang
* membuat keputusan akhir

---

## Ringkasan

Contoh ini mengilustrasikan pola yang khas dalam bekerja dengan keadaan pada API tingkat rendah:

> **periksa keadaan → mulai tindakan → periksa ulang → keputusan**

Metode `symbol_is_synchronized()` hanya menyediakan informasi tentang keadaan saat ini, sementara semua logika untuk menunggu dan mengelola proses sinkronisasi diimplementasikan di sisi kode pengguna.

## symbol_select — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara menggunakan metode asynchronous tingkat rendah `symbol_select()` untuk **mengelola konten Market Watch** — menambah dan menghapus simbol.

Contoh ini mengimplementasikan tugas praktis: membersihkan Market Watch dari semua simbol kecuali daftar yang telah ditentukan sebelumnya.

---

## Method Signature

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Poin utama:

* Metode ini bersifat asynchronous dan dipanggil dengan `await`
* `symbol` — nama simbol trading
* `select=True` menambahkan simbol ke Market Watch
* `select=False` menghapus simbol dari Market Watch
* Metode mengembalikan hasil operasi

---

## 🧩 Contoh Kode — Pembersihan Market Watch

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Dihapus: {symbol}")

    print(f"Menghapus {len(removed)} simbol dari Market Watch")
    return removed
```

Contoh ini mendemonstrasikan penggunaan praktis `symbol_select()` untuk mengelola daftar simbol yang ditampilkan.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Mendapatkan Jumlah Simbol yang Terpilih

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

Pada langkah ini:

* jumlah simbol di Market Watch diminta
* nilai ini digunakan sebagai batas iterasi

---

### 2️⃣ Beriterasi Melalui Simbol Berdasarkan Indeks

```python
for i in range(total):
```

Kode secara berurutan beriterasi melalui semua simbol yang saat ini ditambahkan ke Market Watch.

---

### 3️⃣ Mendapatkan Nama Simbol

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

Pada langkah ini:

* nama simbol diperoleh berdasarkan indeks
* nama digunakan untuk memutuskan penghapusan

---

### 4️⃣ Menghapus Simbol dari Market Watch

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

Jika simbol tidak ada dalam daftar `keep_symbols`:

* `symbol_select()` dipanggil dengan `select=False`
* sebuah perintah dikirim ke terminal untuk menghapus simbol dari Market Watch

---

### 5️⃣ Memeriksa Hasil Operasi

```python
if data.success:
```

Metode mengembalikan sebuah objek dengan flag `success`:

* `True` — operasi selesai dengan sukses
* `False` — operasi tidak selesai

Kode pengguna memutuskan bagaimana menginterpretasikan hasil.

---

## Peran Metode Tingkat Rendah

Batas tanggung jawab yang jelas:

**`symbol_select()`**:

* menambah atau menghapus simbol dari Market Watch
* melakukan satu operasi tertentu
* mengembalikan hasil operasi

**`cleanup_market_watch()`**:

* menentukan simbol mana yang akan disimpan
* mengelola iterasi daftar
* memutuskan penghapusan
* mengagregasi hasil

---

## Ringkasan

Contoh ini mengilustrasikan pola pengelolaan keadaan melalui API tingkat rendah:

> **dapatkan keadaan saat ini → buat keputusan → ubah keadaan → periksa hasil**

Metode `symbol_select()` melakukan operasi atomik menambah atau menghapus simbol, sementara semua logika pengelolaan Market Watch diimplementasikan di sisi kode pengguna.

## symbol_name — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara mengambil **nama simbol trading berdasarkan indeks** menggunakan metode asynchronous tingkat rendah `symbol_name()` dan cara membangun daftar simbol secara aman dengan penanganan error berdasarkan metode tersebut.

Metode `symbol_name()` itu sendiri sangat sederhana — ia mengembalikan nama simbol berdasarkan indeks yang diberikan. Namun, dalam praktiknya, metode ini hampir selalu digunakan **berpasangan dengan `symbols_total()`** dan di dalam sebuah loop.

---

## Method Signature

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Poin utama:

* Metode ini bersifat asynchronous dan dipanggil dengan `await`
* `index` — indeks simbol (penomoran dimulai dari `0`)
* `selected` menentukan dari mana daftar simbol diambil:

  * `True` — hanya simbol dari Market Watch
  * `False` — semua simbol yang tersedia
* Metode mengembalikan sebuah objek dengan nama simbol

---

## 🧩 Contoh Kode — Pengambilan daftar simbol secara aman

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Kesalahan mengambil simbol pada indeks {i}: {e}")
                continue

        print(f"Berhasil mengambil {len(symbols)} dari {total} simbol")

    except Exception as e:
        print(f"Kesalahan mengambil jumlah simbol: {e}")

    return symbols
```

Contoh ini mendemonstrasikan cara yang tahan terhadap error untuk beriterasi melalui daftar simbol.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Mendapatkan Jumlah Simbol

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

Pada langkah ini:

* sebuah panggilan tingkat rendah terpisah dilakukan
* server mengembalikan jumlah total simbol
* nilai ini digunakan sebagai batas loop

Tanpa langkah ini, mustahil menggunakan `symbol_name()` dengan benar.

---

### 2️⃣ Beriterasi Melalui Indeks

```python
for i in range(total):
```

Kode beriterasi melalui semua indeks yang mungkin:

* setiap indeks sesuai dengan satu simbol
* urutan ditentukan oleh server

Indeks bukan identifier yang stabil untuk simbol.

---

### 3️⃣ Mendapatkan Nama Simbol Berdasarkan Indeks

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

Pada langkah ini:

* satu panggilan asynchronous dilakukan
* server mengembalikan nama simbol untuk indeks yang diberikan
* nama tersedia di field `symbol_data.name`

Metode tidak mengembalikan informasi tambahan apa pun tentang simbol.

---

### 4️⃣ Penanganan Error Lokal

```python
except Exception as e:
    print(f"Kesalahan mengambil simbol pada indeks {i}: {e}")
    continue
```

Di sini, logika perlindungan yang penting diimplementasikan:

* error saat mengambil satu simbol tidak menghentikan seluruh proses
* indeks yang bermasalah cukup dilewati
* loop berlanjut

Ini sangat penting saat bekerja dengan daftar simbol yang besar.

---

### 5️⃣ Menangani Error Jumlah Simbol

```python
except Exception as e:
    print(f"Kesalahan mengambil jumlah simbol: {e}")
```

Jika jumlah total simbol tidak dapat diambil:

* iterasi lebih lanjut mustahil
* fungsi mengembalikan daftar kosong

---

## Peran Metode Tingkat Rendah

Batas tanggung jawab yang jelas:

**`symbol_name()`**:

* mengembalikan nama simbol berdasarkan indeks
* tidak mengetahui jumlah total simbol
* tidak mengelola iterasi daftar
* tidak menangani error iterasi

**`get_symbols_safe()`**:

* mengambil jumlah simbol
* mengelola loop
* menangani error
* membentuk daftar akhir

---

## Ringkasan

Contoh ini mengilustrasikan pola standar bekerja dengan metode tingkat rendah berbasis indeks:

> **dapatkan ukuran → iterasi → tangani error → kumpulkan hasil**

Metode `symbol_name()` menyediakan akses data minimal, sementara semua logika iterasi dan ketahanan diimplementasikan di sisi kode pengguna.

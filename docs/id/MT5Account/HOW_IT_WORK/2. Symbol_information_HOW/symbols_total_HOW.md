## symbols_total — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara menggunakan metode asynchronous tingkat rendah `symbols_total()` untuk mendapatkan **jumlah simbol trading** dan menghitung penggunaan Market Watch berdasarkan metode tersebut.

Metode `symbols_total()` hanya mengembalikan nilai numerik — jumlah total simbol. Semua analitik dan interpretasi dilakukan di sisi kode pengguna.

---

## Method Signature

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Poin utama:

* Metode ini bersifat asynchronous dan dipanggil dengan `await`
* `selected_only=True` — hanya menghitung simbol dari Market Watch
* `selected_only=False` — menghitung semua simbol yang tersedia di server
* Metode mengembalikan sebuah objek dengan nilai numerik `total`

---

## 🧩 Contoh Kode — Perhitungan Penggunaan Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Penggunaan Market Watch:")
    print(f"  Menggunakan {used} dari {total} simbol ({usage_pct:.1f}%)")

    return result
```

Dalam contoh ini, metode dipanggil dua kali dengan parameter yang berbeda untuk membandingkan jumlah total simbol dan jumlah simbol yang ditambahkan ke Market Watch.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Mendapatkan Jumlah Total Simbol

```python
all_data = await account.symbols_total(selected_only=False)
```

Pada langkah ini:

* satu panggilan asynchronous dilakukan
* server mengembalikan jumlah semua simbol yang tersedia di platform
* nilai tersedia di field `all_data.total`

---

### 2️⃣ Mendapatkan Jumlah Simbol Market Watch

```python
mw_data = await account.symbols_total(selected_only=True)
```

Di sini metode digunakan lagi, tetapi untuk irisan data yang berbeda:

* hanya simbol yang ditambahkan ke Market Watch yang dihitung
* hasilnya juga dikembalikan di field `mw_data.total`

---

### 3️⃣ Mengekstrak Nilai Numerik

```python
total = all_data.total
used = mw_data.total
```

Pada tahap ini:

* API tidak lagi digunakan
* pekerjaan biasa dengan angka di Python mengikuti

---

### 4️⃣ Menghitung Persentase Penggunaan

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

Kode pengguna:

* melindungi dari pembagian dengan nol
* menghitung persentase simbol yang ditambahkan ke Market Watch

---

### 5️⃣ Membentuk Hasil

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

Metode `symbols_total()` hanya mengembalikan sebuah angka, sementara struktur hasil sepenuhnya dibentuk di sisi pengguna.

---

## Peran Metode Tingkat Rendah

Batas tanggung jawab yang jelas:

**`symbols_total()`**:

* mengembalikan jumlah simbol
* tidak membandingkan nilai
* tidak menghitung persentase
* tidak menarik kesimpulan

**`calculate_mw_usage()`**:

* memanggil metode dengan parameter yang berbeda
* membandingkan hasil
* melakukan perhitungan
* membentuk statistik

---

## Ringkasan

Contoh ini mengilustrasikan pola yang sederhana namun penting dalam bekerja dengan API tingkat rendah:

> **dapatkan nilai numerik → lakukan perhitungan → interpretasikan hasil**

Metode `symbols_total()` menyediakan data dasar, sementara semua analitik dan kesimpulan tetap berada di sisi kode pengguna.

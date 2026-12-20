## symbols_total — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara menggunakan kaedah tak segerak peringkat rendah `symbols_total()` untuk mendapatkan **bilangan simbol dagangan** dan mengira penggunaan Market Watch berdasarkannya.

Kaedah `symbols_total()` mengembalikan hanya satu nilai berangka — jumlah bilangan simbol. Semua analitik dan tafsiran dilakukan di sisi kod pengguna.

---

## Tandatangan Kaedah

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Perkara utama:

* Kaedah ini tak segerak dan dipanggil dengan `await`
* `selected_only=True` — kira hanya simbol daripada Market Watch
* `selected_only=False` — kira semua simbol yang tersedia pada pelayan
* Kaedah ini mengembalikan objek dengan nilai berangka `total`

---

## 🧩 Contoh Kod — Pengiraan Penggunaan Market Watch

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
    print(f"  Menggunakan {used} daripada {total} simbol ({usage_pct:.1f}%)")

    return result
```

Dalam contoh ini, kaedah dipanggil dua kali dengan parameter berbeza untuk membandingkan jumlah bilangan simbol dan bilangan simbol yang ditambah ke Market Watch.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Mendapatkan Jumlah Kiraan Simbol

```python
all_data = await account.symbols_total(selected_only=False)
```

Pada langkah ini:

* satu panggilan tak segerak dilakukan
* pelayan mengembalikan kiraan semua simbol yang tersedia pada platform
* nilai tersedia dalam medan `all_data.total`

---

### 2️⃣ Mendapatkan Kiraan Simbol Market Watch

```python
mw_data = await account.symbols_total(selected_only=True)
```

Di sini kaedah digunakan semula, tetapi untuk hirisan data yang berbeza:

* hanya simbol yang ditambah ke Market Watch dikira
* hasilnya juga dikembalikan dalam medan `mw_data.total`

---

### 3️⃣ Mengekstrak Nilai Berangka

```python
total = all_data.total
used = mw_data.total
```

Pada peringkat ini:

* API tidak lagi digunakan
* kerja biasa dengan nombor dalam Python berikutnya

---

### 4️⃣ Mengira Peratusan Penggunaan

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

Kod pengguna:

* melindungi daripada pembahagian dengan sifar
* mengira peratusan simbol yang ditambah ke Market Watch

---

### 5️⃣ Membentuk Hasil

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

Kaedah `symbols_total()` mengembalikan hanya satu nombor, manakala struktur hasil sepenuhnya dibentuk di sisi pengguna.

---

## Peranan Kaedah Peringkat Rendah

Sempadan tanggungjawab yang jelas:

**`symbols_total()`**:

* mengembalikan kiraan simbol
* tidak membandingkan nilai
* tidak mengira peratusan
* tidak membuat kesimpulan

**`calculate_mw_usage()`**:

* memanggil kaedah dengan parameter berbeza
* membandingkan hasil
* melakukan pengiraan
* membentuk statistik

---

## Ringkasan

Contoh ini menggambarkan corak yang mudah tetapi penting dalam bekerja dengan API peringkat rendah:

> **dapatkan nilai berangka → lakukan pengiraan → tafsir hasil**

Kaedah `symbols_total()` menyediakan data asas, manakala semua analitik dan kesimpulan kekal di sisi kod pengguna.

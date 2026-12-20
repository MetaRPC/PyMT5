## positions_total — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara menggunakan metode asynchronous tingkat rendah `positions_total()` untuk mendapatkan **jumlah posisi terbuka saat ini** pada akun dan membandingkannya dengan nilai target yang ditentukan.

Skenario ini khas untuk manajemen risiko dan kontrol keadaan trading:

* membatasi jumlah maksimum posisi
* mempertahankan jumlah trade tertentu
* mengontrol kelebihan beban akun

Metode ini digunakan secara eksklusif sebagai sumber keadaan aktual.

---

## Method Signature

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Poin utama:

* metode ini bersifat asynchronous dan dipanggil dengan `await`
* tidak menerima filter atau parameter
* mengembalikan **hanya jumlah posisi terbuka**
* tidak melakukan pemeriksaan atau perbandingan

---

## 🧩 Contoh Kode — Membandingkan Jumlah Posisi dengan Nilai Target

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Tepat pada target: {current} posisi")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} di atas target ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} di bawah target ({current}/{target_positions})")

    return result
```

Contoh ini mendemonstrasikan pemeriksaan terapan dari keadaan trading terhadap batas yang ditentukan.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Mendapatkan Jumlah Posisi Saat Ini

```python
data = await account.positions_total()
current = data.total_positions
```

Pada langkah ini:

* satu permintaan asynchronous dilakukan
* server mengembalikan jumlah posisi **terbuka**
* tidak ada informasi tambahan yang ditransmisikan

Metode mengembalikan keadaan saat ini, bukan riwayat.

---

### 2️⃣ Membandingkan dengan Nilai Target

```python
difference = current - target_positions
```

Logika pengguna dimulai di sini:

* deviasi dari nilai target dihitung
* nilai positif berarti melebihi batas
* nilai negatif berarti posisi tidak mencukupi

---

### 3️⃣ Membentuk Status

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

Status sepenuhnya ditentukan oleh pengguna:

* `exact` — jumlah saat ini cocok dengan target
* `above` — posisi lebih banyak dari yang dibutuhkan
* `below` — posisi lebih sedikit dari yang diperlukan

API tidak menginterpretasikan hasil.

---

### 4️⃣ Bereaksi terhadap Hasil

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

Pada langkah ini:

* sebuah keputusan dibuat
* logging dilakukan
* jika perlu, logika trading dapat berada di sini (menutup / membuka posisi)

---

### 5️⃣ Mengembalikan Hasil Teragregasi

```python
return result
```

Fungsi mengembalikan sebuah struktur dengan keadaan yang sudah diinterpretasikan.

---

## Peran Metode Tingkat Rendah

Batas tanggung jawab yang jelas:

**`positions_total()`**:

* hanya mengembalikan jumlah posisi terbuka
* tidak mengetahui apa arti "target" atau "batas"
* tidak membuat keputusan

**Kode pengguna**:

* menetapkan nilai target
* membandingkan keadaan saat ini dengan target
* menginterpretasikan hasil
* mengambil tindakan selanjutnya

---

## Ringkasan

Contoh ini mengilustrasikan pola kontrol keadaan yang sederhana namun penting:

> **dapatkan nilai saat ini → bandingkan dengan target → buat keputusan**

Metode `positions_total()` menyediakan keadaan akun aktual, sementara semua logika kontrol dan manajemen diimplementasikan di sisi pengguna.

## account_summary — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini mendemonstrasikan cara mengambil **ringkasan akun trading** menggunakan metode asynchronous tingkat rendah `account_summary()`.

Tidak seperti metode `account_info_*` yang mengembalikan satu nilai tertentu, `account_summary()` digunakan ketika Anda membutuhkan **beberapa parameter akun yang saling terkait sekaligus**.

Metode ini mengeksekusi **satu permintaan** dan mengembalikan sebuah objek dengan data keadaan akun yang telah dikumpulkan sebelumnya.

---

## Method Signature

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Poin utama:

* Metode ini bersifat asynchronous dan harus dipanggil dengan `await`
* Parameter `deadline` dan `cancellation_event` mengontrol waktu eksekusi
* Metode ini tidak menerima `property_id` karena mengembalikan **satu set nilai**, bukan satu field tunggal

---

## 🧩 Contoh Kode — Menilai Risiko Trading

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # Menghitung faktor risiko
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Skor risiko
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Memeriksa kerugian saat ini
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Risk Assessment: {risk}")
    print(f"  Leverage: 1:{leverage}")
    print(f"  Balance: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

Dalam contoh ini, `account_summary()` digunakan untuk mengambil keadaan akun saat ini dan selanjutnya menilai tingkat risiko trading.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Mengambil Data Ringkasan Akun

```python
summary = await account.account_summary()
```

Pada langkah ini, satu panggilan asynchronous dieksekusi.

* Metode meminta seluruh keadaan akun
* Hasilnya adalah objek `summary`
* Tidak diperlukan panggilan API berulang untuk membaca field individual

Setelah baris ini, semua data yang diperlukan sudah tersedia secara lokal.

---

### 2️⃣ Mengekstrak Nilai dari Summary

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

Tidak ada komunikasi dengan server yang terjadi di sini.

* `summary` adalah objek Python biasa
* Nilai dapat diakses sebagai atribut
* Membaca field adalah operasi lokal

Setiap baris cukup mengekstrak parameter yang dibutuhkan dari snapshot keadaan akun yang sudah diambil.

---

### 3️⃣ Penilaian Risiko Awal Berdasarkan Leverage

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

Logika aplikasi untuk penilaian risiko dimulai.

* Hanya nilai leverage yang digunakan
* Nilai ambang batas ditentukan
* Tingkat risiko dasar dipilih

Ambang batas ini adalah bagian dari logika pengguna dan tidak terkait dengan operasi API.

---

### 4️⃣ Pemeriksaan Tambahan untuk Kerugian Saat Ini

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

Pemeriksaan kedua melengkapi penilaian awal.

* Equity saat ini dibandingkan dengan saldo
* Jika kerugian melebihi ambang batas yang ditentukan, risiko dinaikkan

Perbandingan aritmetika biasa digunakan di sini tanpa aturan khusus apa pun.

---

### 5️⃣ Output dan Pengembalian Hasil

```python
print(f"Risk Assessment: {risk}")
...
return risk
```

Di akhir fungsi:

* Penilaian risiko akhir dicetak
* Nilai string dari tingkat risiko dikembalikan

Apa yang dilakukan selanjutnya dengan hasil ini terserah pada kode pemanggil.

---

## Ringkasan

Dalam contoh ini, `account_summary()` digunakan sebagai sumber **snapshot keadaan akun**.

Satu panggilan API mengembalikan satu set parameter yang saling terkait, setelah itu semua logika analisis dan pengambilan keputusan dieksekusi secara lokal, tanpa permintaan server tambahan.

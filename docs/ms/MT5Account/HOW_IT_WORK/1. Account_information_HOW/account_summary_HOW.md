## account_summary — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara mendapatkan **ringkasan akaun dagangan** menggunakan kaedah tak segerak peringkat rendah `account_summary()`.

Tidak seperti kaedah `account_info_*` yang mengembalikan satu nilai tertentu, `account_summary()` digunakan apabila anda memerlukan **beberapa parameter akaun yang berkaitan sekaligus**.

Kaedah ini melaksanakan **satu permintaan** dan mengembalikan satu objek dengan data keadaan akaun yang telah dikumpulkan terlebih dahulu.

---

## Tandatangan Kaedah

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Perkara utama:

* Kaedah ini tak segerak dan mesti dipanggil dengan `await`
* Parameter `deadline` dan `cancellation_event` mengawal masa pelaksanaan
* Kaedah ini tidak menerima `property_id` kerana ia mengembalikan **satu set nilai**, bukan satu medan tunggal

---

## 🧩 Contoh Kod — Menilai Risiko Dagangan

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # Kira faktor risiko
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

    # Semak kerugian semasa
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Penilaian Risiko: {risk}")
    print(f"  Leveraj: 1:{leverage}")
    print(f"  Baki: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

Dalam contoh ini, `account_summary()` digunakan untuk mendapatkan keadaan akaun semasa dan seterusnya menilai tahap risiko dagangan.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Mendapatkan Data Ringkasan Akaun

```python
summary = await account.account_summary()
```

Pada langkah ini, satu panggilan tak segerak dilaksanakan.

* Kaedah meminta keseluruhan keadaan akaun
* Hasilnya ialah objek `summary`
* Tiada panggilan API berulang diperlukan untuk membaca medan individu

Selepas baris ini, semua data yang diperlukan sudah tersedia secara setempat.

---

### 2️⃣ Mengekstrak Nilai daripada Summary

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

Tiada komunikasi pelayan berlaku di sini.

* `summary` ialah objek Python biasa
* Nilai boleh diakses sebagai atribut
* Membaca medan ialah operasi setempat

Setiap baris hanya mengekstrak parameter yang diperlukan daripada syot kilat keadaan akaun yang telah didapatkan.

---

### 3️⃣ Penilaian Risiko Awal mengikut Leveraj

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

Logik aplikasi untuk penilaian risiko bermula.

* Hanya nilai leveraj digunakan
* Nilai ambang ditakrifkan
* Tahap risiko asas dipilih

Ambang ini ialah sebahagian daripada logik pengguna dan tidak berkaitan dengan operasi API.

---

### 4️⃣ Semakan Tambahan untuk Kerugian Semasa

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

Semakan kedua melengkapkan penilaian awal.

* Equity semasa dibandingkan dengan baki
* Jika kerugian melebihi ambang yang ditentukan, risiko ditingkatkan

Perbandingan aritmetik biasa digunakan di sini tanpa sebarang peraturan khas.

---

### 5️⃣ Output dan Pemulangan Hasil

```python
print(f"Penilaian Risiko: {risk}")
...
return risk
```

Pada penghujung fungsi:

* Penilaian risiko akhir dicetak
* Nilai string tahap risiko dikembalikan

Apa yang perlu dilakukan dengan hasil ini seterusnya terpulang kepada kod pemanggil.

---

## Ringkasan

Dalam contoh ini, `account_summary()` digunakan sebagai sumber **syot kilat keadaan akaun**.

Satu panggilan API mengembalikan satu set parameter berkaitan, selepas itu semua logik analisis dan membuat keputusan dilaksanakan secara setempat, tanpa permintaan pelayan tambahan.

## positions_total — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara menggunakan kaedah tak segerak peringkat rendah `positions_total()` untuk mendapatkan **bilangan semasa posisi terbuka** pada akaun dan membandingkannya dengan nilai sasaran yang ditentukan.

Senario ini biasa untuk pengurusan risiko dan kawalan keadaan dagangan:

* mengehadkan bilangan maksimum posisi
* mengekalkan bilangan dagangan yang ditentukan
* mengawal beban berlebihan akaun

Kaedah ini digunakan semata-mata sebagai sumber keadaan sebenar.

---

## Tandatangan Kaedah

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Perkara utama:

* kaedah ini tak segerak dan dipanggil dengan `await`
* tidak menerima penapis atau parameter
* mengembalikan **hanya bilangan posisi terbuka**
* tidak melakukan semakan atau perbandingan

---

## 🧩 Contoh Kod — Membandingkan Kiraan Posisi dengan Nilai Sasaran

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
        print(f"[OK] Tepat pada sasaran: {current} posisi")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} melebihi sasaran ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} kurang daripada sasaran ({current}/{target_positions})")

    return result
```

Contoh ini menunjukkan semakan terpakai bagi keadaan dagangan terhadap had yang ditentukan.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Mendapatkan Kiraan Posisi Semasa

```python
data = await account.positions_total()
current = data.total_positions
```

Pada langkah ini:

* satu permintaan tak segerak dilakukan
* pelayan mengembalikan bilangan posisi **terbuka**
* tiada maklumat tambahan dihantar

Kaedah ini mengembalikan keadaan semasa, bukan sejarah.

---

### 2️⃣ Membandingkan dengan Nilai Sasaran

```python
difference = current - target_positions
```

Logik pengguna bermula di sini:

* sisihan daripada nilai sasaran dikira
* nilai positif bermaksud melebihi had
* nilai negatif bermaksud posisi tidak mencukupi

---

### 3️⃣ Membentuk Status

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

Status sepenuhnya ditakrifkan oleh pengguna:

* `exact` — kiraan semasa sepadan dengan sasaran
* `above` — lebih banyak posisi daripada yang diperlukan
* `below` — lebih sedikit posisi daripada yang diperlukan

API tidak mentafsir hasil.

---

### 4️⃣ Bertindak Balas terhadap Hasil

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

Pada langkah ini:

* satu keputusan dibuat
* pengelogan dilakukan
* jika perlu, logik dagangan boleh berada di sini (menutup / membuka posisi)

---

### 5️⃣ Mengembalikan Hasil Teragregat

```python
return result
```

Fungsi mengembalikan satu struktur dengan keadaan yang sudah ditafsirkan.

---

## Peranan Kaedah Peringkat Rendah

Sempadan tanggungjawab yang jelas:

**`positions_total()`**:

* mengembalikan hanya bilangan posisi terbuka
* tidak tahu maksud "sasaran" atau "had"
* tidak membuat keputusan

**Kod pengguna**:

* menetapkan nilai sasaran
* membandingkan keadaan semasa dengan sasaran
* mentafsir hasil
* mengambil tindakan selanjutnya

---

## Ringkasan

Contoh ini menggambarkan corak kawalan keadaan yang mudah tetapi penting:

> **dapatkan nilai semasa → bandingkan dengan sasaran → buat keputusan**

Kaedah `positions_total()` menyediakan keadaan akaun sebenar, manakala semua logik kawalan dan pengurusan dilaksanakan di sisi pengguna.

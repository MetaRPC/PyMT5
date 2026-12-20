## account_info_string — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara mendapatkan **sifat string bagi akaun dagangan** menggunakan kaedah tak segerak peringkat rendah `account_info_string()`.

Kaedah ini digunakan untuk meminta nilai yang diwakili sebagai string dalam MetaTrader: nama pelayan, nama akaun, mata wang deposit, dan parameter teks lain.

Kaedah ini melaksanakan **satu permintaan** dan mengembalikan **satu nilai string (`str`)**.

---

## Tandatangan Kaedah

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

Perkara utama:

* Kaedah ini tak segerak dan mesti dipanggil dengan `await`
* `property_id` menentukan **sifat string yang mana** untuk diminta
* `deadline` dan `cancellation_event` mengawal masa pelaksanaan
* Hasilnya dikembalikan sebagai string Python biasa (`str`)

---

## 🧩 Contoh Kod — Mengesahkan Sambungan Pelayan

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Disambungkan ke {server}, dijangka {expected_server}")
        return False

    print(f"[OK] Disahkan: Disambungkan ke {server}")
    return True
```

Dalam contoh ini, `account_info_string()` digunakan untuk mendapatkan nama pelayan dan seterusnya mengesahkan bahawa akaun disambungkan ke persekitaran dagangan yang dijangkakan.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Meminta Sifat String

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

Pada langkah ini, satu sifat string bagi akaun diminta.

* `ACCOUNT_SERVER` menentukan **nilai yang mana untuk didapatkan**
* Kaedah menunggu balasan secara tak segerak
* Hasilnya ialah string Python biasa

Apa yang TIDAK berlaku di sini:

* Tiada pengesahan kandungan string
* Tiada penormalan huruf besar/kecil
* Tiada tafsiran nilai

Kaedah hanya mengembalikan nilai teks yang diterima daripada terminal.

---

### 2️⃣ Bekerja dengan String yang Didapatkan

```python
if server.lower() != expected_server.lower():
```

Selepas menerima nilai, logik aplikasi pengguna bermula.

Dalam contoh ini:

* `server` — nama pelayan sebenar yang diterima daripada terminal
* `expected_server` — nama pelayan yang dijangkakan oleh pengguna atau strategi

Kedua-dua nilai ditukar kepada huruf kecil supaya perbandingan tidak sensitif huruf besar/kecil.

---

### 3️⃣ Bertindak Balas terhadap Hasil Pengesahan

```python
print(f"[WARNING] Disambungkan ke {server}, dijangka {expected_server}")
return False
```

Jika pelayan tidak sepadan:

* Amaran dicetak
* Fungsi mengembalikan `False`

Ini ialah keputusan yang disengajakan dalam kod aplikasi. Kaedah `account_info_string()` itu sendiri:

* Tidak tahu pelayan yang mana dianggap betul
* Tidak membuat keputusan tentang kesahihan sambungan

---

```python
print(f"[OK] Disahkan: Disambungkan ke {server}")
return True
```

Jika pelayan sepadan:

* Pengesahan dicetak
* Fungsi mengembalikan `True`

---

## Ringkasan

Dalam contoh ini, `account_info_string()` digunakan sebagai sumber mudah parameter akaun string.

Kaedah ini mengembalikan satu nilai string, manakala semua logik pengesahan dan tindak balas terhadap hasil adalah sepenuhnya dalam kod pemanggil.

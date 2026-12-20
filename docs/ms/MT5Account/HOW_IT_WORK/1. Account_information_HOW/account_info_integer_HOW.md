## account_info_integer — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara mendapatkan **sifat akaun integer** menggunakan kaedah tak segerak peringkat rendah `account_info_integer()`.

Kaedah ini digunakan untuk meminta nilai yang diwakili dalam MetaTrader sebagai integer: sama ada dagangan dibenarkan, saiz leveraj, log masuk akaun, mod dagangan, dan bendera atau parameter lain.

Tidak seperti `account_info_double()`, kaedah ini sentiasa mengembalikan **integer (`int`)**.

---

## Tandatangan Kaedah

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Perkara Utama:**

* Kaedah ini tak segerak dan dipanggil dengan `await`.
* `property_id` menentukan **sifat integer yang mana** bagi akaun untuk diminta.
* `deadline` dan `cancellation_event` mengawal masa pelaksanaan panggilan.
* Hasilnya dikembalikan sebagai `int` Python biasa.

---

## 🧩 Contoh Kod — Pra-pengesahan Akaun Sebelum Berdagang

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Semak: adakah dagangan dibenarkan pada akaun
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Dagangan dilumpuhkan pada akaun ini")
        return False

    # Semak: adakah leveraj dikonfigurasikan dengan betul
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Tetapan leveraj tidak sah")
        return False

    print(f"[OK] Akaun sedia untuk berdagang (Leveraj: 1:{leverage})")
    return True
```

Dalam contoh ini, `account_info_integer()` digunakan sebagai sumber **bendera dan parameter** yang diperlukan untuk pengesahan asas kesediaan akaun untuk berdagang.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Menyemak Kebenaran Dagangan

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

Di sini, satu permintaan dibuat untuk satu sifat akaun integer — bendera yang menunjukkan sama ada dagangan dibenarkan.

* kaedah melakukan panggilan tak segerak
* nilai pulangan ialah integer (`int`)

Dalam amalan, nilai ini digunakan sebagai bendera boolean:

* `0` — dagangan dilumpuhkan
* nilai bukan sifar — dagangan dibenarkan

Kaedah itu sendiri **tidak mentafsir** nilai ini — ia hanya mengembalikan satu nombor.

---

### 2️⃣ Menggunakan Nilai dalam Logik Aplikasi

```python
if not trade_allowed:
    print("[ERROR] Dagangan dilumpuhkan pada akaun ini")
    return False
```

Pada peringkat ini, logik pengguna biasa bermula:

* nilai yang diterima daripada `account_info_integer()` digunakan dalam satu syarat
* apabila dagangan dilumpuhkan, pelaksanaan fungsi ditamatkan

Keputusan ini sepenuhnya **di luar tanggungjawab API peringkat rendah**.

---

### 3️⃣ Menyemak Leveraj

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

Di sini, panggilan kedua kepada kaedah yang sama dilakukan, tetapi dengan `property_id` yang berbeza.

Penting:

* setiap panggilan meminta **tepat satu sifat**
* kaedah tidak menyimpan nilai dalam cache
* setiap nilai didapatkan secara bebas

---

### 4️⃣ Menggunakan Semakan

```python
if leverage < 1:
    print("[ERROR] Tetapan leveraj tidak sah")
    return False
```

Nilai yang diterima digunakan secara langsung:

* dibandingkan dengan ambang yang dijangkakan
* apabila nilai tidak betul, pelaksanaan terganggu

Seperti dalam kes sebelumnya:

* kaedah tidak tahu leveraj yang mana dianggap boleh diterima
* tafsiran nilai ialah tanggungjawab kod pemanggil

---

## Ringkasan

Dalam contoh ini, `account_info_integer()` digunakan sebagai sumber mudah parameter akaun integer.

Kaedah ini dipanggil berbilang kali dengan `property_id` yang berbeza, dan semua logik membuat keputusan dibina di atas nilai yang dikembalikan.

Pendekatan ini membolehkan:

* memisahkan pendapatan data daripada tafsiran
* menggunakan semula API peringkat rendah dalam strategi yang berbeza
* mengawal kelakuan logik dagangan secara eksplisit

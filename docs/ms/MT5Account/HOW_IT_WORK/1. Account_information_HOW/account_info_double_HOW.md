## account_info_double — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara mendapatkan **satu sifat akaun berangka tertentu** menggunakan kaedah tak segerak peringkat rendah `account_info_double()`.

Kaedah ini direka untuk meminta **tepat satu nilai akaun** yang disimpan sebagai nombor titik terapung (contohnya, baki, Equity, tahap margin).

Ia melakukan **satu permintaan** dan mengembalikan **satu nilai jenis `float`**.

Kaedah ini tidak melakukan sebarang pengagregatan, pengesahan, atau logik dagangan.

Secara ringkas:

> Kaedah ini hanya meminta *"beri saya sifat akaun berangka ini"*
> dan mengembalikan hasilnya sebagai `float` Python biasa.

---

## Tandatangan Kaedah

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Perkara Utama:**

* Kaedah ini **tak segerak** dan mesti dipanggil dengan `await`.
* `property_id` menentukan **sifat akaun yang mana** untuk diminta.
* `deadline` dan `cancellation_event` mengawal **masa pelaksanaan panggilan**.
* Nilai pulangan ialah **`float` Python biasa**.

---

## 🧩 Contoh Kod — Menyemak Tahap Margin Sebelum Berdagang

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Tahap Margin: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Tahap margin {margin_level:.2f}% adalah di bawah minimum {min_level:.2f}%"
        )

    return True
```

Dalam contoh ini, `account_info_double()` digunakan sebagai **blok binaan** untuk semakan keselamatan mudah sebelum membuka dagangan.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Panggilan Kaedah

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

Baris ini melakukan **satu permintaan** untuk satu sifat akaun berangka.

* `ACCOUNT_MARGIN_LEVEL` menentukan **nilai yang mana untuk didapatkan**
* kaedah menunggu secara tak segerak balasan daripada terminal
* apabila pelaksanaan berjaya, satu `float` dikembalikan

Pada peringkat ini:

* tiada pengesahan dilakukan
* tiada tafsiran nilai berlaku
* nombor dikembalikan tepat seperti yang disediakan oleh terminal

---

### 2️⃣ Bekerja dengan Nilai Pulangan

```python
print(f"Tahap Margin: {margin_level:.2f}%")
```

Nilai pulangan ialah **nombor Python biasa**.

* tiada objek protobuf
* tiada struktur bersarang
* tiada penghuraian data tambahan diperlukan

Nilai itu boleh digunakan serta-merta dalam pengiraan, log, atau syarat.

---

### 3️⃣ Menggunakan Logik Perniagaan

```python
if margin_level < min_level:
    raise ValueError(...)
```

Selepas menerima nilai berangka, **logik aplikasi pengguna biasa** bermula.

Dalam contoh ini:

* `margin_level` ialah nilai yang dikembalikan daripada `account_info_double()`
* `min_level` ialah ambang yang ditakrifkan oleh logik strategi atau pengurusan risiko

Kod ini hanya membandingkan dua nombor dan membuat keputusan:

* jika tahap margin di bawah yang boleh diterima — pelaksanaan terganggu
* jika syarat dipenuhi — fungsi selesai dengan jayanya

Adalah penting untuk memahami sempadan tanggungjawab:

* `account_info_double()` **hanya mengembalikan satu nombor**
* perbandingan, tafsiran, dan tindak balas terhadap nilai **bukan sebahagian daripada API**

Inilah cara kaedah peringkat rendah bertujuan untuk digunakan — sebagai sumber data yang di atasnya logik strategi anda sendiri dibina.

---

## Apa Yang Kaedah Ini Lakukan

* Meminta **satu sifat akaun berangka**
* Melakukan **satu panggilan tak segerak**
* Mengembalikan **satu nilai jenis `float`**

Kes penggunaan biasa:

* menyemak baki
* memantau Equity
* mengawal margin dan margin bebas
* syarat pengurusan risiko


---

## Ringkasan

* `account_info_double()` ialah **getter peringkat rendah** untuk sifat akaun berangka.
* Ia mendapatkan **tepat satu sifat** setiap panggilan.
* Kaedah ini mengembalikan **`float` Python yang bersih**, sedia untuk digunakan.
* Semua logik membuat keputusan kekal di sisi kod pemanggil.

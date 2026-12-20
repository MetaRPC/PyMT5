## opened_orders_tickets — Cara ia berfungsi

---

## 📌 Gambaran Keseluruhan

Contoh ini menunjukkan cara menggunakan kaedah tak segerak peringkat rendah `opened_orders_tickets()` untuk menjejak **perubahan dalam keadaan akaun dagangan mengikut pengecam (ticket ID)**.

Tidak seperti `opened_orders()`, yang mengembalikan maklumat terperinci, kaedah ini direka untuk **pemantauan perubahan yang ringan**:

* kemunculan order atau posisi baharu
* penutupan yang sedia ada

Ia amat berguna untuk pemantauan latar belakang dan logik reaktif.

---

## Tandatangan Kaedah

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Perkara utama:

* kaedah ini tak segerak dan dipanggil dengan `await`
* tidak menerima parameter penapisan
* mengembalikan hanya pengecam (tiket)
* tidak mengandungi maklumat terperinci tentang order atau posisi

---

## 🧩 Contoh Kod — Memantau Perubahan mengikut Tiket

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Tiket baharu: #{ticket}")
                for ticket in closed:
                    print(f"[-] Tiket ditutup: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

Contoh ini melaksanakan gelung pemerhatian mudah untuk menjejak perubahan keadaan dagangan.

---

## 🟢 Penjelasan Terperinci

---

### 1️⃣ Menyimpan Keadaan Sebelumnya

```python
previous_tickets = set()
```

* `set` digunakan untuk perbandingan yang pantas
* ia menyimpan tiket daripada pengulangan sebelumnya

---

### 2️⃣ Mendapatkan Senarai Tiket Semasa

```python
data = await account.opened_orders_tickets()
```

Pada langkah ini:

* satu panggilan tak segerak dilakukan
* pelayan mengembalikan:

  * `opened_orders_tickets`
  * `opened_position_tickets`

Ini ialah dua senarai pengecam berangka yang bebas.

---

### 3️⃣ Menggabungkan Order dan Posisi

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

Di sini:

* senarai digabungkan
* ditukar kepada satu `set`
* keadaan semasa tiket akaun dibentuk

---

### 4️⃣ Membandingkan Keadaan

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

Logik operasi set standard digunakan:

* `new` — tiket yang muncul sejak tinjauan terakhir
* `closed` — tiket yang telah hilang

---

### 5️⃣ Bertindak Balas terhadap Perubahan

```python
for ticket in new:
    print(f"[+] Tiket baharu: #{ticket}")
```

Kod pengguna:

* memutuskan sendiri cara untuk bertindak balas
* boleh melog, mengemas kini UI, mencetuskan logik

Kaedah API tidak mentafsir perubahan.

---

### 6️⃣ Mengemas Kini Keadaan

```python
previous_tickets = current_tickets
```

Keadaan semasa disimpan untuk pengulangan gelung seterusnya.

---

## Peranan Kaedah Peringkat Rendah

Sempadan tanggungjawab yang jelas:

**`opened_orders_tickets()`**:

* mengembalikan hanya pengecam order dan posisi
* tidak mengandungi harga, volum, atau keuntungan
* tidak menjejak perubahan dari semasa ke semasa

**`monitor_tickets()`**:

* melaksanakan gelung tinjauan
* membandingkan keadaan
* menentukan apa yang muncul dan apa yang hilang
* membuat keputusan

---

## Ringkasan

Contoh ini menunjukkan corak **pemantauan keadaan yang ringan**:

> **dapatkan pengecam → bandingkan keadaan → bertindak balas terhadap perubahan**

Kaedah `opened_orders_tickets()` menyediakan set data minimum untuk menjejak perubahan, manakala semua logik pemantauan dan tafsiran dilaksanakan di sisi kod pengguna.

## opened_orders_tickets — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara menggunakan metode asynchronous tingkat rendah `opened_orders_tickets()` untuk melacak **perubahan dalam keadaan akun trading berdasarkan identifier (ticket ID)**.

Tidak seperti `opened_orders()`, yang mengembalikan informasi terperinci, metode ini dirancang untuk **pemantauan perubahan yang ringan**:

* kemunculan order atau posisi baru
* penutupan yang sudah ada

Metode ini sangat berguna untuk pemantauan latar belakang dan logika reaktif.

---

## Method Signature

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Poin utama:

* metode ini bersifat asynchronous dan dipanggil dengan `await`
* tidak menerima parameter pemfilteran
* hanya mengembalikan identifier (ticket)
* tidak berisi informasi terperinci tentang order atau posisi

---

## 🧩 Contoh Kode — Memantau Perubahan berdasarkan Ticket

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
                    print(f"[+] Ticket baru: #{ticket}")
                for ticket in closed:
                    print(f"[-] Ticket ditutup: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

Contoh ini mengimplementasikan loop observasi sederhana untuk melacak perubahan keadaan trading.

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Menyimpan Keadaan Sebelumnya

```python
previous_tickets = set()
```

* `set` digunakan untuk perbandingan yang cepat
* menyimpan ticket dari iterasi sebelumnya

---

### 2️⃣ Mendapatkan Daftar Ticket Saat Ini

```python
data = await account.opened_orders_tickets()
```

Pada langkah ini:

* satu panggilan asynchronous dilakukan
* server mengembalikan:

  * `opened_orders_tickets`
  * `opened_position_tickets`

Ini adalah dua daftar identifier numerik yang independen.

---

### 3️⃣ Menggabungkan Order dan Posisi

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

Di sini:

* daftar digabungkan
* dikonversi menjadi `set`
* keadaan ticket akun saat ini dibentuk

---

### 4️⃣ Membandingkan Keadaan

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

Logika operasi set standar digunakan:

* `new` — ticket yang muncul sejak polling terakhir
* `closed` — ticket yang telah hilang

---

### 5️⃣ Bereaksi terhadap Perubahan

```python
for ticket in new:
    print(f"[+] Ticket baru: #{ticket}")
```

Kode pengguna:

* memutuskan sendiri bagaimana bereaksi
* dapat mencatat, memperbarui UI, memicu logika

Metode API tidak menginterpretasikan perubahan.

---

### 6️⃣ Memperbarui Keadaan

```python
previous_tickets = current_tickets
```

Keadaan saat ini disimpan untuk iterasi loop berikutnya.

---

## Peran Metode Tingkat Rendah

Batas tanggung jawab yang jelas:

**`opened_orders_tickets()`**:

* hanya mengembalikan identifier order dan posisi
* tidak berisi harga, volume, atau keuntungan
* tidak melacak perubahan dari waktu ke waktu

**`monitor_tickets()`**:

* mengimplementasikan loop polling
* membandingkan keadaan
* menentukan apa yang muncul dan apa yang hilang
* membuat keputusan

---

## Ringkasan

Contoh ini mendemonstrasikan pola **pemantauan keadaan yang ringan**:

> **dapatkan identifier → bandingkan keadaan → reaksi terhadap perubahan**

Metode `opened_orders_tickets()` menyediakan set data minimum untuk melacak perubahan, sementara semua logika pemantauan dan interpretasi diimplementasikan di sisi kode pengguna.

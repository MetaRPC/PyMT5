## order_calc_margin — Cara kerjanya

---

## 📌 Ikhtisar

Contoh ini menunjukkan cara menggunakan metode tingkat rendah `order_calc_margin()` untuk **memperkirakan ukuran posisi yang dapat diterima berdasarkan risiko yang ditentukan**.

Penting: dalam contoh ini **tidak ada operasi trading yang dilakukan**. Metode digunakan secara eksklusif untuk perhitungan — sebagai kalkulator, bukan sebagai tindakan.

Tugas utama contoh ini:

> memahami volume posisi apa yang dapat dibuka tanpa melebihi risiko akun yang ditentukan.

---

## Method Signature

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

Poin utama:

* metode ini bersifat asynchronous
* tidak membuka trade
* tidak mencadangkan dana
* tidak mengubah keadaan akun
* hanya mengembalikan nilai margin yang dihitung

---

## 🧩 Contoh Kode — Penentuan ukuran posisi berbasis risiko

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """Menghitung ukuran posisi berdasarkan persentase risiko"""

    # Mendapatkan informasi ringkasan akun
    summary = await account.account_summary()

    # Risiko maksimum yang dapat diterima dalam uang
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"Penentuan ukuran posisi berbasis risiko untuk {symbol}:")
    print(f"  Saldo akun: ${summary.account_balance:,.2f}")
    print(f"  Risiko: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # Memeriksa beberapa kemungkinan volume
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Volume':<10} {'Margin':<15} {'% dari Saldo':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # harga terhitung
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 Penjelasan Rinci

---

### 1️⃣ Mendapatkan Saldo Akun

```python
summary = await account.account_summary()
```

Pada langkah ini:

* saldo akun saat ini diperoleh
* ia digunakan sebagai dasar untuk perhitungan risiko

Ini adalah data sumber, tidak terkait dengan trading.

---

### 2️⃣ Mengonversi Risiko dari Persentase ke Uang

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

Contoh:

* saldo = $10,000
* risiko = 2%
* risiko yang dapat diterima = $200

Ini adalah **logika bisnis pengguna murni**, bukan bagian dari API.

---

### 3️⃣ Membentuk Trade Hipotetis

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

Penting untuk dipahami:

* trade **tidak dibuka**
* parameter digunakan hanya untuk perhitungan
* `open_price` dapat berupa nilai kondisional

Permintaan menjelaskan operasi yang *direncanakan*, bukan operasi nyata.

---

### 4️⃣ Menghitung Margin yang Diperlukan

```python
result = await account.order_calc_margin(request)
```

Pada langkah ini:

* server menghitung margin
* pengaturan akun, simbol, dan order type diperhitungkan
* satu angka dikembalikan — `result.margin`

Tidak ada keadaan akun yang diubah dalam prosesnya.

---

### 5️⃣ Membandingkan dengan Risiko yang Dapat Diterima

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

Di sini kode pengguna:

* membandingkan margin yang dihitung dengan risiko yang dapat diterima
* membuat keputusan apakah volume ini dapat diterima

API tidak berpartisipasi dalam langkah ini.

---

## Peran Metode Tingkat Rendah

Batas tanggung jawab yang jelas:

**`order_calc_margin()`**:

* melakukan perhitungan margin di sisi server
* tidak membuka apa pun
* tidak memengaruhi akun

**Kode pengguna**:

* mendefinisikan risiko
* memilih volume
* menginterpretasikan hasil
* membuat keputusan trading

---

## Ringkasan

Contoh ini mengilustrasikan pola yang aman dan benar:

> **rencanakan trade → hitung margin → nilai risiko → buat keputusan**

Metode `order_calc_margin()` ditujukan khusus untuk tahap perencanaan dan harus digunakan **sebelum membuka trade**, bukan sesudahnya.

Metode ini memungkinkan pengambilan keputusan yang tepat tanpa mempertaruhkan keadaan akun.

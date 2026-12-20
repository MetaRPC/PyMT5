# MT5 untuk Pemula: Langkah Pertama Anda dalam Trading

Selamat datang! Panduan ini dirancang untuk pemula sejati yang belum pernah bekerja dengan MetaTrader 5 atau trading. Kami akan memandu Anda melalui semua yang perlu Anda ketahui untuk memulai.

---

## Apa itu MetaTrader 5 (MT5)?

**MetaTrader 5** adalah platform trading yang kuat yang digunakan oleh jutaan trader di seluruh dunia. Ia memungkinkan Anda untuk:

- Trade forex, saham, komoditas, dan mata uang kripto
- Menganalisis pasar dengan chart dan indikator
- Menjalankan strategi trading otomatis
- Memantau posisi Anda secara real-time

Anggap MT5 sebagai "kokpit" Anda untuk mengakses pasar finansial. PyMT5 memungkinkan Anda mengendalikan kokpit ini secara terprogram menggunakan Python.

---

## Akun Demo vs Live: Mulai dengan Aman

### Mengapa mulai dengan akun demo?

Sebuah **akun demo** adalah akun latihan tanpa risiko dengan uang virtual. Kami **sangat menyarankan** memulai dengan demo karena beberapa alasan:

- ✅ **Nol risiko** - berlatih dengan dana virtual (biasanya $10,000 - $100,000)
- ✅ **Kondisi pasar nyata** - harga langsung dan perilaku pasar
- ✅ **Pelajari platform** - pahami cara kerja MT5 sebelum mempertaruhkan uang sungguhan
- ✅ **Uji kode Anda** - sempurna untuk mengembangkan dan menguji aplikasi PyMT5 Anda

### Akun Live

Sebuah **akun live** menggunakan uang sungguhan Anda. Beralihlah ke trading live hanya ketika Anda:

- Memahami cara kerja MT5
- Telah menguji strategi Anda secara menyeluruh di demo
- Menyadari risiko yang terlibat

---

## Memulai Cepat: Membuat Akun Demo

Anda dapat memperoleh akun demo MT5 dengan dua cara — **seketika seharga $1** melalui MetaRPC Explorer, atau **gratis** dengan membuatnya di terminal MT5 (rute langkah demi langkah di bawah).

### ⚡ Tercepat — satu klik di mrpc.pro ($1)

**[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (sebuah playground API langsung) membuat akun demo seketika — tanpa instalasi terminal:

1. Buka **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (masuk terlebih dahulu). **API key** Anda sudah ditampilkan di bagian atas (*Active* · **Copy key**).
2. **Server demo tetap pada `MetaQuotes-Demo`**. Klik **Open demo account ($1)**. **$1 dibebankan ke saldo MetaRPC Anda** (akun yang menyimpan API key Anda) — *bukan* ke broker.
3. Demo dibuat **seketika** dengan **login / password / server** yang siap — Anda bahkan dapat menjalankan panggilan API sungguhan langsung di halaman itu (key dilampirkan otomatis).

Salin **login / password / server** demo dan langsung lompat ke [Memulai](GETTING_STARTED.md) untuk terhubung dari Python.

### 🖥️ Gratis — buat demo di terminal MT5

Rute tanpa biaya: buat akun demo MetaQuotes langsung melalui aplikasi terminal MT5. Sisa bagian ini memandu Anda langkah demi langkah.

### Langkah 1️⃣: Unduh dan Instal Terminal MT5

1. Kunjungi situs web resmi MetaTrader: [https://www.metatrader5.com/en/download](https://www.metatrader5.com/en/download)

2. Unduh versi untuk sistem operasi Anda (Windows/Mac/Linux)

3. Instal aplikasinya

---

### Langkah 2️⃣: Luncurkan MT5 dan Temukan Panel Navigator

Ketika Anda membuka aplikasi MetaTrader 5, biasanya Anda akan melihat jendela popup yang menawarkan untuk:

- Mendaftar ke komunitas MQL

- Membuka akun baru atau masuk ke akun yang sudah ada

Jika popup ini tidak muncul secara otomatis, Anda perlu menemukan panel **Navigator**.

![Lokasi Panel Navigator](../Guide_Images/1.%20NAV.png)


**Menemukan Panel Navigator:**

Panel **Navigator** biasanya terletak di **sisi kiri** layar, di bawah panel **Market Watch**.

**Di dalam panel Navigator** Anda akan melihat beberapa bagian:

- Accounts
- Subscriptions
- Indicators
- Expert Advisors
- Dan lainnya

---

### Langkah 3️⃣: Membuka Akun Demo Baru

1. Di panel **Navigator**, temukan bagian **Accounts**
2. **Klik kanan** pada "Accounts"
3. Pilih **"Open an account"** dari menu konteks

Ini akan membuka panel pencarian server broker.

---

### Langkah 4️⃣: Pilih Server Demo MetaQuotes

Di jendela pencarian broker, Anda akan melihat daftar server MT5 yang tersedia.

**Untuk akun demo pertama Anda, kami akan menggunakan opsi paling sederhana:**

- Cari **"MetaQuotes-Demo"** atau **"MetaQuotes Ltd"** dalam daftar
- Ini adalah server demo standar yang disediakan oleh pengembang MetaTrader
- Jika Anda tidak langsung melihatnya, gunakan kolom pencarian di atas untuk menemukannya

**Pilih server MetaQuotes** dan klik **Next**.

![Pemilihan Server MetaQuotes](../Guide_Images/2.%20META.png)

---

### Langkah 5️⃣: Pemilihan Tipe Akun

Di layar berikutnya, Anda akan memiliki opsi:

- **Open a new demo account** (opsi teratas)
- Masuk ke akun yang sudah ada (demo atau live)

**Pilih "Open a new demo account"** dan klik **Next**.

![Buka Akun Demo Baru](../Guide_Images/3.%20OPEN.png)


---

### Langkah 6️⃣: Isi Informasi Pribadi Anda

Sekarang Anda akan melihat formulir yang meminta detail Anda:

- **Name**: Nama depan Anda
- **Last Name**: Nama belakang Anda
- **Email**: Alamat email Anda
- **Phone**: Opsional (bisa dilewati untuk demo)
- **Account Type**: Pilih pengaturan akun yang Anda inginkan
- **Deposit**: Jumlah virtual (mis. $10,000)
- **Leverage**: 1:100 adalah titik awal yang baik
- **Currency**: USD, EUR, dll.

**Centang kotak** untuk menyetujui syarat dan ketentuan, lalu klik **Next**.

![Formulir Informasi Pribadi](../Guide_Images/4.%20creator.png)

---

### Langkah 7️⃣: Simpan Kredensial Akun Anda

MT5 sekarang akan membuat akun demo Anda dan menampilkan kredensial Anda:

**Kredensial penting yang ditampilkan:**

- **Login**: Nomor akun Anda (mis. 591129415)
- **Password**: Master password Anda untuk trading
- **Investor Password**: Password hanya-baca (untuk pemantauan)
- **Server**: Nama server (mis. "MetaQuotes-Demo")

**⚠️ SANGAT PENTING**: **Simpan kredensial ini segera!** Anda akan memerlukannya untuk:

- Masuk kembali ke MT5
- Mengonfigurasi PyMT5 di `examples/0_common/settings.json`

Klik **Finish** untuk menyelesaikan pembuatan akun.

![Kredensial Akun](../Guide_Images/5.%20OKK.png)

---

### Langkah 8️⃣: Konfigurasikan PyMT5 dengan Kredensial Anda

Setelah Anda memiliki akun demo MT5, Anda perlu mengonfigurasi PyMT5 untuk terhubung ke sana.

1. Buka proyek PyMT5 Anda
2. Navigasi ke **`examples/0_common/settings.json`**
3. Isi kredensial yang baru saja Anda simpan:


```json
{
  "user": 591129415,
  "password": "YourPasswordHere",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

**Catatan penting:**

- **user**: Ganti dengan nomor login Anda
- **password**: Ganti dengan password Anda
- **mt_cluster**: Gunakan nama server persis dari MT5 (mis. "MetaQuotes-Demo")
- **host, port, grpc_server**: Disediakan oleh tim MetaRPC (biarkan apa adanya)
- **api_key**: Key MetaRPC Anda; `"TRIAL"` berfungsi untuk mencobanya (atau atur `MRPC_API_KEY` sebagai gantinya)

---

### Langkah 9️⃣: Verifikasi Koneksi MT5

Kembali di terminal MT5:

1. MT5 seharusnya otomatis memasukkan Anda ke akun demo baru Anda
2. Periksa **pojok kanan bawah** jendela terminal - Anda seharusnya melihat:
   - **Indikator koneksi hijau** (artinya terhubung ke server)
   - **Saldo akun Anda** (mis. $10,000)

**Anda sekarang siap untuk menguji!**

---

### Langkah 🔟: Mulai Menguji PyMT5

Dengan akun demo MT5 Anda yang sudah dibuat dan `settings.json` yang dikonfigurasi, Anda dapat mulai menjalankan contoh:

```bash
# Navigasi ke folder examples
cd examples

# Jalankan contoh pertama Anda
python main.py 1

# Atau jalankan secara interaktif
python main.py
```

Ketika operasi trading terjadi, saldo akun demo Anda akan naik atau turun sesuai. **Bereksperimenlah dengan bebas** - ini uang virtual, jadi tidak ada risiko!

Semua trade yang dieksekusi oleh PyMT5 akan muncul di terminal MT5 Anda secara real-time.

---

## 💡 Konsep Trading Inti

Sebelum Anda mengotomatiskan apa pun, ini adalah beberapa gagasan yang membuat sisa dokumen ini masuk akal.

### Istilah keuangan

| Istilah | Dalam satu baris |
| ---- | ----------- |
| **Balance** | Uang Anda yang sudah settle (trade terbuka tidak dihitung). |
| **Equity** | Saldo **plus** keuntungan/kerugian dari trade yang Anda buka sekarang. |
| **Margin** | Uang yang "dicadangkan" selama sebuah trade terbuka. |
| **Free margin** | Yang tersisa untuk membuka trade baru. |

Ketika Anda membuka sebuah trade, equity bergerak tick demi tick. Ketika Anda menutupnya, hasilnya melebur ke saldo. Di PyMT5 ini adalah `sugar.get_balance()`, `sugar.get_equity()`, `sugar.get_margin()` dan `sugar.get_free_margin()`.

### Membeli dan menjual

* **Buy** (posisi long) — Anda untung jika harga **naik**.
* **Sell** (posisi short) — Anda untung jika harga **turun**.

Anda trade dalam **lots** (volume). `0.01` adalah micro lot — ukuran terkecil yang umum, sempurna untuk belajar.

Dua cara untuk masuk:

* **Market order** — isi **sekarang** pada harga saat ini (`sugar.buy_market` / `sugar.sell_market`).
* **Order tertunda** — tunggu sebuah harga. Sebuah **LIMIT** menunggu harga yang lebih baik; sebuah **STOP** menunggu breakout (`sugar.buy_limit` / `sugar.sell_stop`, …).

### Melindungi sebuah trade

* **Stop-Loss (SL)** — tutup otomatis jika harga bergerak melawan Anda sejauh tertentu. Membatasi kerugian.
* **Take-Profit (TP)** — tutup otomatis begitu Anda mencapai target Anda.

Atur sebagai harga, atau biarkan SDK menghitungnya dari jarak **pip**:

```python
# stop 20-pip, target 40-pip, ukuran otomatis (risiko 1% dari saldo)
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```

### Order, posisi, deal

Ini membingungkan pendatang baru, jadi ingat:

* Sebuah **order** adalah *instruksi*.
* Sebuah **posisi** adalah *trade terbuka* yang dihasilkan.
* Sebuah **deal** adalah setiap *eksekusi* (fill) yang membangun sebuah posisi.

Di MT5 ini adalah hal yang **terpisah** (tidak seperti MT4). Sebuah market BUY yang terisi memberi Anda sebuah **posisi**, diidentifikasi oleh sebuah **ticket** — angka yang dikembalikan `buy_market()` dan yang diterima `close_position(ticket)`.

---

## 🧩 Memahami Tipe Password MT5

MT5 menggunakan **dua tipe password** untuk keamanan dan fleksibilitas:

### Master Password (Password Utama)

- **Akses penuh** ke akun trading Anda
- Dapat membuka/menutup trade, deposit/menarik dana, mengubah pengaturan
- **Ini adalah password yang Anda buat** selama registrasi akun
- Gunakan password ini untuk:
  - Trading (termasuk aplikasi PyMT5)
  - Mengubah pengaturan akun
  - Menarik dana (akun live)

### Investor Password (Password Hanya-Baca)

- **Akses hanya-lihat** ke akun Anda
- Dapat melihat trade, saldo, riwayat - **tetapi tidak dapat trade**
- Berguna untuk:
  - Membagikan performa trading Anda dengan orang lain (investor, teman)
  - Memantau akun Anda tanpa risiko
  - Alat audit dan analitik

**Cara mendapatkan investor password Anda:**

1. Di MT5, buka **Tools → Options**
2. Pilih tab **Server**
3. Klik **Change** di sebelah "Investor Password"
4. Atur investor password baru

---

## Memilih Broker (Opsional)

Meskipun Anda dapat menggunakan server demo MetaQuotes untuk latihan, Anda mungkin ingin memilih broker tertentu untuk:

- Trading live nanti
- Kondisi demo yang lebih baik (spread, instrumen)
- Dukungan regional tertentu

### Broker MT5 Populer:

**Catatan**: Ini bukan nasihat finansial. Selalu lakukan riset Anda sendiri sebelum memilih broker.

- **IC Markets** - Populer untuk forex dan spread rendah
- **Pepperstone** - Teregulasi dengan baik, ramah pemula
- **OANDA** - Reputasi kuat, menerima klien AS
- **XM** - Pembukaan akun mudah, banyak tipe akun
- **RoboForex** - Baik untuk trading otomatis
- **FxPro** - Kondisi demo trading yang sangat baik (digunakan dalam contoh PyMT5)

### Apa yang harus dicari:

- ✅ **Regulasi** - Periksa apakah diregulasi oleh FCA, ASIC, CySEC, dll.

- ✅ **Dukungan MT5** - Pastikan mereka menawarkan MT5 (bukan hanya MT4).

- ✅ **Akun Demo** - Demo gratis tanpa kedaluwarsa (meskipun akun demo biasanya bertahan 30 hari, lalu menjadi tidak aktif).

- ✅ **Spread Bagus** - Spread lebih rendah = biaya trading lebih rendah.

- ✅ **Dukungan Pelanggan** - Dukungan yang responsif dalam bahasa Anda.

---

## Apa Selanjutnya?

Setelah Anda memiliki akun demo dan memahami dasar-dasarnya, Anda siap untuk:

### 1. Menyiapkan PyMT5

Ikuti panduan memulai utama kami untuk menghubungkan PyMT5 ke akun MT5 Anda:

👉 **[Memulai dengan PyMT5](GETTING_STARTED.md)**

### 2. Memahami Arsitektur API

PyMT5 dibangun dalam **tiga level**, dari tingkat rendah hingga tingkat tinggi. Anda dapat memilih dari mana memulai tergantung kebutuhan Anda:

#### Level 1: MT5Account (Fondasi gRPC Tingkat Rendah)
👉 **[Ikhtisar MT5Account](../MT5Account/MT5Account.Master.Overview.md)**

- **Panggilan gRPC langsung** ke terminal MT5
- **Fondasi dari segalanya** - semua level lain menggunakan ini secara internal
- Kontrol dan fleksibilitas maksimum
- Terbaik untuk: Pengguna lanjutan yang membutuhkan kontrol detail

#### Level 2: MT5Service (Wrapper yang Nyaman)
👉 **[Ikhtisar MT5Service](../MT5Service/MT5Service.Overview.md)**

- **Metode wrapper** di atas panggilan gRPC MT5Account
- Penanganan error dan parsing balasan yang disederhanakan
- Lebih mudah digunakan daripada gRPC mentah
- Terbaik untuk: Sebagian besar skenario trading umum

#### Level 3: MT5Sugar (Helper Tingkat Tinggi)
👉 **[Ikhtisar API MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- **Syntactic sugar** dan metode kemudahan
- Operasi yang dapat dirantai, default cerdas
- Paling intuitif dan ramah pemula
- Terbaik untuk: Prototyping cepat dan strategi sederhana

---

## Pengingat Penting

### 🛡️ Keamanan

- **Jangan pernah membagikan master password Anda** dengan siapa pun
- Gunakan investor password untuk alat pemantauan/analitik
- Jaga kredensial Anda tetap aman (gunakan password manager)

### 📊 Manajemen Risiko

- Akun demo **bebas risiko**, tetapi bentuklah kebiasaan baik:
  - Selalu gunakan Stop Loss
  - Jangan mempertaruhkan lebih dari 1-2% per trade
  - Pahami perhitungan position sizing

### 🧪 Pengujian

- Uji semua kode PyMT5 Anda **di demo terlebih dahulu**
- Verifikasi strategi selama berminggu-minggu/berbulan-bulan, bukan berhari-hari
- Paper trading (demo) tidak menjamin hasil live

### 📚 Edukasi

- Trading memiliki kurva belajar yang curam
- Fokus pada belajar, bukan menghasilkan
- Pertimbangkan kursus, buku, dan komunitas

---

## Perintah Python yang Berguna

### Instalasi

```bash
# Instal paket PyMT5 dengan semua dependensi
pip install MetaRpcMT5
```

### Menjalankan Contoh

```bash
# Navigasi ke folder examples terlebih dahulu
cd examples

# Opsi 1: Jalankan contoh tertentu berdasarkan nomor
python main.py 1

# Opsi 2: Menu interaktif
python main.py

# Opsi 3: Jalankan file contoh secara langsung
python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```

### Memeriksa Lingkungan

```bash
# Verifikasi versi Python (membutuhkan 3.8+)
python --version
```

---

**Siap untuk mulai coding?** Menuju ke [Memulai](GETTING_STARTED.md) untuk menghubungkan PyMT5 ke akun MT5 Anda!

**Semoga sukses dengan perjalanan trading Anda! 🚀**

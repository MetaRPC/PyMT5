# Memulai dengan PyMT5

> **Penyiapan Cepat & Ikhtisar** - Mulai mengotomatiskan trading Anda dengan PyMT5 (Python untuk MetaTrader 5) dalam hitungan menit.

---

## 🎯 Apa itu PyMT5?

**PyMT5** adalah pustaka client Python kelas industri dan type-safe untuk berinteraksi dengan terminal **MetaTrader 5** melalui **gRPC** berkinerja tinggi. Ini menghilangkan wrapper DLL C++ yang kompleks dan menyediakan trading programatik yang langsung dan andal.

Ini diorganisir dalam **tiga lapis** yang bisa Anda campur dengan bebas:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — gRPC mentah, protobuf masuk/keluar, kontrol penuh.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — objek bertipe, argumen biasa.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — helper satu baris.

Lihat [Peta Proyek](PROJECT_MAP.md) untuk melihat bagaimana semuanya cocok bersama.

### 🌟 Keunggulan Utama

-  **Throughput Tinggi**: Streaming gRPC native untuk tick harga sub-milidetik dan eksekusi trade.
-  **Arsitektur Tiga Lapis**: gRPC tingkat rendah (`MT5Account`), metode wrapper bertipe (`MT5Service`), dan kemudahan tingkat tinggi (`MT5Sugar`).
-  **Koneksi Tangguh**: Auto-reconnect, exponential backoff, dan penyembuhan channel yang transparan.
-  **Cakupan Penuh**: API terminal MT5 yang lengkap — akun, data pasar, trading, dan streaming real-time — di seluruh tiga lapis.

---

## 📦 Instalasi & unduhan

Dua cara memakai PyMT5 — ambil **proyek siap pakai kami**, atau ambil **hanya stub protobuf** dan bangun client Anda sendiri.

### 1 · Ambil proyek kami (direkomendasikan)

Semua yang kami bangun: tiga lapis (`MT5Sugar` / `MT5Service` / `MT5Account`), wrapper bertipe, dan stub yang dihasilkan — semuanya terhubung. SDK tiga lapis disertakan **dengan repositori**, jadi klon dan instal client tingkat rendah dari `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # menginstal MetaRpcMT5 (MT5Account + stub protobuf)
python examples/read_account.py     # run pertama read-only
```

Ini memberi Anda `MT5Account` (tingkat rendah) dari paket `MetaRpcMT5` yang terinstal, **ditambah** `MT5Service` dan `MT5Sugar` (lapis menengah/tinggi di `src/pymt5/`) dan `examples/` yang bisa dijalankan.

> 🎓 **Baru di sini? Mulai dengan repo lengkap (`git clone` di atas).** Itu cara masuk terbaik: Anda mendapat ketiga **lapis** berdampingan (`MT5Account` → `MT5Service` → `MT5Sugar`) dan **contoh siap pakai yang ditulis pada masing-masingnya** yang bisa Anda jalankan dan baca. Pelajari SDK dengan cara ini dulu — hanya setelah Anda nyaman barulah pertimbangkan membangun milik Anda sendiri dari proto mentah (opsi 2 di bawah).

> Kedua penulisan import berfungsi: `from MetaRpcMT5 import MT5Account` dan `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Ambil hanya proto dan bangun sendiri (gRPC mentah)

**Untuk penggunaan tingkat lanjut — setelah Anda mengenal SDK.** Lewati lapis-lapis kami dan berkomunikasi dengan gateway langsung dari stub yang dihasilkan. Stub disertakan di folder **`package/MetaRpcMT5/`** (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py`, dan helper).

**Unduh hanya folder `package/`** (bukan seluruh repo) — misalnya:

```bash
# A) tercepat — ambil hanya subfolder (tanpa riwayat git)
npx degit MetaRPC/PyMT5/package package

# B) git murni — sparse-checkout hanya package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

Lalu instal runtime gRPC + protobuf di sampingnya:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

Sumber **`.proto`** mentah (untuk meregenerasi stub bagi bahasa atau versi lain) ada di **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*.

> ⚠️ **Stub tidak berdiri sendiri — ambil seluruh folder `package/MetaRpcMT5/`, bukan file tunggal.** Setiap `*_pb2.py` saling meng-import saudaranya dan subfolder `helpers/`. Jalur ini memberi Anda **gRPC mentah tanpa SDK 3-lapis** — lihat [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 API Key & Autentikasi

Terhubung ke endpoint produksi MetaRPC (`mt5.mrpc.pro:443`) memerlukan API key:

1. **Daftar**: Buat akun gratis di [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. **Buat API Key**: Di dashboard MetaRPC Portal Anda di [https://mrpc.pro/my](https://mrpc.pro/my), buka **API Keys** untuk membuat dan menyalin API token pribadi Anda.
3. **Konfigurasi Koneksi**: Berikan API key / token Anda bersama alamat server (`mt5.mrpc.pro:443`) di pengaturan koneksi Anda — atau atur variabel lingkungan `MRPC_API_KEY` alih-alih menuliskannya secara hard-code.

> 💡 **`TRIAL` / tanpa key.** Belum punya akun? Berikan nilai literal `TRIAL` sebagai key untuk terhubung dan melihat-lihat pertama kali. Key Anda sendiri — gratis dari pendaftaran — untuk penggunaan normal.

Anda juga memerlukan akun **demo** MT5 (login / password / server, mis. `MetaQuotes-Demo`) — lihat [MT5 untuk Pemula](MT5_For_Beginners.md) untuk membuatnya (satu klik seharga $1, atau gratis melalui terminal MT5).

### 🆔 Session ID bersifat otomatis

Anda tidak pernah memanggil `GetId` atau menyediakan header `id`. Pada `Connect` / `ConnectEx` server menghasilkan GUID sesi terminal (`terminalInstanceGuid`) dan SDK melampirkannya — bersama `APIKey` Anda — ke setiap permintaan dan stream berikutnya secara otomatis.

---

## 🔌 Connect & baca akun

Client tingkat rendah adalah semua yang Anda butuhkan untuk connect dan membaca:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"Saldo: {summary.account_balance}, Equity: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 Trade pertama (demo)

Bungkus akun dalam **Sugar** untuk trading satu baris di akun demo Anda:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # posisi demo kecil
print("dibuka #", ticket)
await sugar.close_position(ticket)
```

Helper trading melempar exception saat ada penolakan broker — bungkus dalam `try/except`. Lihat [Return Codes & model error](RETURN_CODES_REFERENCE.md).

---

## 🪜 Turun satu lapis

Sugar membungkus Service, dan Service membungkus Account — gunakan lapis yang lebih rendah kapan pun Anda butuh sesuatu yang tidak diekspos oleh lapis yang lebih tinggi:

```python
service = sugar.service          # MT5Service — objek bertipe
account = service.get_account()  # MT5Account — protobuf mentah

quote = await service.get_symbol_tick("EURUSD")   # tick bertipe → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # *Data protobuf mentah
```

---

## 🗺️ Peta Jalan Dokumentasi

Untuk memanfaatkan PyMT5 secara maksimal, ikuti urutan baca yang disarankan ini:

1.  **[Proyek Pertama Anda](Your_First_Project.md)** - Bangun dan jalankan proyek yang berfungsi dalam 10 menit.
2.  **[Peta Proyek](PROJECT_MAP.md)** - Pahami 3 lapis arsitektur dan alur interaksi.
3.  **[Glosarium](GLOSSARY.md)** - Terminologi MetaTrader 5 dan trading algoritmik yang esensial.
4.  **[MT5 untuk Pemula](MT5_For_Beginners.md)** - Panduan penyiapan terminal dan akun demo langkah demi langkah.
5.  **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)** - Berlangganan tick, trade, DOM, dan update posisi.
6.  **[Return Codes](RETURN_CODES_REFERENCE.md)** - Referensi lengkap return code broker dan gateway.
7.  **[Ekosistem SDK](SDK_Ecosystem.md)** - Bagaimana PyMT5 berpasangan dengan **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) untuk menyalin trade di beberapa akun.

# Panduan Sandbox Kode Pengguna

## Apa ini?

Ini adalah **sandbox Anda** untuk menulis kode trading MT5 kustom di Python. Penyiapan koneksi sudah selesai - Anda hanya perlu menambahkan logika trading Anda!

## 🏁 Memulai Cepat

1. **Case sudah aktif di main.py**
   - Buka `examples/main.py`
   - Case "17" untuk sandbox kode pengguna siap digunakan

2. **Buka `examples/5_usercode/17_usercode.py`**
   - Tulis kode Anda atau uncomment contoh

3. **Jalankan:**
   ```bash
   cd examples
   python main.py usercode
   ```

Selesai! Kode Anda akan dieksekusi dengan koneksi MT5 penuh.

## Cara menggunakan

### Opsi 1: Uncomment contoh

File berisi 5 contoh siap pakai:

```python
# Contoh 1: Dapatkan saldo akun (Sugar - termudah)
# balance = await sugar.get_balance()
# print(f"Saldo: {balance:.2f}")
```

Cukup hapus `#` untuk mengaktifkan!

### Opsi 2: Tulis kode Anda sendiri

Tambahkan logika Anda di antara penanda:

```python
# =================================================================
# KODE ANDA DI SINI
# =================================================================

# Strategi trading Anda di sini...

# TODO: Tulis logika trading Anda di sini
```

## Perintah yang tersedia

Jalankan kode Anda dengan:

```bash
# Dari direktori examples
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## Apa yang sudah dikonfigurasi

+ **Koneksi** - terminal MT5 terhubung via gRPC

+ **Konfigurasi** - Dimuat dari `examples/0_common/settings.json`

+ **account** - klien gRPC tingkat rendah (MT5Account)

+ **service** - wrapper tingkat menengah (MT5Service)

+ **sugar** - Sugar API tingkat tinggi (MT5Sugar)

+ **async/await** - Semua metode bersifat asinkron

## 🧩 Bisakah saya mencampur level API?

**Ya!** Anda dapat menggunakan ketiga level dalam file yang sama:

```python
# Tingkat rendah (protobuf gRPC langsung)
summary = await account.account_summary()
balance_pb = summary.account_balance

# Tingkat menengah (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# Tingkat tinggi (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

Ketiga variabel tersedia secara bersamaan:

- `account` - untuk kontrol penuh (protobuf gRPC)
- `service` - untuk metode yang nyaman (lapisan Service)
- `sugar` - untuk penggunaan paling sederhana (Sugar API)

## Referensi cepat

### Dapatkan informasi akun

```python
# Sugar API (termudah)
balance = await sugar.get_balance()
print(f"Saldo: {balance:.2f}")

# Service API (lebih detail)
account_info = await service.get_account_summary()
print(f"Saldo: {account_info.balance:.2f} {account_info.currency}")
print(f"Equity:  {account_info.equity:.2f}")

# Account API (kontrol penuh)
summary = await account.account_summary()
print(f"Saldo: {summary.account_balance:.2f}")
```

### Dapatkan harga saat ini

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### Buka market order

```python
# Sugar API (termudah)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order dibuka: #{ticket}")
except Exception as e:
    print(f"Order gagal: {e}")

# Dengan SL/TP dalam pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Hitung position size berdasarkan risiko (2% dengan SL 50 pip)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Tempatkan order tertunda

```python
# Buy Limit dengan harga absolut dan SL/TP dalam pips
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop dengan harga absolut
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit dengan harga absolut dan SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### Dapatkan posisi terbuka

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"Posisi terbuka: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"Keuntungan: {pos.profit:.2f}")

# Service API dengan filter
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### Tutup posisi

```python
# Tutup posisi tertentu
await sugar.close_position(ticket)

# Tutup semua posisi untuk simbol
await sugar.close_all_positions("EURUSD")

# Tutup semua posisi (semua simbol)
await sugar.close_all_positions()
```

### Modifikasi posisi

```python
# Modifikasi SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Modifikasi hanya Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# Modifikasi hanya Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Hitung position size

```python
# Hitung position size berdasarkan risiko
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"Volume untuk risiko 2% dengan SL 20 pip: {volume:.2f} lot")

# Lalu gunakan volume yang dihitung
ticket = await sugar.buy_market("EURUSD", volume)
```

## Return Code (RetCode)

**Selalu periksa returned_code setelah operasi trading!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# Bangun request
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Market order (price akan diisi oleh broker)
    # ... field lainnya
)

result = await service.place_order(request)

# Periksa RetCode
if result.returned_code == 10009:  # Berhasil untuk market order
    print(f"[OK] Order dibuka: #{result.order}")
elif result.returned_code == 10008:  # Berhasil untuk order tertunda
    print(f"[OK] Order tertunda ditempatkan: #{result.order}")
else:
    print(f"[X] Order gagal: {result.comment} (kode {result.returned_code})")
```

**RetCode Umum:**

- `10009` - Market order berhasil dieksekusi
- `10008` - Order tertunda berhasil ditempatkan
- `10019` - Uang tidak cukup (margin tidak cukup)
- `10016` - Stops tidak valid (SL/TP terlalu dekat dengan harga)
- `10018` - Market tutup

Daftar lengkap: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ Penanganan error

PyMT5 menggunakan exception Python untuk penanganan error:

### 1. Error koneksi/jaringan

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Error koneksi atau jaringan: {e}")
    return
```

### 2. Error operasi trading (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Trade ditolak: {result.comment}")
```

**Selalu periksa KEDUANYA!**

### Pola yang disarankan:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] Berhasil: Order #{result.order}")
    else:
        print(f"[X] Gagal: {result.comment} (kode: {result.returned_code})")

except Exception as e:
    print(f"[X] Error: {e}")
```

## 📝 Dokumentasi

- [Ikhtisar Master MT5Account](../MT5Account/MT5Account.Master.Overview.md) - Referensi API lengkap (43 metode)
- [Ikhtisar MT5Service](../MT5Service/MT5Service.Overview.md) - Wrapper tingkat menengah (37 metode)
- [Ikhtisar Master MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md) - Sugar API tingkat tinggi (62 metode + 7 properti)
- [Referensi Penggunaan ENUM](ENUMS_USAGE_REFERENCE.md) - Semua ENUM di satu tempat

## 🔑 Konfigurasi

Konfigurasi dibaca dari `examples/0_common/settings.json` oleh `load_settings()` — itu satu-satunya config yang digunakan contoh (tidak ada lapisan `.env`).

```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

Diperlukan: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`. `api_key` bersifat opsional — ia jatuh kembali ke variabel lingkungan `MRPC_API_KEY`, lalu ke `"TRIAL"`.

Lihat [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) untuk loader-nya.

## Tips

1. **Mulai sederhana** - Uncomment satu contoh pada satu waktu

2. **Gunakan Sugar API** - Metode seperti `buy_market_with_pips()` dan 
`calculate_position_size()` lebih mudah daripada tingkat rendah

3. **Periksa returned_code** - Selalu validasi operasi trading (10009 = berhasil)

4. **Uji di demo** - Pastikan Anda menggunakan akun demo terlebih dahulu!

5. **Baca dokumentasi** - [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) menjelaskan semua kode error

6. **Gunakan async/await** - Semua metode bersifat asinkron

7. **Type hint** - Gunakan autocomplete IDE untuk pengalaman pengembangan yang lebih baik

8. **Periksa contoh** - Lihat folder `examples/` untuk 15+ contoh yang berfungsi

## Kesalahan umum

[X] **Lupa menggunakan await**
```python
balance = sugar.get_balance()  # JANGAN lupa await!
```

[+] **Selalu gunakan await**
```python
balance = await sugar.get_balance()
```

[X] **Tidak memeriksa exception**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # Tanpa try/except!
```

[+] **Selalu tangani exception**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order dibuka: #{ticket}")
except Exception as e:
    print(f"Error: {e}")
```

[X] **Tidak memeriksa returned_code**
```python
result = await service.place_order(request)
# Mengasumsikan itu berhasil!
```

[+] **Periksa returned_code untuk operasi trading**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Trade gagal: {result.comment}")
    return
```

## Mendapatkan bantuan

- **Tipe protobuf**: Periksa folder `package/MetaRpcMT5/` untuk semua definisi protobuf
- **Kode error**: Lihat [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **Contoh**: Periksa folder `examples/` untuk kode yang berfungsi
- **Dokumentasi API**: Lihat folder docs untuk referensi lengkap

## Contoh: Strategi trading lengkap

Berikut contoh lengkap yang mendemonstrasikan penanganan error yang benar:

```python
async def run_user_code():
    """Fungsi sandbox Anda - tulis kode Anda di sini!"""

    try:
        # Muat konfigurasi
        config = load_settings()
    except Exception as e:
        print(f"Error konfigurasi: {e}")
        return

    try:
        # Connect ke MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Error koneksi: {e}")
        return

    # Buat wrapper service dan sugar
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # Dapatkan informasi akun
    try:
        balance = await sugar.get_balance()
        print(f"Saldo: {balance:.2f}")
    except Exception as e:
        print(f"Error saldo: {e}")
        return

    # Hitung position size berdasarkan risiko (1% dengan SL 50 pip)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Error position size: {e}")
        return

    # Buka posisi dengan volume yang dihitung
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] Posisi dibuka: #{ticket} dengan {volume:.2f} lot")
    except Exception as e:
        print(f"Error order: {e}")
        return

    print("Eksekusi strategi selesai!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**Selamat trading!**

# Panduan Sandbox Kod Pengguna

## Apakah ini?

Ini ialah **sandbox anda** untuk menulis kod dagangan MT5 tersuai dalam Python. Persediaan sambungan sudah selesai - anda hanya perlu menambah logik dagangan anda!

## 🏁 Permulaan Pantas

1. **Kes sudah aktif dalam main.py**
   - Buka `examples/main.py`
   - Kes "17" untuk sandbox kod pengguna sedia untuk digunakan

2. **Buka `examples/5_usercode/17_usercode.py`**
   - Tulis kod anda atau nyahkomen contoh

3. **Jalankan:**
   ```bash
   cd examples
   python main.py usercode
   ```

Itu sahaja! Kod anda akan dilaksanakan dengan sambungan MT5 penuh.

## Cara menggunakan

### Pilihan 1: Nyahkomen contoh

Fail ini mengandungi 5 contoh sedia guna:

```python
# Contoh 1: Dapatkan baki akaun (Sugar - paling mudah)
# balance = await sugar.get_balance()
# print(f"Baki: {balance:.2f}")
```

Hanya buang `#` untuk mengaktifkan!

### Pilihan 2: Tulis kod anda sendiri

Tambah logik anda antara penanda:

```python
# =================================================================
# KOD ANDA DI SINI
# =================================================================

# Strategi dagangan anda di sini...

# TODO: Tulis logik dagangan anda di sini
```

## Perintah tersedia

Jalankan kod anda dengan:

```bash
# Dari direktori examples
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## Apa yang sudah dikonfigurasi

+ **Connection** - Terminal MT5 disambung melalui gRPC

+ **Configuration** - Dimuatkan dari `examples/0_common/settings.json`

+ **account** - Klien gRPC peringkat rendah (MT5Account)

+ **service** - Pembalut peringkat pertengahan (MT5Service)

+ **sugar** - API Sugar peringkat tinggi (MT5Sugar)

+ **async/await** - Semua kaedah adalah tak segerak

## 🧩 Bolehkah saya mencampurkan tahap API?

**Ya!** Anda boleh menggunakan ketiga-tiga tahap dalam fail yang sama:

```python
# Peringkat rendah (protobuf gRPC langsung)
summary = await account.account_summary()
balance_pb = summary.account_balance

# Peringkat pertengahan (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# Peringkat tinggi (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

Ketiga-tiga pemboleh ubah tersedia secara serentak:

- `account` - untuk kawalan penuh (protobuf gRPC)
- `service` - untuk kaedah yang mudah (lapisan Service)
- `sugar` - untuk penggunaan paling ringkas (API Sugar)

## Rujukan pantas

### Dapatkan maklumat akaun

```python
# API Sugar (paling mudah)
balance = await sugar.get_balance()
print(f"Baki: {balance:.2f}")

# API Service (lebih banyak butiran)
account_info = await service.get_account_summary()
print(f"Baki: {account_info.balance:.2f} {account_info.currency}")
print(f"Equity:  {account_info.equity:.2f}")

# API Account (kawalan penuh)
summary = await account.account_summary()
print(f"Baki: {summary.account_balance:.2f}")
```

### Dapatkan harga semasa

```python
# API Sugar
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# API Service
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### Buka market order

```python
# API Sugar (paling mudah)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order dibuka: #{ticket}")
except Exception as e:
    print(f"Order gagal: {e}")

# Dengan SL/TP dalam pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Kira saiz posisi berdasarkan risiko (2% dengan SL 50 pip)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Letakkan pending order

```python
# Buy Limit dengan harga mutlak dan SL/TP dalam pips
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop dengan harga mutlak
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit dengan harga mutlak dan SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### Dapatkan posisi terbuka

```python
# API Sugar
positions = await sugar.get_open_positions()
print(f"Posisi terbuka: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"Keuntungan: {pos.profit:.2f}")

# API Service dengan penapis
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

### Ubah suai posisi

```python
# Ubah suai SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Ubah suai Stop Loss sahaja
await sugar.modify_position_sl(ticket, sl=1.0850)

# Ubah suai Take Profit sahaja
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Kira saiz posisi

```python
# Kira saiz posisi berdasarkan risiko
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"Volume untuk risiko 2% dengan SL 20 pip: {volume:.2f} lot")

# Kemudian guna volume yang dikira
ticket = await sugar.buy_market("EURUSD", volume)
```

## Kod Pulangan (RetCodes)

**Sentiasa semak returned_code selepas operasi dagangan!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# Bina request
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Market order (harga akan diisi oleh broker)
    # ... medan lain
)

result = await service.place_order(request)

# Semak RetCode
if result.returned_code == 10009:  # Kejayaan untuk market order
    print(f"[OK] Order dibuka: #{result.order}")
elif result.returned_code == 10008:  # Kejayaan untuk pending order
    print(f"[OK] Pending order diletakkan: #{result.order}")
else:
    print(f"[X] Order gagal: {result.comment} (kod {result.returned_code})")
```

**RetCode Biasa:**

- `10009` - Market order berjaya dilaksanakan
- `10008` - Pending order berjaya diletakkan
- `10019` - Wang tidak mencukupi (margin tidak mencukupi)
- `10016` - Stops tidak sah (SL/TP terlalu dekat dengan harga)
- `10018` - Pasaran ditutup

Senarai penuh: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ Pengendalian error

PyMT5 menggunakan pengecualian Python untuk pengendalian error:

### 1. Error sambungan/rangkaian

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Error sambungan atau rangkaian: {e}")
    return
```

### 2. Error operasi dagangan (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Dagangan ditolak: {result.comment}")
```

**Sentiasa semak KEDUA-DUANYA!**

### Corak disyorkan:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] Berjaya: Order #{result.order}")
    else:
        print(f"[X] Gagal: {result.comment} (kod: {result.returned_code})")

except Exception as e:
    print(f"[X] Error: {e}")
```

## 📝 Dokumentasi

- [Gambaran Keseluruhan Master MT5Account](../MT5Account/MT5Account.Master.Overview.md) - Rujukan API lengkap (43 kaedah)
- [Gambaran Keseluruhan MT5Service](../MT5Service/MT5Service.Overview.md) - Pembalut peringkat pertengahan (37 kaedah)
- [Gambaran Keseluruhan Master MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md) - API Sugar peringkat tinggi (62 kaedah + 7 properties)
- [Rujukan Penggunaan ENUMS](ENUMS_USAGE_REFERENCE.md) - Semua ENUM di satu tempat

## 🔑 Konfigurasi

Konfigurasi dibaca dari `examples/0_common/settings.json` oleh `load_settings()` — itulah satu-satunya konfigurasi yang digunakan oleh contoh (tiada lapisan `.env`).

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

Wajib: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`. `api_key` adalah pilihan — ia jatuh balik kepada pemboleh ubah persekitaran `MRPC_API_KEY`, kemudian kepada `"TRIAL"`.

Lihat [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) untuk pemuat.

## Petua

1. **Mulakan ringkas** - Nyahkomen satu contoh pada satu masa

2. **Guna API Sugar** - Kaedah seperti `buy_market_with_pips()` dan 
`calculate_position_size()` lebih mudah daripada peringkat rendah

3. **Semak returned_code** - Sentiasa sahkan operasi dagangan (10009 = berjaya)

4. **Uji pada demo** - Pastikan anda menggunakan akaun demo dahulu!

5. **Baca dokumentasi** - [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) menerangkan semua kod error

6. **Guna async/await** - Semua kaedah adalah tak segerak

7. **Petunjuk jenis** - Guna autolengkap IDE untuk pengalaman pembangunan yang lebih baik

8. **Semak contoh** - Lihat folder `examples/` untuk 15+ contoh yang berfungsi

## Kesilapan biasa

[X] **Lupa menggunakan await**
```python
balance = sugar.get_balance()  # JANGAN lupa await!
```

[+] **Sentiasa guna await**
```python
balance = await sugar.get_balance()
```

[X] **Tidak menyemak pengecualian**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # Tiada try/except!
```

[+] **Sentiasa kendalikan pengecualian**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order dibuka: #{ticket}")
except Exception as e:
    print(f"Error: {e}")
```

[X] **Tidak menyemak returned_code**
```python
result = await service.place_order(request)
# Menganggap ia berjaya!
```

[+] **Semak returned_code untuk operasi dagangan**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Dagangan gagal: {result.comment}")
    return
```

## Mendapatkan bantuan

- **Jenis protobuf**: Semak folder `package/MetaRpcMT5/` untuk semua definisi protobuf
- **Kod error**: Lihat [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **Contoh**: Semak folder `examples/` untuk kod yang berfungsi
- **Dokumentasi API**: Lihat folder dokumen untuk rujukan lengkap

## Contoh: Strategi dagangan lengkap

Berikut ialah contoh lengkap yang menunjukkan pengendalian error yang betul:

```python
async def run_user_code():
    """Fungsi sandbox anda - tulis kod anda di sini!"""

    try:
        # Muatkan konfigurasi
        config = load_settings()
    except Exception as e:
        print(f"Error konfigurasi: {e}")
        return

    try:
        # Sambung ke MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Error sambungan: {e}")
        return

    # Cipta pembalut service dan sugar
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # Dapatkan maklumat akaun
    try:
        balance = await sugar.get_balance()
        print(f"Baki: {balance:.2f}")
    except Exception as e:
        print(f"Error baki: {e}")
        return

    # Kira saiz posisi berdasarkan risiko (1% dengan SL 50 pip)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Error saiz posisi: {e}")
        return

    # Buka posisi dengan volume yang dikira
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] Posisi dibuka: #{ticket} dengan {volume:.2f} lot")
    except Exception as e:
        print(f"Error order: {e}")
        return

    print("Pelaksanaan strategi selesai!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**Selamat berdagang!**

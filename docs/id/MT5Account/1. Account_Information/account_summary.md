# Mendapatkan Ringkasan Akun Lengkap

> **Permintaan:** snapshot akun lengkap dengan **semua properti penting** dalam satu panggilan (saldo, Equity, leverage, mata uang, waktu server, dll.).

**Informasi API:**

* **API tingkat rendah:** `MT5Account.account_summary(...)` (didefinisikan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Layanan gRPC:** `mt5_term_api.AccountHelper`
* **Definisi proto:** `AccountSummary` (didefinisikan dalam `mt5-term-api-account-helper.proto`)

### RPC

* **Layanan:** `mt5_term_api.AccountHelper`
* **Metode:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **Klien tingkat rendah (dihasilkan):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 Hal-hal pokok

* **Apa ini.** Dapatkan snapshot akun lengkap dengan semua properti penting dalam satu panggilan.
* **Mengapa Anda membutuhkannya.** Cara paling efisien untuk mendapatkan beberapa properti akun (saldo, Equity, leverage, dll.).
* **Kapan menggunakannya.** Gunakan ini untuk info akun umum. Gunakan metode `account_info_*` hanya untuk properti spesifik tunggal.

---

## 🎯 Tujuan

Gunakan untuk mendapatkan informasi akun komprehensif:

* Metode **DIREKOMENDASIKAN** untuk mendapatkan Ikhtisar akun
* Dapatkan saldo, Equity, kredit dalam satu panggilan
* Periksa login, nama, server, perusahaan akun
* Dapatkan leverage dan trade mode (demo/real)
* Dapatkan mata uang akun
* Dapatkan waktu server dengan offset UTC
* Efisien - satu round-trip sebagai ganti beberapa panggilan

---

## 📚 Tutorial

Untuk penjelasan rinci baris demi baris dengan contoh, lihat:
**-> [account_summary - Cara kerjanya](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## Signature Metode

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Pesan permintaan:**

```protobuf
message AccountSummaryRequest {
  // Empty - no parameters needed
}
```

**Pesan balasan:**

```protobuf
message AccountSummaryReply {
  oneof response {
    AccountSummaryData data = 1;
    Error error = 2;
  }
}

message AccountSummaryData {
  int64 account_login = 1;
  double account_balance = 2;
  double account_equity = 3;
  string account_user_name = 4;
  int64 account_leverage = 5;
  MrpcEnumAccountTradeMode account_trade_mode = 6;
  string account_company_name = 7;
  string account_currency = 8;
  google.protobuf.Timestamp server_time = 9;
  int64 utc_timezone_server_time_shift_minutes = 10;
  double account_credit = 11;
  double account_margin = 12;
  int32 server_utc_offset_seconds = 13;
  google.protobuf.Timestamp server_time_utc = 14;
  double account_margin_free = 15;
  double account_margin_level = 16;
  MrpcEnumAccountMarginMode account_margin_mode = 17;
  bool account_trade_allowed = 18;
  bool account_trade_expert = 19;
  bool terminal_connected = 20;
  bool terminal_trade_allowed = 21;
}
```

---

## 🔽 Input

| Parameter     | Tipe                    | Deskripsi                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (opsional)   | Deadline untuk panggilan gRPC (datetime UTC)              |
| `cancellation_event` | `asyncio.Event` (opsional) | Event untuk membatalkan operasi                    |

**Tidak perlu property_id** - metode ini mengembalikan semua properti yang tersedia.

**Opsi deadline:**

```python
from datetime import datetime, timedelta, timezone

# 1. Dengan deadline (direkomendasikan)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. Dengan event pembatalan
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. Tanpa deadline (menggunakan timeout default jika dikonfigurasi)
summary = await account.account_summary()
```

---

## ⬆️ Output - `AccountSummaryData`

| Field                                  | Tipe                        | Tipe Python | Deskripsi                                          |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`       | Nomor akun                                       |
| `account_balance`                      | `double`                    | `float`     | Saldo akun dalam mata uang deposit                  |
| `account_equity`                       | `double`                    | `float`     | Equity akun (saldo + keuntungan/kerugian mengambang)      |
| `account_user_name`                    | `string`                    | `str`       | Nama pemilik akun                                   |
| `account_leverage`                     | `int64`                     | `int`       | Leverage akun (mis., 100 untuk 1:100)              |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | Trade mode: 0=DEMO, 1=CONTEST, 2=REAL               |
| `account_company_name`                 | `string`                    | `str`       | Nama broker/perusahaan                                  |
| `account_currency`                     | `string`                    | `str`       | Mata uang akun (USD, EUR, dll.)                    |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | Waktu server saat ini                                  |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | Offset zona waktu server dari UTC (dalam menit)         |
| `account_credit`                       | `double`                    | `float`     | Kredit akun dalam mata uang deposit                   |
| `account_margin`                       | `double`                    | `float`     | Margin yang sedang digunakan (mata uang deposit)             |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | Offset zona waktu server dari UTC (dalam detik)         |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | Waktu server saat ini dalam UTC                            |
| `account_margin_free`                  | `double`                    | `float`     | Margin bebas yang tersedia (mata uang deposit)             |
| `account_margin_level`                 | `double`                    | `float`     | Level margin dalam persen                              |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`       | Mode perhitungan margin                              |
| `account_trade_allowed`                | `bool`                      | `bool`      | Apakah trading diizinkan pada akun            |
| `account_trade_expert`                 | `bool`                      | `bool`      | Apakah trading Expert Advisor diizinkan            |
| `terminal_connected`                   | `bool`                      | `bool`      | Apakah terminal terhubung ke server      |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | Apakah trading diizinkan di terminal           |

**Nilai kembalian:** Metode ini mengembalikan objek `AccountSummaryData` dengan semua field dapat diakses sebagai atribut.

---

## 🧱 Enum terkait (dari proto)

> **Catatan:** Tabel menampilkan nama konstanta yang disederhanakan agar mudah dibaca.
> Dalam kode Python, gunakan path enum lengkap dari modul account_helper.

### `MrpcEnumAccountTradeMode`

Didefinisikan dalam `mt5-term-api-account-helper.proto`.

| Constant | Value | Deskripsi |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | Akun demo |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | Akun contest |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | Akun real |

**Penggunaan di Python:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Akses konstanta
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# Periksa mode akun
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("Akun real - hati-hati!")
```

---

## 🧩 Catatan & Tips

* **Metode DIREKOMENDASIKAN:** Ini adalah cara paling efisien untuk mendapatkan informasi akun - gunakan ini sebagai ganti beberapa panggilan `account_info_*`.
* **Reconnection otomatis:** Semua metode `MT5Account` memiliki perlindungan bawaan terhadap error gRPC sementara dengan reconnection otomatis melalui `execute_with_reconnect`.
* **Timeout default:** Jika `deadline` adalah `None`, metode akan menunggu tanpa batas (atau hingga timeout server).
* **Koneksi diperlukan:** Anda harus memanggil `connect_by_host_port()` atau `connect_by_server_name()` sebelum menggunakan metode ini.
* **Info margin disertakan:** Metode ini sudah mengembalikan `account_margin`, `account_margin_free` dan `account_margin_level` (ditambah `account_margin_mode`) — tidak perlu panggilan `account_info_double()` terpisah untuk itu.
* **Waktu server:** Field `server_time` adalah protobuf Timestamp - konversi dengan `.ToDatetime()` atau `.seconds`.

---

## 🔗 Contoh Penggunaan

### 1) Mendapatkan ringkasan akun lengkap

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    # Buat instance akun
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Hubungkan terlebih dahulu
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Atur deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Dapatkan ringkasan
        summary = await account.account_summary(deadline=deadline)

        # Akses field
        print(f"Ringkasan Akun:")
        print(f"  Login: {summary.account_login}")
        print(f"  Nama: {summary.account_user_name}")
        print(f"  Saldo: ${summary.account_balance:.2f}")
        print(f"  Equity: ${summary.account_equity:.2f}")
        print(f"  Kredit: ${summary.account_credit:.2f}")
        print(f"  Mata Uang: {summary.account_currency}")
        print(f"  Leverage: 1:{summary.account_leverage}")
        print(f"  Broker: {summary.account_company_name}")

        # Trade mode
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  Mode: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Mencetak info akun yang diformat

```python
async def print_account_info(account: MT5Account):
    """Cetak informasi akun yang diformat dengan rapi"""
    summary = await account.account_summary()

    # Tentukan tipe akun
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Hitung P/L Mengambang
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"INFORMASI AKUN")
    print(f"{'='*60}")
    print(f"Akun:        #{summary.account_login} ({summary.account_user_name})")
    print(f"Tipe:        {mode}")
    print(f"Broker:      {summary.account_company_name}")
    print(f"Mata Uang:   {summary.account_currency}")
    print(f"Leverage:    1:{summary.account_leverage}")
    print(f"")
    print(f"Saldo:       ${summary.account_balance:,.2f}")
    print(f"Kredit:      ${summary.account_credit:,.2f}")
    print(f"Equity:      ${summary.account_equity:,.2f}")
    print(f"Mengambang:  ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# Penggunaan:
await print_account_info(account)
```

### 3) Memeriksa kesehatan akun

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    Pemeriksaan kesehatan akun komprehensif.

    Mengembalikan:
        Dictionary dengan metrik kesehatan dan status
    """
    summary = await account.account_summary()

    # Hitung metrik
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # Tentukan status kesehatan
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # Penilaian kesehatan
    if equity > balance and pnl_percent > 5:
        status = "EXCELLENT"
    elif equity > balance:
        status = "HEALTHY"
    elif abs(pnl_percent) < 5:
        status = "NEUTRAL"
    elif pnl_percent < -10:
        status = "CRITICAL"
    else:
        status = "WARNING"

    health = {
        "status": status,
        "account_type": account_type,
        "balance": balance,
        "equity": equity,
        "floating_pnl": floating_pnl,
        "pnl_percent": pnl_percent,
        "leverage": summary.account_leverage,
        "currency": summary.account_currency
    }

    print(f"Kesehatan Akun: {status}")
    print(f"  Saldo: ${balance:,.2f}")
    print(f"  Equity: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# Penggunaan:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] Akun perlu perhatian!")
```

### 4) Mendapatkan waktu server

```python
async def get_server_time(account: MT5Account):
    """Dapatkan waktu server dan info zona waktu"""
    summary = await account.account_summary()

    # Waktu server saat ini dalam UTC (tidak ambigu, sadar zona waktu)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # Offset zona waktu server dari UTC
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # Waktu jam dinding lokal server = UTC server + offset
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"Waktu server (UTC): {server_utc}")
    print(f"Offset UTC: {tz_offset_hours:+.1f} jam")
    print(f"Waktu lokal server: {server_local}")

    return server_utc

# Penggunaan:
server_time = await get_server_time(account)
```

### 5) Memvalidasi akun sebelum trading

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    Validasi akun siap untuk trading.

    Mengembalikan:
        True jika akun lolos semua pemeriksaan
    """
    summary = await account.account_summary()

    # Pemeriksaan 1: Saldo minimum
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] Saldo terlalu rendah: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # Pemeriksaan 2: Equity > Saldo (tidak ada kerugian besar)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] Kerugian besar: ${pnl:.2f}")
        return False

    # Pemeriksaan 3: Leverage wajar
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] Leverage tidak biasa: 1:{summary.account_leverage}")

    # Pemeriksaan 4: Mata uang yang didukung
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] Mata uang tidak didukung: {summary.account_currency}")

    print(f"[OK] Validasi akun lolos:")
    print(f"   Saldo: ${summary.account_balance:.2f}")
    print(f"   Equity: ${summary.account_equity:.2f}")
    print(f"   Leverage: 1:{summary.account_leverage}")

    return True

# Penggunaan:
if await validate_for_trading(account):
    # Mulai trading
    pass
else:
    print("Tidak dapat trading pada akun ini")
```

### 6) Mencatat mulai sesi

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """Catat mulai sesi dengan detail akun lengkap"""
    summary = await account.account_summary()

    # Siapkan logging
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # Dapatkan nama mode
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Catat info sesi
    logging.info("=" * 60)
    logging.info("SESI TRADING DIMULAI")
    logging.info(f"Akun: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Broker: {summary.account_company_name}")
    logging.info(f"Mode: {mode}")
    logging.info(f"Saldo: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"Leverage: 1:{summary.account_leverage}")

    # Waktu server
    server_time = summary.server_time.ToDatetime()
    logging.info(f"Waktu Server: {server_time}")
    logging.info("=" * 60)

# Penggunaan:
await log_session_start(account)
```

### 7) Memantau Equity akun

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    Pantau perubahan Equity akun.

    Argumen:
        account: instance MT5Account
        interval: Interval pembaruan dalam detik
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # Hitung perubahan
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Mengambang: ${floating:+,.2f} | "
                      f"Perubahan: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Mengambang: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"Error: {e}")

        await asyncio.sleep(interval)

# Penggunaan:
# await monitor_equity(account, interval=10.0)  # Perbarui setiap 10 detik
```

### 8) Membandingkan beberapa akun

```python
from dataclasses import dataclass

@dataclass
class AccountSummary:
    login: int
    name: str
    balance: float
    equity: float
    leverage: int
    currency: str
    mode: str

async def compare_accounts(accounts: list[MT5Account]) -> list[AccountSummary]:
    """
    Dapatkan ringkasan untuk beberapa akun.

    Argumen:
        accounts: Daftar instance MT5Account

    Mengembalikan:
        Daftar objek AccountSummary
    """
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    summaries = []

    for account in accounts:
        summary = await account.account_summary()

        summaries.append(AccountSummary(
            login=summary.account_login,
            name=summary.account_user_name,
            balance=summary.account_balance,
            equity=summary.account_equity,
            leverage=summary.account_leverage,
            currency=summary.account_currency,
            mode=mode_names.get(summary.account_trade_mode, "UNKNOWN")
        ))

    # Cetak perbandingan
    print("\nPerbandingan Akun:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# Penggunaan:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## Pola Umum

### Pemeriksaan inisialisasi akun

```python
async def initialize_account(account: MT5Account):
    """Inisialisasi dan validasi koneksi akun"""
    # Hubungkan
    await account.connect_by_server_name("MetaQuotes-Demo")

    # Dapatkan ringkasan untuk memverifikasi koneksi
    summary = await account.account_summary()

    print(f"[OK] Terhubung ke akun #{summary.account_login}")
    print(f"   Saldo: ${summary.account_balance:.2f} {summary.account_currency}")

    # Kembalikan ringkasan untuk penggunaan selanjutnya
    return summary
```

### Penilaian risiko

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """Nilai level risiko trading"""
    summary = await account.account_summary()

    # Hitung faktor risiko
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Skor risiko
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Periksa kerugian saat ini
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Penilaian Risiko: {risk}")
    print(f"  Leverage: 1:{leverage}")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

---

## 📚 Lihat juga

* [account_info_double](./account_info_double.md) - Dapatkan properti akun double tertentu (margin, dll.)
* [account_info_integer](./account_info_integer.md) - Dapatkan properti akun integer tertentu
* [account_info_string](./account_info_string.md) - Dapatkan properti akun string tertentu

# Mendapatkan Ringkasan Akaun Lengkap

> **Permintaan:** snapshot akaun lengkap dengan **semua sifat penting** dalam satu panggilan (baki, Equity, leveraj, mata wang, waktu pelayan, dll.).

**Maklumat API:**

* **API peringkat rendah:** `MT5Account.account_summary(...)` (ditakrifkan dalam `package/MetaRpcMT5/mt5_account.py`)
* **Perkhidmatan gRPC:** `mt5_term_api.AccountHelper`
* **Takrifan proto:** `AccountSummary` (ditakrifkan dalam `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **Low-level client (generated):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 Intipati sahaja

* **Apa itu.** Dapatkan snapshot akaun lengkap dengan semua sifat penting dalam satu panggilan.
* **Mengapa anda perlukannya.** Cara paling cekap untuk mendapatkan pelbagai sifat akaun (baki, Equity, leveraj, dll.).
* **Bila digunakan.** Guna ini untuk maklumat akaun umum. Guna kaedah `account_info_*` hanya untuk sifat tertentu tunggal.

---

## 🎯 Tujuan

Guna ia untuk mendapatkan maklumat akaun menyeluruh:

* Kaedah **DISYORKAN** untuk mendapatkan gambaran keseluruhan akaun
* Dapatkan baki, Equity, kredit dalam satu panggilan
* Semak login akaun, nama, pelayan, syarikat
* Dapatkan leveraj dan mod dagangan (demo/real)
* Dapatkan mata wang akaun
* Dapatkan waktu pelayan dengan ofset UTC
* Cekap - satu pusingan ulang-alik berbanding pelbagai panggilan

---

## 📚 Tutorial

Untuk penjelasan baris demi baris yang terperinci dengan contoh, lihat:
**-> [account_summary - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## Tandatangan Kaedah

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Mesej permintaan:**

```protobuf
message AccountSummaryRequest {
  // Empty - no parameters needed
}
```

**Mesej balasan:**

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

| Parameter     | Jenis                   | Penerangan                                              |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (pilihan)    | Deadline untuk panggilan gRPC (datetime UTC)           |
| `cancellation_event` | `asyncio.Event` (pilihan) | Event untuk membatalkan operasi                   |

**Tiada property_id diperlukan** - kaedah ini mengembalikan semua sifat yang tersedia.

**Pilihan deadline:**

```python
from datetime import datetime, timedelta, timezone

# 1. Dengan deadline (disyorkan)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. Dengan cancellation event
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. Tiada deadline (guna timeout lalai jika dikonfigurasikan)
summary = await account.account_summary()
```

---

## ⬆️ Output - `AccountSummaryData`

| Field                                  | Jenis                       | Jenis Python | Penerangan                                           |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`       | Nombor akaun                                         |
| `account_balance`                      | `double`                    | `float`     | Baki akaun dalam mata wang deposit                   |
| `account_equity`                       | `double`                    | `float`     | Equity akaun (baki + keuntungan/kerugian terapung)   |
| `account_user_name`                    | `string`                    | `str`       | Nama pemilik akaun                                   |
| `account_leverage`                     | `int64`                     | `int`       | Leveraj akaun (cth., 100 untuk 1:100)               |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | Mod dagangan: 0=DEMO, 1=CONTEST, 2=REAL             |
| `account_company_name`                 | `string`                    | `str`       | Nama broker/syarikat                                 |
| `account_currency`                     | `string`                    | `str`       | Mata wang akaun (USD, EUR, dll.)                     |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | Waktu pelayan semasa                                 |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | Ofset zon waktu pelayan dari UTC (dalam minit)       |
| `account_credit`                       | `double`                    | `float`     | Kredit akaun dalam mata wang deposit                 |
| `account_margin`                       | `double`                    | `float`     | Margin digunakan sekarang (mata wang deposit)        |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | Ofset zon waktu pelayan dari UTC (dalam saat)        |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | Waktu pelayan semasa dalam UTC                        |
| `account_margin_free`                  | `double`                    | `float`     | Margin bebas tersedia (mata wang deposit)            |
| `account_margin_level`                 | `double`                    | `float`     | Tahap margin dalam peratus                           |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`       | Mod pengiraan margin                                 |
| `account_trade_allowed`                | `bool`                      | `bool`      | Sama ada dagangan dibenarkan pada akaun              |
| `account_trade_expert`                 | `bool`                      | `bool`      | Sama ada dagangan Expert Advisor dibenarkan          |
| `terminal_connected`                   | `bool`                      | `bool`      | Sama ada terminal disambungkan ke pelayan            |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | Sama ada dagangan dibenarkan dalam terminal          |

**Nilai pulangan:** Kaedah ini mengembalikan objek `AccountSummaryData` dengan semua field boleh diakses sebagai atribut.

---

## 🧱 Enum berkaitan (dari proto)

> **Nota:** Jadual menunjukkan nama pemalar ringkas untuk kebolehbacaan.
> Dalam kod Python, gunakan laluan enum penuh dari modul account_helper.

### `MrpcEnumAccountTradeMode`

Ditakrifkan dalam `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | Akaun demo |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | Akaun pertandingan |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | Akaun real |

**Penggunaan dalam Python:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Akses pemalar
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# Semak mod akaun
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("Akaun sebenar - berhati-hati!")
```

---

## 🧩 Nota & Petua

* **Kaedah DISYORKAN:** Ini cara paling cekap untuk mendapatkan maklumat akaun - gunakan ia berbanding pelbagai panggilan `account_info_*`.
* **Penyambungan semula automatik:** Semua kaedah `MT5Account` mempunyai perlindungan terbina dalam terhadap error gRPC sementara dengan penyambungan semula automatik melalui `execute_with_reconnect`.
* **Timeout lalai:** Jika `deadline` ialah `None`, kaedah akan menunggu tanpa had (atau sehingga timeout pelayan).
* **Sambungan diperlukan:** Anda mesti memanggil `connect_by_host_port()` atau `connect_by_server_name()` sebelum menggunakan kaedah ini.
* **Maklumat margin disertakan:** Kaedah ini sudah mengembalikan `account_margin`, `account_margin_free` dan `account_margin_level` (serta `account_margin_mode`) — tiada panggilan `account_info_double()` berasingan diperlukan untuk itu.
* **Waktu pelayan:** Field `server_time` ialah protobuf Timestamp - tukar dengan `.ToDatetime()` atau `.seconds`.

---

## 🔗 Contoh Penggunaan

### 1) Dapatkan ringkasan akaun lengkap

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    # Cipta instance akaun
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Sambung dahulu
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Tetapkan deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Dapatkan ringkasan
        summary = await account.account_summary(deadline=deadline)

        # Akses field
        print(f"Ringkasan Akaun:")
        print(f"  Login: {summary.account_login}")
        print(f"  Nama: {summary.account_user_name}")
        print(f"  Baki: ${summary.account_balance:.2f}")
        print(f"  Equity: ${summary.account_equity:.2f}")
        print(f"  Kredit: ${summary.account_credit:.2f}")
        print(f"  Mata wang: {summary.account_currency}")
        print(f"  Leveraj: 1:{summary.account_leverage}")
        print(f"  Broker: {summary.account_company_name}")

        # Mod dagangan
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  Mod: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Cetak maklumat akaun berformat

```python
async def print_account_info(account: MT5Account):
    """Cetak maklumat akaun yang diformat dengan kemas"""
    summary = await account.account_summary()

    # Tentukan jenis akaun
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Kira P/L terapung
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"MAKLUMAT AKAUN")
    print(f"{'='*60}")
    print(f"Akaun:     #{summary.account_login} ({summary.account_user_name})")
    print(f"Jenis:        {mode}")
    print(f"Broker:      {summary.account_company_name}")
    print(f"Mata wang:    {summary.account_currency}")
    print(f"Leveraj:    1:{summary.account_leverage}")
    print(f"")
    print(f"Baki:     ${summary.account_balance:,.2f}")
    print(f"Kredit:      ${summary.account_credit:,.2f}")
    print(f"Equity:      ${summary.account_equity:,.2f}")
    print(f"Terapung:    ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# Penggunaan:
await print_account_info(account)
```

### 3) Semak kesihatan akaun

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    Pemeriksaan kesihatan akaun menyeluruh.

    Returns:
        Kamus dengan metrik kesihatan dan status
    """
    summary = await account.account_summary()

    # Kira metrik
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # Tentukan status kesihatan
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # Penilaian kesihatan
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

    print(f"Kesihatan Akaun: {status}")
    print(f"  Baki: ${balance:,.2f}")
    print(f"  Equity: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# Penggunaan:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] Akaun perlukan perhatian!")
```

### 4) Dapatkan waktu pelayan

```python
async def get_server_time(account: MT5Account):
    """Dapatkan waktu pelayan dan maklumat zon waktu"""
    summary = await account.account_summary()

    # Waktu semasa pelayan dalam UTC (tidak kabur, sedar zon waktu)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # Ofset zon waktu pelayan dari UTC
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # Waktu jam dinding tempatan pelayan = UTC pelayan + ofset
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"Masa pelayan (UTC): {server_utc}")
    print(f"Ofset UTC: {tz_offset_hours:+.1f} jam")
    print(f"Masa tempatan pelayan: {server_local}")

    return server_utc

# Penggunaan:
server_time = await get_server_time(account)
```

### 5) Sahkan akaun sebelum berdagang

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    Sahkan akaun sedia untuk berdagang.

    Returns:
        True jika akaun lulus semua pemeriksaan
    """
    summary = await account.account_summary()

    # Pemeriksaan 1: Baki minimum
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] Baki terlalu rendah: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # Pemeriksaan 2: Equity > Baki (tiada kerugian besar)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] Kerugian besar: ${pnl:.2f}")
        return False

    # Pemeriksaan 3: Leveraj munasabah
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] Leveraj luar biasa: 1:{summary.account_leverage}")

    # Pemeriksaan 4: Mata wang disokong
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] Mata wang tidak disokong: {summary.account_currency}")

    print(f"[OK] Pengesahan akaun lulus:")
    print(f"   Baki: ${summary.account_balance:.2f}")
    print(f"   Equity: ${summary.account_equity:.2f}")
    print(f"   Leveraj: 1:{summary.account_leverage}")

    return True

# Penggunaan:
if await validate_for_trading(account):
    # Mula berdagang
    pass
else:
    print("Tidak boleh berdagang pada akaun ini")
```

### 6) Log permulaan sesi

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """Log permulaan sesi dengan butiran akaun penuh"""
    summary = await account.account_summary()

    # Sediakan logging
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # Dapatkan nama mod
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Log maklumat sesi
    logging.info("=" * 60)
    logging.info("SESI DAGANGAN DIMULAKAN")
    logging.info(f"Akaun: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Broker: {summary.account_company_name}")
    logging.info(f"Mod: {mode}")
    logging.info(f"Baki: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"Leveraj: 1:{summary.account_leverage}")

    # Waktu pelayan
    server_time = summary.server_time.ToDatetime()
    logging.info(f"Masa Pelayan: {server_time}")
    logging.info("=" * 60)

# Penggunaan:
await log_session_start(account)
```

### 7) Pantau Equity akaun

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    Pantau perubahan Equity akaun.

    Args:
        account: instance MT5Account
        interval: Selang kemas kini dalam saat
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # Kira perubahan
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Terapung: ${floating:+,.2f} | "
                      f"Perubahan: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Terapung: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"Ralat: {e}")

        await asyncio.sleep(interval)

# Penggunaan:
# await monitor_equity(account, interval=10.0)  # Kemas kini setiap 10 saat
```

### 8) Bandingkan pelbagai akaun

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
    Dapatkan ringkasan untuk pelbagai akaun.

    Args:
        accounts: Senarai instance MT5Account

    Returns:
        Senarai objek AccountSummary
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
    print("\nPerbandingan Akaun:")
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

## Corak Lazim

### Pemeriksaan permulaan akaun

```python
async def initialize_account(account: MT5Account):
    """Mulakan dan sahkan sambungan akaun"""
    # Sambung
    await account.connect_by_server_name("MetaQuotes-Demo")

    # Dapatkan ringkasan untuk mengesahkan sambungan
    summary = await account.account_summary()

    print(f"[OK] Disambung ke akaun #{summary.account_login}")
    print(f"   Baki: ${summary.account_balance:.2f} {summary.account_currency}")

    # Kembalikan ringkasan untuk kegunaan lanjut
    return summary
```

### Penilaian risiko

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """Nilai tahap risiko dagangan"""
    summary = await account.account_summary()

    # Kira faktor risiko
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

    # Semak kerugian semasa
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Penilaian Risiko: {risk}")
    print(f"  Leveraj: 1:{leverage}")
    print(f"  Baki: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

---

## 📚 Lihat juga

* [account_info_double](./account_info_double.md) - Dapatkan sifat akaun double tertentu (margin, dll.)
* [account_info_integer](./account_info_integer.md) - Dapatkan sifat akaun integer tertentu
* [account_info_string](./account_info_string.md) - Dapatkan sifat akaun string tertentu

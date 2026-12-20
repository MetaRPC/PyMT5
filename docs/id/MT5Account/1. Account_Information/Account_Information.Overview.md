# MT5Account - Account Information - Ikhtisar

> Balance, equity, margin, leverage, mata uang akun, dan properti akun lainnya. Gunakan halaman ini untuk memilih API yang tepat dalam mengakses status akun.

## 📁 Apa yang ada di sini

* **[account_summary](./account_summary.md)** - **semua info akun** sekaligus (balance, equity, leverage, credit, waktu server, dll.). **DISARANKAN**
* **[account_info_double](./account_info_double.md)** - **nilai double tunggal** dari akun (balance, equity, margin, profit, credit, margin level, dll.).
* **[account_info_integer](./account_info_integer.md)** - **nilai integer tunggal** dari akun (login, leverage, trade mode, limit orders, trade allowed, dll.).
* **[account_info_string](./account_info_string.md)** - **nilai string tunggal** dari akun (name, server, currency, company).

---

## 📚 Tutorial langkah demi langkah

Ingin penjelasan mendetail dengan uraian kode baris demi baris? Lihat panduan berikut:

* **[account_summary - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 Bahasa sederhana

* **account_summary** - **tempat serba ada** untuk snapshot akun lengkap (balance, equity, leverage, currency, dll.).
* **account_info_double** - ambil **satu properti numerik** saat Anda hanya membutuhkan balance atau margin.
* **account_info_integer** - ambil **satu properti integer** seperti nomor login atau leverage.
* **account_info_string** - ambil **satu properti teks** seperti nama akun atau mata uang.

> Aturan praktis: butuh **snapshot penuh** - `account_summary()`; butuh **satu nilai tertentu** - `account_info_*` (double/integer/string).

---

## Pilih cepat

| Jika Anda membutuhkan                                | Gunakan                   | Mengembalikan              | Input utama                         |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Snapshot akun lengkap (semua nilai)                  | `account_summary`         | AccountSummaryData         | *(tidak ada)*                       |
| Satu nilai numerik (balance, equity, margin, dll.)   | `account_info_double`     | `float` tunggal            | Enum properti (BALANCE, EQUITY, dll.) |
| Satu nilai integer (login, leverage, dll.)           | `account_info_integer`    | `int` tunggal              | Enum properti (LOGIN, LEVERAGE, dll.) |
| Satu nilai teks (name, currency, server, dll.)       | `account_info_string`     | `str` tunggal              | Enum properti (NAME, CURRENCY, dll.) |

---

## ℹ️ Rujukan silang & jebakan

* **Level Margin** - gunakan `account_info_double(ACCOUNT_MARGIN_LEVEL)` untuk mendapatkannya sebagai persentase.
* **Margin Bebas** - gunakan `account_info_double(ACCOUNT_MARGIN_FREE)` untuk margin yang tersedia.
* **account_summary** mencakup info dasar (balance, equity, leverage); untuk margin gunakan `account_info_double`.
* Metode **account_info_*** lebih ringan jika Anda hanya membutuhkan satu properti.
* **Mata uang** memengaruhi cara keuntungan dihitung - selalu periksa mata uang akun.
* **Leverage** menentukan kebutuhan margin - leverage lebih tinggi = margin yang dibutuhkan lebih sedikit.
* **Deadline/timeout** - Ingat untuk menetapkan deadline yang sesuai untuk panggilan async.

---

## 🟢 Cuplikan minimal

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# Ambil snapshot akun lengkap
summary = await account.account_summary()

print(f"Saldo: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"Leverage: 1:{summary.account_leverage}")
```

```python
# Ambil satu properti - saldo akun
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"Saldo: ${balance:.2f}")
```

```python
# Ambil leverage akun
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"Leverage: 1:{leverage}")
```

```python
# Ambil mata uang akun
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"Mata Uang: {currency}")
```

```python
# Periksa kesehatan akun
summary = await account.account_summary()

# Ambil level margin (account_summary tidak menyertakan margin, perlu panggilan terpisah)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] Level margin kritis!")
elif margin_level < 200:
    print("[WARNING] Level margin rendah")
else:
    print("[OK] Level margin sehat")
```

```python
# Validasi akun sebelum trading
summary = await account.account_summary()

# Periksa apakah trading diizinkan
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("Trading dinonaktifkan pada akun ini")

# Periksa saldo minimum
if summary.account_balance < 100:
    raise ValueError(f"Saldo terlalu rendah: ${summary.account_balance:.2f}")

print(f"[OK] Akun siap untuk trading")
print(f"   Saldo: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   Leverage: 1:{summary.account_leverage}")
```

```python
# Pantau equity akun secara real-time
async def monitor_equity(interval: float = 5.0):
    """Memantau equity setiap N detik"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Equity: ${summary.account_equity:,.2f} | "
              f"Floating P/L: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# Ambil semua detail akun untuk logging
async def log_account_details():
    """Mencatat informasi akun yang komprehensif"""
    summary = await account.account_summary()

    # Ambil info margin tambahan
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"DETAIL AKUN")
    print(f"{'='*60}")
    print(f"Login:          #{summary.account_login}")
    print(f"Nama:           {summary.account_user_name}")
    print(f"Broker:         {summary.account_company_name}")
    print(f"Mode:           {mode}")
    print(f"Mata Uang:      {summary.account_currency}")
    print(f"Leverage:       1:{summary.account_leverage}")
    print(f"")
    print(f"Saldo:          ${summary.account_balance:,.2f}")
    print(f"Equity:         ${summary.account_equity:,.2f}")
    print(f"Kredit:         ${summary.account_credit:,.2f}")
    print(f"Margin Bebas:   ${free_margin:,.2f}")
    print(f"Level Margin:   {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 Lihat juga

* **Symbol Information:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - mendapatkan data simbol/market
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - mengelola posisi dan order
* **Trading:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - memasang dan mengelola trade

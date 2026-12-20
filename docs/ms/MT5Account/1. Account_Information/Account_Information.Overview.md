# MT5Account - Account Information - Gambaran Keseluruhan

> Baki, Equity, margin, leveraj, mata wang akaun, dan sifat akaun lain. Gunakan halaman ini untuk memilih API yang betul bagi mengakses keadaan akaun.

## 📁 Apa yang berada di sini

* **[account_summary](./account_summary.md)** - **semua maklumat akaun** sekali gus (baki, Equity, leveraj, kredit, masa pelayan, dll.). **DISYORKAN**
* **[account_info_double](./account_info_double.md)** - **nilai double tunggal** daripada akaun (baki, Equity, margin, keuntungan, kredit, tahap margin, dll.).
* **[account_info_integer](./account_info_integer.md)** - **nilai integer tunggal** daripada akaun (login, leveraj, mod dagangan, had order, dagangan dibenarkan, dll.).
* **[account_info_string](./account_info_string.md)** - **nilai string tunggal** daripada akaun (nama, pelayan, mata wang, syarikat).

---

## 📚 Tutorial langkah demi langkah

Mahukan penjelasan terperinci dengan pecahan kod baris demi baris? Semak panduan ini:

* **[account_summary - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 Bahasa mudah

* **account_summary** - **kedai sehenti** untuk snapshot akaun lengkap (baki, Equity, leveraj, mata wang, dll.).
* **account_info_double** - ambil **satu sifat berangka** apabila anda hanya perlukan baki atau margin.
* **account_info_integer** - ambil **satu sifat integer** seperti nombor login atau leveraj.
* **account_info_string** - ambil **satu sifat teks** seperti nama akaun atau mata wang.

> Peraturan umum: perlukan **snapshot penuh** - `account_summary()`; perlukan **satu nilai tertentu** - `account_info_*` (double/integer/string).

---

## Pilihan pantas

| Jika anda perlukan                                   | Guna                      | Mengembalikan              | Input utama                         |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Snapshot akaun lengkap (semua nilai)                 | `account_summary`         | AccountSummaryData         | *(tiada)*                           |
| Satu nilai berangka (baki, Equity, margin, dll.)     | `account_info_double`     | `float` tunggal            | Enum sifat (BALANCE, EQUITY, dll.)  |
| Satu nilai integer (login, leveraj, dll.)            | `account_info_integer`    | `int` tunggal              | Enum sifat (LOGIN, LEVERAGE, dll.)  |
| Satu nilai teks (nama, mata wang, pelayan, dll.)     | `account_info_string`     | `str` tunggal              | Enum sifat (NAME, CURRENCY, dll.)   |

---

## ℹ️ Rujukan silang & perangkap

* **Margin Level** - guna `account_info_double(ACCOUNT_MARGIN_LEVEL)` untuk dapatkan sebagai peratusan.
* **Free Margin** - guna `account_info_double(ACCOUNT_MARGIN_FREE)` untuk margin bebas yang tersedia.
* **account_summary** merangkumi maklumat asas (baki, Equity, leveraj); untuk margin guna `account_info_double`.
* Kaedah **account_info_*** lebih ringan jika anda hanya perlukan satu sifat.
* **Mata wang** mempengaruhi cara keuntungan dikira - sentiasa semak mata wang akaun.
* **Leveraj** menentukan keperluan margin - leveraj lebih tinggi = kurang margin diperlukan.
* **Deadline/timeout** - Ingat untuk menetapkan deadline yang sesuai bagi panggilan async.

---

## 🟢 Potongan kod minimum

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# Dapatkan snapshot akaun lengkap
summary = await account.account_summary()

print(f"Baki: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"Leveraj: 1:{summary.account_leverage}")
```

```python
# Dapatkan sifat tunggal - baki akaun
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"Baki: ${balance:.2f}")
```

```python
# Dapatkan leveraj akaun
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"Leveraj: 1:{leverage}")
```

```python
# Dapatkan mata wang akaun
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"Mata wang: {currency}")
```

```python
# Semak kesihatan akaun
summary = await account.account_summary()

# Dapatkan tahap margin (account_summary tidak merangkumi margin, perlu panggilan berasingan)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] Tahap margin kritikal!")
elif margin_level < 200:
    print("[WARNING] Tahap margin rendah")
else:
    print("[OK] Tahap margin sihat")
```

```python
# Sahkan akaun sebelum berdagang
summary = await account.account_summary()

# Semak sama ada dagangan dibenarkan
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("Dagangan dilumpuhkan pada akaun ini")

# Semak baki minimum
if summary.account_balance < 100:
    raise ValueError(f"Baki terlalu rendah: ${summary.account_balance:.2f}")

print(f"[OK] Akaun sedia untuk berdagang")
print(f"   Baki: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   Leveraj: 1:{summary.account_leverage}")
```

```python
# Pantau Equity akaun dalam masa nyata
async def monitor_equity(interval: float = 5.0):
    """Pantau Equity setiap N saat"""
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
# Dapatkan semua butiran akaun untuk pengelogan
async def log_account_details():
    """Log maklumat akaun yang menyeluruh"""
    summary = await account.account_summary()

    # Dapatkan maklumat margin tambahan
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"BUTIRAN AKAUN")
    print(f"{'='*60}")
    print(f"Login:          #{summary.account_login}")
    print(f"Nama:           {summary.account_user_name}")
    print(f"Broker:         {summary.account_company_name}")
    print(f"Mod:            {mode}")
    print(f"Mata wang:      {summary.account_currency}")
    print(f"Leveraj:        1:{summary.account_leverage}")
    print(f"")
    print(f"Baki:           ${summary.account_balance:,.2f}")
    print(f"Equity:         ${summary.account_equity:,.2f}")
    print(f"Kredit:         ${summary.account_credit:,.2f}")
    print(f"Margin Bebas:   ${free_margin:,.2f}")
    print(f"Tahap Margin:   {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 Lihat juga

* **Symbol Information:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - dapatkan data simbol/pasaran
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - urus posisi dan order
* **Trading:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - letak dan urus dagangan

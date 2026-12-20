# Mendapatkan Info Akun (`get_account_info`)

> **Metode Sugar:** Mengembalikan informasi akun lengkap sebagai dataclass terstruktur.

**Informasi API:**

* **Metode:** `sugar.get_account_info()`
* **Mengembalikan:** dataclass `AccountInfo` dengan 10 field
* **Lapisan:** HIGH (MT5Sugar)

---

## Tanda Tangan Metode

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ Input / Output

| Input | Tipe | Deskripsi |
|-------|------|-------------|
| *Tidak ada* | - | Tidak ada parameter yang diperlukan |

| Output | Tipe | Deskripsi |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | Informasi akun lengkap |

**Field AccountInfo:**

- `login` (int) - Nomor akun
- `balance` (float) - Saldo akun
- `equity` (float) - Equity saat ini
- `profit` (float) - P/L mengambang
- `margin` (float) - Margin yang digunakan
- `free_margin` (float) - Margin bebas
- `margin_level` (float) - Persentase level margin
- `leverage` (int) - Leverage akun
- `currency` (str) - Mata uang akun
- `company` (str) - Nama broker

---

## 🏛️ Esensial

* **Apa ini:** Metode tunggal untuk mendapatkan SEMUA data akun sekaligus.
* **Mengapa Anda membutuhkannya:** Lebih efisien daripada memanggil 10+ metode terpisah.
* **Keuntungan:** Satu panggilan API alih-alih beberapa permintaan.

---

## ⚡ Di Balik Layar

```
MT5Sugar.get_account_info()
    ↓ memanggil
MT5Service.get_account_summary()
    ↓ memanggil beberapa
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (5 panggilan secara internal)
AccountHelperService + AccountInformationService
    ↓ Terminal MT5
```

**Apa yang terjadi:**

1. **Lapisan Sugar:** Memanggil service, membungkus hasil dalam dataclass AccountInfo
2. **Lapisan Service:** Melakukan 5 panggilan gRPC internal, mengembalikan AccountSummary
3. **Lapisan Account:** Menggabungkan account_summary() + 4 panggilan account_info_double()
4. **Hasil:** Snapshot akun lengkap dalam satu dataclass

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Kapan Digunakan

**Dasbor akun** - Menampilkan semua metrik akun

**Pemeriksaan risiko** - Memverifikasi beberapa parameter sekaligus

**Logging** - Mencatat status akun lengkap

**Pengambilan keputusan** - Mengakses semua data untuk logika trading

**Efisiensi** - Menggantikan beberapa panggilan individual

---

## 🔗 Contoh Penggunaan

### 1) Mendapatkan semua data akun sekaligus

```python
info = await sugar.get_account_info()

print(f"Akun:      {info.login}")
print(f"Saldo:      ${info.balance:.2f}")
print(f"Equity:       ${info.equity:.2f}")
print(f"Keuntungan:       ${info.profit:+.2f}")
print(f"Margin Bebas:  ${info.free_margin:.2f}")
print(f"Level Margin: {info.margin_level:.2f}%")
print(f"Leverage:     1:{info.leverage}")
print(f"Mata Uang:     {info.currency}")
```

---

### 2) Pendekatan efisien vs tidak efisien

```python
# TIDAK EFISIEN - 6 panggilan terpisah
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# EFISIEN - 1 panggilan mendapatkan semuanya
info = await sugar.get_account_info()
# Akses: info.balance, info.equity, info.margin, dll.
```

---

### 3) Pemeriksaan kesehatan akun lengkap

```python
info = await sugar.get_account_info()

print("=" * 50)
print("LAPORAN KESEHATAN AKUN")
print("=" * 50)
print(f"Broker:        {info.company}")
print(f"Akun:       {info.login}")
print(f"Mata Uang:      {info.currency}")
print(f"Leverage:      1:{info.leverage}")
print("-" * 50)
print(f"Saldo:       ${info.balance:>12,.2f}")
print(f"Equity:        ${info.equity:>12,.2f}")
print(f"Keuntungan/Kerugian:   ${info.profit:>12,.2f}")
print("-" * 50)
print(f"Margin Terpakai:   ${info.margin:>12,.2f}")
print(f"Margin Bebas:   ${info.free_margin:>12,.2f}")
print(f"Level Margin:  {info.margin_level:>11.2f}%")
print("=" * 50)

# Penilaian kesehatan
if info.margin_level < 100:
    status = "CRITICAL"
elif info.margin_level < 200:
    status = "WARNING"
elif info.free_margin < 100:
    status = "MARGIN RENDAH"
else:
    status = "HEALTHY"

print(f"Status: {status}")
```

---

## Metode Terkait

**Getter individual (kurang efisien):**

* `get_balance()` - Hanya saldo
* `get_equity()` - Hanya equity
* `get_margin()` - Hanya margin
* `get_free_margin()` - Hanya margin bebas
* `get_margin_level()` - Hanya level margin
* `get_floating_profit()` - Hanya P/L mengambang

**Praktik terbaik:**

```python
# Jika Anda membutuhkan 1-2 nilai:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# Jika Anda membutuhkan 3+ nilai:
info = await sugar.get_account_info()
# Gunakan info.balance, info.equity, info.margin, dll.
```

---

## Jebakan Umum

### 1) Melakukan beberapa panggilan padahal satu sudah cukup

```python
# SALAH - boros
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4 perjalanan bolak-balik gRPC terpisah!

# BENAR - efisien
info = await sugar.get_account_info()
# 1 panggilan, akses semua field
```

### 2) Tidak menggunakan dataclass dengan benar

```python
# SALAH - membuat ulang apa yang sudah ada
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# Cukup gunakan info secara langsung!

# BENAR - gunakan dataclass apa adanya
info = await sugar.get_account_info()
print(f"Saldo: ${info.balance:.2f}")
print(f"Equity: ${info.equity:.2f}")
```

---

## Tips Pro

1. **Gunakan untuk dasbor** - Sempurna untuk menampilkan status akun lengkap

2. **Cache untuk efisiensi** - Jika membutuhkan banyak field, panggil sekali dan gunakan ulang

3. **Manfaat dataclass** - Type hint, pelengkapan otomatis di IDE

4. **Periksa kesehatan margin** - Gunakan `margin_level` dan `free_margin` untuk pemantauan risiko

5. **Keunggulan panggilan tunggal** - Lebih efisien daripada beberapa panggilan metode individual

---

## 📚 Lihat Juga

- [get_balance](get_balance.md) - Mendapatkan saldo akun saat ini
- [get_equity](get_equity.md) - Mendapatkan equity (saldo + P/L mengambang)
- [get_margin](get_margin.md) - Mendapatkan margin yang digunakan

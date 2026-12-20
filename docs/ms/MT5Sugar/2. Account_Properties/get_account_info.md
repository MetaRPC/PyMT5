# Dapatkan Maklumat Akaun (`get_account_info`)

> **Kaedah Sugar:** Mengembalikan maklumat akaun lengkap sebagai dataclass berstruktur.

**Maklumat API:**

* **Kaedah:** `sugar.get_account_info()`
* **Pulangan:** dataclass `AccountInfo` dengan 10 medan
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ Input / Output

| Input | Jenis | Penerangan |
|-------|------|-------------|
| *Tiada* | - | Tiada parameter diperlukan |

| Output | Jenis | Penerangan |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | Maklumat akaun lengkap |

**Medan AccountInfo:**

- `login` (int) - Nombor akaun
- `balance` (float) - Baki akaun
- `equity` (float) - Equity semasa
- `profit` (float) - P/L terapung
- `margin` (float) - Margin digunakan
- `free_margin` (float) - Margin bebas
- `margin_level` (float) - Tahap margin %
- `leverage` (int) - Leveraj akaun
- `currency` (str) - Mata wang akaun
- `company` (str) - Nama broker

---

## 🏛️ Perkara Asas

* **Apa ia:** Kaedah tunggal untuk mendapatkan SEMUA data akaun sekali gus.
* **Mengapa anda perlukannya:** Lebih cekap daripada memanggil 10+ kaedah berasingan.
* **Kelebihan:** Satu panggilan API berbanding berbilang permintaan.

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.get_account_info()
    ↓ memanggil
MT5Service.get_account_summary()
    ↓ memanggil berbilang
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (5 panggilan secara dalaman)
AccountHelperService + AccountInformationService
    ↓ Terminal MT5
```

**Apa yang berlaku:**

1. **Lapisan Sugar:** Memanggil service, membalut keputusan dalam dataclass AccountInfo
2. **Lapisan Service:** Membuat 5 panggilan gRPC dalaman, mengembalikan AccountSummary
3. **Lapisan Account:** Menggabungkan panggilan account_summary() + 4 account_info_double()
4. **Keputusan:** Petikan akaun lengkap dalam satu dataclass

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Bila Hendak Guna

**Papan pemuka akaun** - Paparkan semua metrik akaun

**Pemeriksaan risiko** - Sahkan berbilang parameter sekali gus

**Pengelogan** - Rekod keadaan akaun lengkap

**Membuat keputusan** - Akses semua data untuk logik dagangan

**Kecekapan** - Gantikan berbilang panggilan individu

---

## 🔗 Contoh penggunaan

### 1) Dapatkan semua data akaun sekali gus

```python
info = await sugar.get_account_info()

print(f"Akaun:      {info.login}")
print(f"Baki:      ${info.balance:.2f}")
print(f"Equity:       ${info.equity:.2f}")
print(f"Keuntungan:       ${info.profit:+.2f}")
print(f"Margin Bebas:  ${info.free_margin:.2f}")
print(f"Tahap Margin: {info.margin_level:.2f}%")
print(f"Leveraj:     1:{info.leverage}")
print(f"Mata wang:     {info.currency}")
```

---

### 2) Pendekatan cekap vs tidak cekap

```python
# TIDAK CEKAP - 6 panggilan berasingan
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# CEKAP - 1 panggilan mendapat segalanya
info = await sugar.get_account_info()
# Akses: info.balance, info.equity, info.margin, dll.
```

---

### 3) Pemeriksaan kesihatan akaun lengkap

```python
info = await sugar.get_account_info()

print("=" * 50)
print("LAPORAN KESIHATAN AKAUN")
print("=" * 50)
print(f"Broker:        {info.company}")
print(f"Akaun:       {info.login}")
print(f"Mata wang:      {info.currency}")
print(f"Leveraj:      1:{info.leverage}")
print("-" * 50)
print(f"Baki:       ${info.balance:>12,.2f}")
print(f"Equity:        ${info.equity:>12,.2f}")
print(f"Untung/Rugi:   ${info.profit:>12,.2f}")
print("-" * 50)
print(f"Margin Digunakan:   ${info.margin:>12,.2f}")
print(f"Margin Bebas:   ${info.free_margin:>12,.2f}")
print(f"Tahap Margin:  {info.margin_level:>11.2f}%")
print("=" * 50)

# Penilaian kesihatan
if info.margin_level < 100:
    status = "KRITIKAL"
elif info.margin_level < 200:
    status = "AMARAN"
elif info.free_margin < 100:
    status = "MARGIN RENDAH"
else:
    status = "SIHAT"

print(f"Status: {status}")
```

---

## Kaedah Berkaitan

**Pengambil individu (kurang cekap):**

* `get_balance()` - Baki sahaja
* `get_equity()` - Equity sahaja
* `get_margin()` - Margin sahaja
* `get_free_margin()` - Margin bebas sahaja
* `get_margin_level()` - Tahap margin sahaja
* `get_floating_profit()` - P/L terapung sahaja

**Amalan terbaik:**

```python
# Jika anda perlukan 1-2 nilai:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# Jika anda perlukan 3+ nilai:
info = await sugar.get_account_info()
# Guna info.balance, info.equity, info.margin, dll.
```

---

## Perangkap Lazim

### 1) Membuat berbilang panggilan apabila satu memadai

```python
# SALAH - membazir
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4 perjalanan pergi-balik gRPC berasingan!

# BETUL - cekap
info = await sugar.get_account_info()
# 1 panggilan, akses semua medan
```

### 2) Tidak menggunakan dataclass dengan betul

```python
# SALAH - mencipta semula apa yang sudah ada
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# Hanya guna info secara langsung!

# BETUL - guna dataclass sebagaimana adanya
info = await sugar.get_account_info()
print(f"Baki: ${info.balance:.2f}")
print(f"Equity: ${info.equity:.2f}")
```

---

## Petua Pro

1. **Guna untuk papan pemuka** - Sesuai untuk memaparkan keadaan akaun lengkap

2. **Cache untuk kecekapan** - Jika anda perlukan berbilang medan, panggil sekali dan guna semula

3. **Manfaat dataclass** - Petunjuk jenis, auto-lengkap dalam IDE

4. **Semak kesihatan margin** - Guna `margin_level` dan `free_margin` untuk pemantauan risiko

5. **Kelebihan panggilan tunggal** - Lebih cekap daripada berbilang panggilan kaedah individu

---

## 📚 Lihat Juga

- [get_balance](get_balance.md) - Dapatkan baki akaun semasa
- [get_equity](get_equity.md) - Dapatkan equity (baki + P/L terapung)
- [get_margin](get_margin.md) - Dapatkan margin digunakan

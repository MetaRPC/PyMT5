# Dapatkan Baki Akaun (`get_balance`)

> **Kaedah Sugar:** Mengembalikan baki akaun semasa dalam satu baris.

**Maklumat API:**

* **Kaedah:** `sugar.get_balance()`
* **Pulangan:** Baki semasa sebagai `float`
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def get_balance(self) -> float
```

---

## ℹ️ Input / Output

| Input | Jenis | Penerangan |
|-------|------|-------------|
| *Tiada* | - | Tiada parameter diperlukan |

| Output | Jenis | Penerangan |
|--------|------|-------------|
| `balance` | `float` | Baki akaun semasa |

---

## 🏛️ Perkara Asas

* **Apa ia:** Mendapatkan baki akaun anda - wang yang anda ada sebelum mengambil kira posisi terbuka.
* **Mengapa anda perlukannya:** Semak dana tersedia, kira jumlah risiko, sahkan sebelum berdagang.
* **Pemeriksaan kewarasan:** Baki <= Equity (equity termasuk P/L terapung).

---

## ⚡ Di Sebalik Tabir

Kaedah ini menunjukkan seni bina tiga peringkat dalam tindakan:

```
MT5Sugar.get_balance()
    ↓ memanggil
MT5Service.get_account_summary()
    ↓ memanggil
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ Terminal MT5
```

**Apa yang berlaku:**

1. **Lapisan Sugar:** Kaedah async ringkas tanpa parameter
2. **Lapisan Service:** Memanggil `account_summary()` dan mengekstrak medan `balance` daripada dataclass AccountSummary
3. **Lapisan Account:** Membuat panggilan gRPC ke terminal MT5, mengembalikan objek Data protobuf
4. **Keputusan:** Nilai float bersih sedia digunakan

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Bila Hendak Guna

**Sebelum berdagang** - Semak jika anda mempunyai dana mencukupi

**Pengiraan risiko** - Kira saiz posisi berdasarkan baki

**Pemantauan** - Jejak nilai akaun

**Pelaporan** - Jana laporan akaun

**Pengesahan** - Pastikan dana mencukupi untuk berdagang

---

## 🔗 Contoh penggunaan

### 1) Penggunaan asas

```python
balance = await sugar.get_balance()
print(f"Baki: ${balance:.2f}")
# Output: Baki: $10000.00
```

---

### 2) Semak sebelum berdagang

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("Baki tidak mencukupi untuk berdagang")
    return

print("Baki mencukupi - meneruskan dagangan")
```

---

### 3) Kira jumlah risiko

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"Baki:     ${balance:.2f}")
print(f"Risiko (2%):   ${risk_amount:.2f}")

# Lebih baik: guna calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Saiz lot:    {lot_size:.2f}")
```

---

## Kaedah Berkaitan

**Kaedah baki lain:**

* `get_equity()` - Baki + P/L terapung
* `get_margin()` - Margin digunakan
* `get_free_margin()` - Margin tersedia untuk berdagang
* `get_floating_profit()` - Keuntungan/kerugian terapung semasa
* `get_account_info()` - Dapatkan semua data akaun sekali gus

**Corak disyorkan:**

```python
# Daripada memanggil get_balance, get_equity, dll secara berasingan:
account_info = await sugar.get_account_info()
# Kini anda ada: balance, equity, margin, free_margin, profit, dll.
```

---

## Perangkap Lazim

### 1) Mengelirukan Baki vs Equity

```python
# SALAH - menggunakan Baki apabila anda perlukan Equity
balance = await sugar.get_balance()  # Tidak termasuk posisi terbuka!

# BETUL - guna Equity untuk jumlah nilai akaun
equity = await sugar.get_equity()  # Termasuk P/L terapung
```

### 2) Tidak menggunakan await

```python
# SALAH - terlupa await
balance = sugar.get_balance()  # Mengembalikan coroutine, bukan float!

# BETUL - sentiasa await kaedah async
balance = await sugar.get_balance()
```

---

## Petua Pro

1. **Guna get_account_info()** - Lebih cekap daripada memanggil berbilang kaedah

2. **Baki untuk pengiraan risiko** - Guna baki (bukan equity) untuk penentuan saiz posisi

3. **Semak sebelum berdagang** - Sentiasa sahkan baki mencukupi

4. **Jejak perubahan** - Pantau baki untuk mengukur prestasi

5. **Equity ialah realiti** - Baki adalah sejarah, Equity adalah semasa

---

## 📚 Lihat Juga

- [get_equity](get_equity.md) - Dapatkan equity (baki + P/L terapung)
- [get_account_info](get_account_info.md) - Dapatkan semua data akaun sekali gus

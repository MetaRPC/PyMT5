# Mendapatkan Margin Terpakai (`get_margin`)

> **Metode Sugar:** Mengembalikan margin yang sedang digunakan (dana terkunci) dalam satu baris.

**Informasi API:**

* **Metode:** `sugar.get_margin()`
* **Mengembalikan:** Margin terpakai sebagai `float`
* **Lapisan:** HIGH (MT5Sugar)

---

## Tanda Tangan Metode

```python
async def get_margin(self) -> float
```

---

## ℹ️ Input / Output

| Input | Tipe | Deskripsi |
|-------|------|-------------|
| *Tidak ada* | - | Tidak ada parameter yang diperlukan |

| Output | Tipe | Deskripsi |
|--------|------|-------------|
| `margin` | `float` | Margin yang sedang digunakan |

---

## 🏛️ Esensial

* **Apa ini:** Jumlah margin yang terkunci oleh semua posisi terbuka Anda.
* **Mengapa Anda membutuhkannya:** Memeriksa margin yang tersedia sebelum membuka trade baru, menghitung level margin.
* **Rumus:** Total margin yang dibutuhkan untuk mempertahankan posisi terbuka saat ini.

---

## ⚡ Di Balik Layar

```
MT5Sugar.get_margin()
    ↓ memanggil
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ memanggil
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ Terminal MT5
```

**Apa yang terjadi:**

1. **Lapisan Sugar:** Memanggil service dengan konstanta ACCOUNT_MARGIN
2. **Lapisan Service:** Memanggil account dengan property_id untuk margin
3. **Lapisan Account:** Panggilan gRPC dengan enum properti tertentu
4. **Hasil:** Margin terpakai sebagai float

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Kapan Digunakan

**Sebelum trading** - Memeriksa apakah Anda memiliki margin bebas untuk posisi baru

**Manajemen risiko** - Memantau penggunaan margin vs ukuran akun

**Perhitungan level margin** - Menghitung (Equity / Margin) * 100

**Penentuan ukuran posisi** - Memastikan Anda tidak melampaui batas margin

**Beberapa posisi** - Melacak total komitmen margin

---

## 🔗 Contoh Penggunaan

### 1) Penggunaan dasar

```python
margin = await sugar.get_margin()
print(f"Margin Terpakai: ${margin:.2f}")
# Output: Margin Terpakai: $500.00
```

---

### 2) Periksa margin yang tersedia sebelum trading

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Equity:        ${equity:.2f}")
print(f"Margin Terpakai:   ${margin:.2f}")
print(f"Margin Bebas:   ${free_margin:.2f}")

if free_margin < 100:
    print("Margin bebas tidak cukup untuk trading")
```

---

### 3) Menghitung level margin

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Level Margin: {margin_level:.2f}%")

    if margin_level < 200:
        print("PERINGATAN: Level margin rendah")
    elif margin_level < 100:
        print("BAHAYA: Risiko stop-out!")
else:
    print("Tidak ada posisi terbuka")
```

---

## Metode Terkait

**Metode terkait margin:**

* `get_free_margin()` - Margin yang tersedia untuk trading
* `get_margin_level()` - Persentase level margin
* `get_equity()` - Nilai akun saat ini
* `calculate_required_margin()` - Menghitung margin untuk trade yang direncanakan
* `get_account_info()` - Semua data akun termasuk margin

**Perhitungan margin:**

```python
# Perhitungan manual
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# Atau gunakan metode khusus
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## Jebakan Umum

### 1) Tertukar antara margin dan saldo

```python
# SALAH - margin bukan saldo
margin = await sugar.get_margin()
print(f"Saya memiliki ${margin:.2f}")  # Ini terkunci, bukan tersedia!

# BENAR - gunakan saldo atau equity
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")
```

### 2) Tidak memeriksa margin sebelum trading

```python
# SALAH - membuka trade tanpa pemeriksaan margin
ticket = await sugar.buy_market("EURUSD", 1.0)  # Bisa gagal!

# BENAR - verifikasi margin bebas terlebih dahulu
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Margin tidak cukup")
```

---

## Tips Pro

1. **Margin nol = Tidak ada posisi** - Margin adalah 0 ketika Anda tidak memiliki posisi terbuka

2. **Margin meningkat dengan leverage** - Leverage lebih rendah = margin yang dibutuhkan lebih banyak

3. **Perhatikan level margin** - Jaga level margin di atas 200% untuk keamanan

4. **Gunakan get_free_margin()** - Lebih sederhana daripada perhitungan equity - margin

5. **Hitung sebelum trading** - Gunakan `calculate_required_margin()` untuk merencanakan trade

---

## 📚 Lihat Juga

- [get_free_margin](get_free_margin.md) - Mendapatkan margin yang tersedia untuk trading
- [get_margin_level](get_margin_level.md) - Mendapatkan persentase level margin
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Menghitung margin yang dibutuhkan untuk suatu trade

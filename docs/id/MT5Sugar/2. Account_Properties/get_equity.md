# Mendapatkan Equity Akun (`get_equity`)

> **Metode Sugar:** Mengembalikan equity saat ini (saldo + P/L mengambang) dalam satu baris.

**Informasi API:**

* **Metode:** `sugar.get_equity()`
* **Mengembalikan:** Equity saat ini sebagai `float`
* **Lapisan:** HIGH (MT5Sugar)

---

## Tanda Tangan Metode

```python
async def get_equity(self) -> float
```

---

## ℹ️ Input / Output

| Input | Tipe | Deskripsi |
|-------|------|-------------|
| *Tidak ada* | - | Tidak ada parameter yang diperlukan |

| Output | Tipe | Deskripsi |
|--------|------|-------------|
| `equity` | `float` | Equity saat ini (saldo + keuntungan mengambang) |

---

## 🏛️ Esensial

* **Apa ini:** Nilai akun saat ini termasuk keuntungan/kerugian mengambang dari posisi terbuka.
* **Mengapa Anda membutuhkannya:** Nilai akun secara real-time, perhitungan level margin, manajemen risiko.
* **Rumus:** Equity = Saldo + Keuntungan Mengambang - Kerugian Mengambang

---

## ⚡ Di Balik Layar

```
MT5Sugar.get_equity()
    ↓ memanggil
MT5Service.get_account_summary()
    ↓ memanggil
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ Terminal MT5
```

**Apa yang terjadi:**

1. **Lapisan Sugar:** Metode async sederhana mengekstrak field equity
2. **Lapisan Service:** Mengembalikan dataclass AccountSummary
3. **Lapisan Account:** Panggilan gRPC ke terminal
4. **Hasil:** Saldo + P/L semua posisi terbuka

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Kapan Digunakan

**Manajemen risiko** - Menghitung level margin dan dana yang tersedia

**Pemantauan posisi** - Melacak nilai akun secara real-time

**Pencegahan stop-out** - Memantau equity untuk menghindari margin call

**Pelacakan kinerja** - Melihat nilai akun total termasuk trade terbuka

**Sebelum trading** - Memverifikasi equity cukup untuk posisi baru

---

## 🔗 Contoh Penggunaan

### 1) Penggunaan dasar

```python
equity = await sugar.get_equity()
print(f"Equity: ${equity:.2f}")
# Output: Equity: $10250.50
```

---

### 2) Membandingkan saldo vs equity

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"Saldo:      ${balance:.2f}")
print(f"Equity:       ${equity:.2f}")
print(f"P/L Mengambang: ${floating_pl:+.2f}")

# Output:
# Saldo:      $10000.00
# Equity:       $10250.50
# P/L Mengambang: +$250.50
```

---

### 3) Memantau level margin

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Equity:        ${equity:.2f}")
    print(f"Margin:        ${margin:.2f}")
    print(f"Level Margin:  {margin_level:.2f}%")

    if margin_level < 100:
        print("PERINGATAN: Level margin rendah!")
```

---

## Metode Terkait

**Metode nilai akun:**

* `get_balance()` - Saldo tanpa posisi terbuka
* `get_floating_profit()` - Hanya P/L dari posisi terbuka
* `get_margin()` - Margin yang digunakan
* `get_margin_level()` - Persentase level margin
* `get_account_info()` - Semua data akun sekaligus

**Perbedaan utama:**
```python
# Saldo: Apa yang Anda mulai + trade yang ditutup
balance = await sugar.get_balance()

# Equity: Saldo + P/L mengambang (pemeriksaan kenyataan)
equity = await sugar.get_equity()

# Selisihnya adalah P/L posisi terbuka Anda
floating = equity - balance
```

---

## Jebakan Umum

### 1) Menggunakan saldo alih-alih equity untuk pemeriksaan margin

```python
# SALAH - saldo tidak mencerminkan posisi terbuka
balance = await sugar.get_balance()
if balance < 1000:
    print("Dana rendah")  # Mungkin salah!

# BENAR - equity menunjukkan nilai akun yang sebenarnya
equity = await sugar.get_equity()
if equity < 1000:
    print("Dana rendah")  # Pemeriksaan akurat
```

### 2) Tidak mempertimbangkan kerugian mengambang

```python
# SALAH - hanya memeriksa saldo
balance = await sugar.get_balance()
print(f"Saya memiliki ${balance:.2f}")  # Menyesatkan jika posisi merugi

# BENAR - periksa equity untuk kenyataan
equity = await sugar.get_equity()
print(f"Nilai sebenarnya: ${equity:.2f}")  # Menunjukkan situasi yang sebenarnya
```

---

## Tips Pro

1. **Equity adalah kenyataan** - Selalu gunakan equity untuk nilai akun saat ini

2. **Rumus level margin** - (Equity / Margin) * 100

3. **Pengawasan stop-out** - Broker menutup posisi ketika level margin turun di bawah ambang batas (biasanya 20-50%)

4. **Gunakan get_account_info()** - Mendapatkan equity, balance, margin sekaligus

5. **Lacak perubahan equity** - Pantau equity dari waktu ke waktu untuk mengukur kinerja

---

## 📚 Lihat Juga

- [get_balance](get_balance.md) - Mendapatkan saldo akun saat ini
- [get_floating_profit](get_floating_profit.md) - Mendapatkan keuntungan/kerugian mengambang saat ini
- [get_margin_level](get_margin_level.md) - Mendapatkan persentase level margin

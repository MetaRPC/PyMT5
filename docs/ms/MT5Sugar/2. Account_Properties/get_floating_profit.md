# Dapatkan Keuntungan Terapung (`get_floating_profit`)

> **Kaedah Sugar:** Mengembalikan jumlah P/L belum direalisasi daripada semua posisi terbuka.

**Maklumat API:**

* **Kaedah:** `sugar.get_floating_profit()`
* **Pulangan:** Keuntungan/kerugian terapung sebagai `float`
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ Input / Output

| Input | Jenis | Penerangan |
|-------|------|-------------|
| *Tiada* | - | Tiada parameter diperlukan |

| Output | Jenis | Penerangan |
|--------|------|-------------|
| `profit` | `float` | Jumlah keuntungan terapung (positif) atau kerugian (negatif) |

---

## 🏛️ Perkara Asas

* **Apa ia:** Jumlah keuntungan/kerugian belum direalisasi daripada semua posisi terbuka.
* **Mengapa anda perlukannya:** Jejak prestasi masa nyata tanpa menutup posisi.
* **Formula:** P/L Terapung = Equity - Baki

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.get_floating_profit()
    ↓ memanggil
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ memanggil
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ Terminal MT5
```

**Apa yang berlaku:**

1. **Lapisan Sugar:** Memanggil service dengan pemalar ACCOUNT_PROFIT
2. **Lapisan Service:** Meminta property profit daripada akaun
3. **Lapisan Account:** Panggilan gRPC ke terminal
4. **Keputusan:** Jumlah P/L semua posisi terbuka, dikemas kini dengan setiap tick

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Bila Hendak Guna

**Penjejakan prestasi** - Pantau keuntungan tanpa menutup

**Pengurusan risiko** - Semak jika kerugian melebihi had

**Keputusan ambil untung** - Tentukan bila untuk menutup posisi menguntungkan

**Pemantauan stop loss** - Jejak jika kerugian boleh diterima

**Paparan papan pemuka** - Tunjukkan P/L akaun masa nyata

---

## 🔗 Contoh penggunaan

### 1) Pemeriksaan P/L terapung asas

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"Keuntungan: +${profit:.2f}")
else:
    print(f"Kerugian: ${profit:.2f}")

# Output: Keuntungan: +$125.50
```

---

### 2) Jejak prestasi vs baki

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# Sahkan: equity patut sama dengan balance + floating_pl
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"Baki Permulaan: ${balance:.2f}")
print(f"P/L Terapung:     ${floating_pl:+.2f}")
print(f"Equity Semasa:   ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"Pulangan:           {profit_percent:+.2f}%")
```

---

### 3) Pengurusan risiko - tutup jika had kerugian dilampaui

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"Baki:      ${balance:.2f}")
print(f"P/L Terapung: ${floating_pl:+.2f}")
print(f"Kerugian Maks:     -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("Had kerugian dilampaui - menutup semua posisi")
    await sugar.close_all_positions()
```

---

## Kaedah Berkaitan

**Kaedah penjejakan P/L:**

* `get_balance()` - Modal permulaan + dagangan ditutup
* `get_equity()` - Baki + P/L terapung
* `get_total_profit()` - Alias untuk get_floating_profit()
* `get_profit_by_symbol()` - P/L untuk simbol tertentu
* `get_profit()` - Keuntungan sejarah untuk tempoh

**Hubungan P/L:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# Ini adalah setara:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## Perangkap Lazim

### 1) Mengelirukan keuntungan terapung vs direalisasi

```python
# SALAH - keuntungan terapung BUKAN direalisasi
floating_pl = await sugar.get_floating_profit()
print(f"Saya untung ${floating_pl:.2f}")  # Belum lagi!

# BETUL - hanya apabila posisi ditutup
balance_before = await sugar.get_balance()
# ... tutup posisi ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"Keuntungan direalisasi: ${realized_profit:.2f}")
```

### 2) Tidak mengendalikan nilai negatif

```python
# SALAH - menganggap keuntungan sentiasa positif
profit = await sugar.get_floating_profit()
print(f"Keuntungan: ${profit:.2f}")  # Mengelirukan jika negatif!

# BETUL - tunjukkan tanda secara jelas
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"Keuntungan: +${profit:.2f}")
else:
    print(f"Kerugian: ${profit:.2f}")
```

---

## Petua Pro

1. **Kemas kini masa nyata** - P/L terapung berubah dengan setiap tick harga

2. **Belum direalisasi sehingga ditutup** - Keuntungan terapung boleh hilang sebelum ditutup

3. **Guna untuk pemantauan** - Jejak tetapi jangan bergantung padanya untuk keputusan

4. **Formula equity** - Equity = Baki + P/L Terapung (sentiasa)

5. **Penjejakan khusus simbol** - Guna `get_profit_by_symbol()` untuk simbol individu

---

## 📚 Lihat Juga

- [get_equity](get_equity.md) - Dapatkan equity (baki + P/L terapung)
- [get_balance](get_balance.md) - Dapatkan baki akaun semasa
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - Dapatkan keuntungan untuk simbol tertentu

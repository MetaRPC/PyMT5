# Dapatkan Margin Digunakan (`get_margin`)

> **Kaedah Sugar:** Mengembalikan margin yang sedang digunakan (dana terkunci) dalam satu baris.

**Maklumat API:**

* **Kaedah:** `sugar.get_margin()`
* **Pulangan:** Margin digunakan sebagai `float`
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def get_margin(self) -> float
```

---

## ℹ️ Input / Output

| Input | Jenis | Penerangan |
|-------|------|-------------|
| *Tiada* | - | Tiada parameter diperlukan |

| Output | Jenis | Penerangan |
|--------|------|-------------|
| `margin` | `float` | Margin yang sedang digunakan |

---

## 🏛️ Perkara Asas

* **Apa ia:** Jumlah margin dikunci oleh semua posisi terbuka anda.
* **Mengapa anda perlukannya:** Semak margin tersedia sebelum membuka dagangan baharu, kira tahap margin.
* **Formula:** Jumlah margin diperlukan untuk mengekalkan posisi terbuka semasa.

---

## ⚡ Di Sebalik Tabir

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

**Apa yang berlaku:**

1. **Lapisan Sugar:** Memanggil service dengan pemalar ACCOUNT_MARGIN
2. **Lapisan Service:** Memanggil akaun dengan property_id untuk margin
3. **Lapisan Account:** Panggilan gRPC dengan enum property tertentu
4. **Keputusan:** Margin digunakan sebagai float

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Bila Hendak Guna

**Sebelum berdagang** - Semak jika anda mempunyai margin bebas untuk posisi baharu

**Pengurusan risiko** - Pantau penggunaan margin vs saiz akaun

**Pengiraan tahap margin** - Kira (Equity / Margin) * 100

**Penentuan saiz posisi** - Pastikan anda tidak melebihi had margin

**Berbilang posisi** - Jejak jumlah komitmen margin

---

## 🔗 Contoh penggunaan

### 1) Penggunaan asas

```python
margin = await sugar.get_margin()
print(f"Margin Digunakan: ${margin:.2f}")
# Output: Margin Digunakan: $500.00
```

---

### 2) Semak margin tersedia sebelum berdagang

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Equity:        ${equity:.2f}")
print(f"Margin Digunakan:   ${margin:.2f}")
print(f"Margin Bebas:   ${free_margin:.2f}")

if free_margin < 100:
    print("Tidak cukup margin bebas untuk berdagang")
```

---

### 3) Kira tahap margin

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Tahap Margin: {margin_level:.2f}%")

    if margin_level < 200:
        print("AMARAN: Tahap margin rendah")
    elif margin_level < 100:
        print("BAHAYA: Risiko stop-out!")
else:
    print("Tiada posisi terbuka")
```

---

## Kaedah Berkaitan

**Kaedah berkaitan margin:**

* `get_free_margin()` - Margin tersedia untuk berdagang
* `get_margin_level()` - Peratusan tahap margin
* `get_equity()` - Nilai akaun semasa
* `calculate_required_margin()` - Kira margin untuk dagangan dirancang
* `get_account_info()` - Semua data akaun termasuk margin

**Pengiraan margin:**

```python
# Pengiraan manual
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# Atau guna kaedah khusus
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## Perangkap Lazim

### 1) Mengelirukan margin dengan baki

```python
# SALAH - margin bukan baki
margin = await sugar.get_margin()
print(f"Saya ada ${margin:.2f}")  # Ini terkunci, bukan tersedia!

# BETUL - guna baki atau equity
balance = await sugar.get_balance()
print(f"Baki: ${balance:.2f}")
```

### 2) Tidak menyemak margin sebelum berdagang

```python
# SALAH - membuka dagangan tanpa pemeriksaan margin
ticket = await sugar.buy_market("EURUSD", 1.0)  # Mungkin gagal!

# BETUL - sahkan margin bebas dahulu
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Margin tidak mencukupi")
```

---

## Petua Pro

1. **Margin sifar = Tiada posisi** - Margin ialah 0 apabila anda tiada posisi terbuka

2. **Margin meningkat dengan leveraj** - Leveraj lebih rendah = lebih banyak margin diperlukan

3. **Perhatikan tahap margin** - Simpan tahap margin melebihi 200% untuk keselamatan

4. **Guna get_free_margin()** - Lebih ringkas daripada pengiraan equity - margin

5. **Kira sebelum berdagang** - Guna `calculate_required_margin()` untuk merancang dagangan

---

## 📚 Lihat Juga

- [get_free_margin](get_free_margin.md) - Dapatkan margin tersedia untuk berdagang
- [get_margin_level](get_margin_level.md) - Dapatkan peratusan tahap margin
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Kira margin diperlukan untuk dagangan

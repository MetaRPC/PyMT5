# Dapatkan Tahap Margin (`get_margin_level`)

> **Kaedah Sugar:** Mengembalikan peratusan tahap margin (Equity/Margin × 100) dalam satu baris.

**Maklumat API:**

* **Kaedah:** `sugar.get_margin_level()`
* **Pulangan:** Tahap margin sebagai `float` (peratusan)
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ Input / Output

| Input | Jenis | Penerangan |
|-------|------|-------------|
| *Tiada* | - | Tiada parameter diperlukan |

| Output | Jenis | Penerangan |
|--------|------|-------------|
| `margin_level` | `float` | Peratusan tahap margin |

---

## 🏛️ Perkara Asas

* **Apa ia:** Nisbah equity kepada margin digunakan dinyatakan sebagai peratusan.
* **Mengapa anda perlukannya:** Pantau kesihatan akaun dan elakkan margin call.
* **Formula:** Tahap Margin = (Equity / Margin Digunakan) × 100

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.get_margin_level()
    ↓ memanggil
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ memanggil
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ Terminal MT5
```

**Apa yang berlaku:**

1. **Lapisan Sugar:** Memanggil service dengan pemalar ACCOUNT_MARGIN_LEVEL
2. **Lapisan Service:** Meminta property tahap margin
3. **Lapisan Account:** Panggilan gRPC ke terminal
4. **Keputusan:** Tahap margin pra-kira daripada MT5

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Bila Hendak Guna

**Pemantauan risiko** - Semak keselamatan akaun secara berterusan

**Pencegahan stop-out** - Elakkan penutupan posisi paksa

**Pengurusan posisi** - Tentukan bila untuk menutup atau mengurangkan posisi

**Had dagangan** - Tetapkan ambang tahap margin minimum

**Sistem automatik** - Cetuskan amaran atau tindakan berdasarkan tahap

---

## 🔗 Contoh penggunaan

### 1) Pemeriksaan tahap margin asas

```python
margin_level = await sugar.get_margin_level()
print(f"Tahap Margin: {margin_level:.2f}%")

if margin_level < 200:
    print("AMARAN: Tahap margin rendah")
# Output: Tahap Margin: 450.00%
```

---

### 2) Pengurusan posisi berasaskan risiko

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("KRITIKAL: Stop-out hampir tiba!")
    # Tutup posisi rugi
    await sugar.close_all_positions()
elif margin_level < 200:
    print("AMARAN: Kurangkan pendedahan")
    # Tutup 50% posisi
elif margin_level > 500:
    print("Selamat untuk berdagang")
```

---

### 3) Papan pemuka margin lengkap

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("PAPAN PEMUKA KESIHATAN MARGIN")
print("=" * 40)
print(f"Equity:        ${equity:>10,.2f}")
print(f"Margin Digunakan:   ${margin:>10,.2f}")
print(f"Margin Bebas:   ${free_margin:>10,.2f}")
print(f"Tahap Margin:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "BAHAYA"
elif margin_level < 200:
    status = "AMARAN"
else:
    status = "SIHAT"

print(f"Status: {status}")
```

---

## Kaedah Berkaitan

**Kaedah analisis margin:**

* `get_equity()` - Jumlah nilai akaun
* `get_margin()` - Margin digunakan
* `get_free_margin()` - Margin tersedia
* `get_balance()` - Baki akaun
* `get_account_info()` - Semua data akaun sekali gus

**Memahami tahap margin:**
```python
# Pengiraan manual
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# Atau dapatkan terus daripada MT5
margin_level = await sugar.get_margin_level()

# Kedua-duanya patut sepadan
```

---

## Perangkap Lazim

### 1) Tidak memahami ambang tahap margin

```python
# SALAH - tidak mengetahui had broker
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("Perlu menutup posisi")  # Terlalu lewat!

# BETUL - bertindak awal
if margin_level < 200:
    print("Kurangkan pendedahan sekarang")
elif margin_level < 100:
    print("KRITIKAL: Tutup posisi serta-merta")
```

### 2) Mengabaikan kes margin sifar

```python
# SALAH - pembahagian dengan sifar apabila tiada posisi
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # Ralat jika margin = 0!

# BETUL - guna get_margin_level() atau semak dahulu
margin_level = await sugar.get_margin_level()
# Atau manual dengan pemeriksaan:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## Petua Pro

1. **Ambang broker** - Tahap stop-out biasa: 20-50%, margin call: 80-100%

2. **Pantau berterusan** - Dalam dagangan live, semak setiap beberapa minit

3. **Tetapkan amaran** - Cetuskan amaran pada 200%, 150%, 100%

4. **Bertindak awal** - Jangan tunggu margin call - kurangkan posisi pada 200%

5. **Sifar = Tiada posisi** - Tahap margin ialah 0 apabila anda tiada posisi terbuka

---

## 📚 Lihat Juga

- [get_margin](get_margin.md) - Dapatkan margin digunakan
- [get_free_margin](get_free_margin.md) - Dapatkan margin tersedia untuk berdagang
- [get_equity](get_equity.md) - Dapatkan equity (baki + P/L terapung)

# Dapatkan Spread (`get_spread`)

> **Kaedah Sugar:** Mengembalikan spread semasa (ASK - BID) dalam unit harga.

**Maklumat API:**

* **Kaedah:** `sugar.get_spread(symbol)`
* **Pulangan:** Spread sebagai `float` (dalam unit harga, bukan pips)
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Input / Output

| Input | Jenis | Penerangan |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Simbol dagangan (cth., "EURUSD"). Guna default_symbol jika None |

| Output | Jenis | Penerangan |
|--------|------|-------------|
| `spread` | `float` | Spread semasa (ASK - BID) dalam unit harga |

---

## 🏛️ Perkara Asas

* **Apa ia:** Spread = ASK - BID, yuran broker setiap dagangan.
* **Mengapa anda perlukannya:** Nilai kos dagangan, pilih waktu spread rendah.
* **Formula:** Spread (pips) = (ASK - BID) × 10000 (untuk EURUSD)

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.get_spread(symbol)
    ↓ memanggil
MT5Service.get_symbol_tick(symbol)
    ↓ memanggil
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ Terminal MT5
```

**Pengiraan:** Lapisan Sugar mengira `tick.ask - tick.bid`

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Bila Hendak Guna

**Analisis kos** - Fahami yuran dagangan

**Pemasaan dagangan** - Pilih tempoh spread rendah

**Perbandingan broker** - Bandingkan kos pelaksanaan

**Scalping** - Kritikal untuk strategi jangka pendek

**Pengiraan risiko** - Ambil kira spread dalam P/L

---

## 🔗 Contoh penggunaan

### 1) Semak spread semasa

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Tukar kepada pips

print(f"EURUSD Spread: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# Output: Spread (pips): 1.2
```

---

### 2) Tunggu spread rendah sebelum berdagang

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"Spread bagus: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread terlalu tinggi: {spread_pips:.1f} pips - menunggu")
```

---

### 3) Kira harga pulang modal

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# Selepas membeli pada ASK, harga mesti naik sebanyak spread untuk pulang modal
breakeven = ask + spread

print(f"Kemasukan (ASK):  {ask:.5f}")
print(f"Spread:       {spread:.5f}")
print(f"Pulang modal:   {breakeven:.5f}")
print(f"Mesti bergerak:    {spread * 10000:.1f} pips untuk untung")
```

---

## Kaedah Berkaitan

**Kaedah harga:**

* `get_bid()` - Harga BID
* `get_ask()` - Harga ASK
* `get_price_info()` - Data harga lengkap termasuk spread
* `get_symbol_info()` - Parameter simbol termasuk spread biasa

**Pengiraan manual:**

```python
# Kaedah mengembalikan ini secara automatik:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# Atau guna get_spread() secara langsung:
spread = await sugar.get_spread("EURUSD")
```

---

## Perangkap Lazim

### 1) Mengelirukan unit harga dengan pips

```python
# SALAH - spread dalam unit harga, bukan pips
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # Salah! Menunjukkan 0.00012, bukan 1.2

# BETUL - tukar kepada pips
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### 2) Tidak mengambil kira spread dalam pengiraan keuntungan

```python
# SALAH - mengabaikan spread
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Tidak mengambil kira spread!

# BETUL - spread sudah diambil kira
# Apabila anda beli pada ASK dan jual pada BID, spread adalah kos automatik
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Termasuk kos spread
```

---

## Petua Pro

1. **Berbeza mengikut masa** - Spread meningkat semasa kecairan rendah (berita, pasaran buka/tutup)

2. **Lebih rendah lebih baik** - Spread EURUSD biasa: 0.5-2 pips

3. **Kos tersembunyi** - Spread dibayar pada setiap dagangan, kedua-dua kemasukan dan keluar

4. **Pembunuh scalping** - Spread tinggi menjadikan dagangan jangka pendek tidak menguntungkan

5. **Guna get_price_info()** - Dapatkan BID, ASK, dan spread dalam satu panggilan

---

## 📚 Lihat Juga

- [get_bid](get_bid.md) - Dapatkan harga BID
- [get_ask](get_ask.md) - Dapatkan harga ASK
- [get_price_info](get_price_info.md) - Dapatkan BID, ASK, dan spread bersama

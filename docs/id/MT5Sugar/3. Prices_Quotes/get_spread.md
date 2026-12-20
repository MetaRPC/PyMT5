# Mendapatkan Spread (`get_spread`)

> **Metode Sugar:** Mengembalikan Spread saat ini (ASK - BID) dalam satuan harga.

**Informasi API:**

* **Metode:** `sugar.get_spread(symbol)`
* **Mengembalikan:** Spread sebagai `float` (dalam satuan harga, bukan pips)
* **Lapisan:** HIGH (MT5Sugar)

---

## Tanda Tangan Metode

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Input / Output

| Input | Tipe | Deskripsi |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Simbol trading (mis. "EURUSD"). Menggunakan default_symbol jika None |

| Output | Tipe | Deskripsi |
|--------|------|-------------|
| `spread` | `float` | Spread saat ini (ASK - BID) dalam satuan harga |

---

## 🏛️ Esensial

* **Apa ini:** Spread = ASK - BID, biaya broker per trade.
* **Mengapa Anda membutuhkannya:** Menilai biaya trading, memilih waktu dengan Spread rendah.
* **Rumus:** Spread (pips) = (ASK - BID) × 10000 (untuk EURUSD)

---

## ⚡ Di Balik Layar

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

**Perhitungan:** Lapisan Sugar menghitung `tick.ask - tick.bid`

**File terkait:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Kapan Digunakan

**Analisis biaya** - Memahami biaya trading

**Penentuan waktu trade** - Memilih periode dengan Spread rendah

**Perbandingan broker** - Membandingkan biaya eksekusi

**Scalping** - Penting untuk strategi jangka pendek

**Perhitungan risiko** - Memperhitungkan Spread ke dalam P/L

---

## 🔗 Contoh Penggunaan

### 1) Periksa Spread saat ini

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Konversi ke pips

print(f"EURUSD Spread: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# Output: Spread (pips): 1.2
```

---

### 2) Menunggu Spread rendah sebelum trading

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

### 3) Menghitung harga impas

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# Setelah membeli pada ASK, harga harus naik sebesar Spread untuk impas
breakeven = ask + spread

print(f"Masuk (ASK):  {ask:.5f}")
print(f"Spread:       {spread:.5f}")
print(f"Impas:   {breakeven:.5f}")
print(f"Harus bergerak:    {spread * 10000:.1f} pips untuk untung")
```

---

## Metode Terkait

**Metode harga:**

* `get_bid()` - Harga BID
* `get_ask()` - Harga ASK
* `get_price_info()` - Data harga lengkap termasuk Spread
* `get_symbol_info()` - Parameter simbol termasuk Spread tipikal

**Perhitungan manual:**

```python
# Metode mengembalikan ini secara otomatis:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# Atau gunakan get_spread() secara langsung:
spread = await sugar.get_spread("EURUSD")
```

---

## Jebakan Umum

### 1) Tertukar antara satuan harga dan pips

```python
# SALAH - spread dalam satuan harga, bukan pips
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # Salah! Menampilkan 0.00012, bukan 1.2

# BENAR - konversi ke pips
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### 2) Tidak memperhitungkan Spread dalam perhitungan keuntungan

```python
# SALAH - mengabaikan Spread
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Tidak memperhitungkan Spread!

# BENAR - Spread sudah diperhitungkan
# Ketika Anda membeli pada ASK dan menjual pada BID, Spread adalah biaya otomatis
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Termasuk biaya Spread
```

---

## Tips Pro

1. **Bervariasi menurut waktu** - Spread meningkat saat likuiditas rendah (berita, pembukaan/penutupan pasar)

2. **Lebih rendah lebih baik** - Spread EURUSD tipikal: 0.5-2 pips

3. **Biaya tersembunyi** - Spread dibayar pada setiap trade, baik masuk maupun keluar

4. **Pembunuh scalping** - Spread tinggi membuat trading jangka pendek tidak menguntungkan

5. **Gunakan get_price_info()** - Mendapatkan BID, ASK, dan Spread dalam satu panggilan

---

## 📚 Lihat Juga

- [get_bid](get_bid.md) - Mendapatkan harga BID
- [get_ask](get_ask.md) - Mendapatkan harga ASK
- [get_price_info](get_price_info.md) - Mendapatkan BID, ASK, dan Spread sekaligus

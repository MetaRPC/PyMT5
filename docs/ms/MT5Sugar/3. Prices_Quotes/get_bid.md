# Dapatkan Harga BID (`get_bid`)

> **Kaedah Sugar:** Mengembalikan harga BID semasa untuk sesuatu simbol.

**Maklumat API:**

* **Kaedah:** `sugar.get_bid(symbol)`
* **Pulangan:** Harga BID sebagai `float`
* **Lapisan:** TINGGI (MT5Sugar)

---

## Tandatangan Kaedah

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Input / Output

| Input | Jenis | Penerangan |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Simbol dagangan (cth., "EURUSD"). Guna default_symbol jika None |

| Output | Jenis | Penerangan |
|--------|------|-------------|
| `bid` | `float` | Harga BID semasa |

---

## 🏛️ Perkara Asas

* **Apa ia:** Harga BID - harga di mana anda boleh SELL (tutup long / buka short).
* **Mengapa anda perlukannya:** Semak harga pasaran semasa, kira titik kemasukan/keluar.
* **Ingat:** BID < ASK sentiasa (spread = ASK - BID)

---

## ⚡ Di Sebalik Tabir

```
MT5Sugar.get_bid(symbol)
    ↓ memanggil
MT5Service.get_symbol_tick(symbol)
    ↓ memanggil
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ Terminal MT5
```

**Apa yang berlaku:**

1. **Lapisan Sugar:** Mengesahkan simbol, mengekstrak medan bid daripada tick
2. **Lapisan Service:** Mengembalikan dataclass SymbolTick
3. **Lapisan Account:** Panggilan gRPC untuk dapatkan tick terakhir
4. **Keputusan:** Harga BID semasa

**Fail berkaitan:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Bila Hendak Guna

**Tutup posisi long** - Jual pada harga BID

**Buka posisi short** - Harga kemasukan untuk short

**Pemantauan harga** - Jejak harga pasaran semasa

**Pengiraan spread** - Bandingkan BID vs ASK

**Pengesahan order** - Semak jika harga menguntungkan

---

## 🔗 Contoh penggunaan

### 1) Dapatkan harga BID semasa

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# Output: EURUSD BID: 1.08530
```

---

### 2) Semak jika harga menguntungkan sebelum menutup long

```python
# Anda mempunyai posisi long pada 1.08000
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"Sasaran dicapai! Keuntungan: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"Menunggu... Keuntungan semasa: {profit_pips:.1f} pips")
```

---

### 3) Kira spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Tukar kepada pips

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## Kaedah Berkaitan

**Kaedah harga:**

* `get_ask()` - Harga ASK (harga beli)
* `get_spread()` - Spread dalam points
* `get_price_info()` - Data harga lengkap (BID, ASK, spread, masa)
* `wait_for_price()` - Tunggu kemas kini harga

**BID vs ASK:**

```python
# BID = harga anda SELL (tutup long, buka short)
bid = await sugar.get_bid("EURUSD")

# ASK = harga anda BUY (buka long, tutup short)
ask = await sugar.get_ask("EURUSD")

# Spread = komisen broker
spread = ask - bid
```

---

## Perangkap Lazim

### 1) Menggunakan BID apabila anda perlukan ASK

```python
# SALAH - menggunakan BID untuk buka posisi long
bid = await sugar.get_bid("EURUSD")
# Posisi long dibuka pada ASK, bukan BID!

# BETUL - guna ASK untuk membuka long
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) Tidak menyatakan simbol

```python
# SALAH - tiada simbol lalai ditetapkan
sugar = MT5Sugar(service)  # Tiada default_symbol
bid = await sugar.get_bid()  # ValueError!

# BETUL - nyatakan simbol atau tetapkan lalai
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Berfungsi
# ATAU
bid = await sugar.get_bid("EURUSD")  # Sentiasa berfungsi
```

---

## Petua Pro

1. **BID untuk menutup long** - Anda jual pada harga BID

2. **BID untuk membuka short** - Kemasukan short pada BID

3. **Sentiasa lebih rendah daripada ASK** - BID + spread = ASK

4. **Guna get_price_info()** - Dapatkan BID, ASK, spread sekali gus

5. **Kemas kini masa nyata** - Harga berubah setiap tick

---

## 📚 Lihat Juga

- [get_ask](get_ask.md) - Dapatkan harga ASK
- [get_spread](get_spread.md) - Dapatkan spread bid-ask
- [get_price_info](get_price_info.md) - Dapatkan BID, ASK, dan spread bersama

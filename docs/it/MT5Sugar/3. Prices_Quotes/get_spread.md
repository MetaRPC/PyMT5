# Ottenere lo spread (`get_spread`)

> **Metodo Sugar:** restituisce lo spread corrente (ASK - BID) in unità di prezzo.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_spread(symbol)`
* **Restituisce:** lo spread come `float` (in unità di prezzo, non in pips)
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Input / Output

| Input | Tipo | Descrizione |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Simbolo di trading (ad es. "EURUSD"). Usa default_symbol se None |

| Output | Tipo | Descrizione |
|--------|------|-------------|
| `spread` | `float` | Spread corrente (ASK - BID) in unità di prezzo |

---

## 🏛️ Essenziale

* **Che cos'è:** Spread = ASK - BID, la commissione del broker per operazione.
* **Perché serve:** valutare i costi di trading, scegliere i momenti con spread basso.
* **Formula:** Spread (pips) = (ASK - BID) × 10000 (per EURUSD)

---

## ⚡ Sotto il cofano

```
MT5Sugar.get_spread(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Calcolo:** il livello Sugar calcola `tick.ask - tick.bid`

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Quando usarlo

**Analisi dei costi** - Comprendi le commissioni di trading

**Tempismo delle operazioni** - Scegli i periodi con spread basso

**Confronto tra broker** - Confronta i costi di esecuzione

**Scalping** - Fondamentale per le strategie a breve termine

**Calcolo del rischio** - Considera lo spread nel P/L

---

## 🔗 Esempi di utilizzo

### 1) Controllare lo spread corrente

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Converti in pips

print(f"EURUSD Spread: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# Output: Spread (pips): 1.2
```

---

### 2) Attendere uno spread basso prima di operare

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"Buon spread: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread troppo alto: {spread_pips:.1f} pips - in attesa")
```

---

### 3) Calcolare il prezzo di pareggio

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# Dopo aver acquistato all'ASK, il prezzo deve salire dello spread per andare in pari
breakeven = ask + spread

print(f"Ingresso (ASK): {ask:.5f}")
print(f"Spread:         {spread:.5f}")
print(f"Pareggio:       {breakeven:.5f}")
print(f"Deve muoversi:  {spread * 10000:.1f} pips per andare in profitto")
```

---

## Metodi correlati

**Metodi sui prezzi:**

* `get_bid()` - Prezzo BID
* `get_ask()` - Prezzo ASK
* `get_price_info()` - Dati di prezzo completi incluso lo spread
* `get_symbol_info()` - Parametri del simbolo incluso lo spread tipico

**Calcolo manuale:**

```python
# Il metodo lo restituisce automaticamente:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# Oppure usa direttamente get_spread():
spread = await sugar.get_spread("EURUSD")
```

---

## Insidie comuni

### 1) Confondere le unità di prezzo con i pips

```python
# SBAGLIATO - lo spread è in unità di prezzo, non in pips
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # Errato! Mostra 0.00012, non 1.2

# CORRETTO - converti in pips
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### 2) Non considerare lo spread nei calcoli di profitto

```python
# SBAGLIATO - ignorare lo spread
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Non considera lo spread!

# CORRETTO - lo spread è già incluso
# Quando acquisti all'ASK e vendi al BID, lo spread è un costo automatico
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Include il costo dello spread
```

---

## Consigli dei professionisti

1. **Varia nel tempo** - Lo spread aumenta nei momenti di bassa liquidità (notizie, apertura/chiusura del mercato)

2. **Più basso è meglio** - Spread tipico di EURUSD: 0.5-2 pips

3. **Costo nascosto** - Lo spread si paga a ogni operazione, sia in ingresso sia in uscita

4. **Nemico dello scalping** - Uno spread alto rende non redditizio il trading a breve termine

5. **Usa get_price_info()** - Ottieni BID, ASK e spread in una sola chiamata

---

## 📚 Vedi anche

- [get_bid](get_bid.md) - Ottiene il prezzo BID
- [get_ask](get_ask.md) - Ottiene il prezzo ASK
- [get_price_info](get_price_info.md) - Ottiene BID, ASK e spread insieme

# Citirea ultimei cotații a unui instrument

> Citește ultima cotație disponibilă, cu prețurile Bid și Ask, ultimul preț de execuție, volumul și ora.

**Date despre API:**

* **API de nivel jos:** `MT5Account.symbol_info_tick(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.MarketInfo`
* **Definiție Protobuf:** `SymbolInfoTick` (definită în `mt5-term-api-market-info.proto`)

### RPC

* **Serviciu:** `mt5_term_api.MarketInfo`
* **Metodă:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **Client generat de nivel jos:** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 Pe scurt

* **Ce face.** Returnează ultima cotație a instrumentului, cu prețurile Bid și Ask, volumul și marcajele de timp.
* **De ce e utilă.** Poți afișa prețurile, calcula spread-ul și verifica cât de recentă este cotația înainte de a tranzacționa.
* **Când o folosești.** Apeleaz-o pentru o singură cotație. Pentru actualizări continue, folosește fluxul `on_symbol_tick()`.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* afișa în interfață cotațiile Bid și Ask;
* calcula spread-ul curent;
* verifica vechimea cotației;
* citi ultimul preț de execuție și informațiile despre volum;
* valida datele de piață înainte de a plasa un ordin;
* urmări marcajele de timp pentru a evalua întârzierile.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**→ [Cum funcționează symbol_info_tick](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## Semnătura metodei

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**Mesajul cererii:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**Mesajul răspunsului:**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 Parametri

| Parametru | Tip | Descriere |
| ----------- | ----------------------- | -------------------- |
| `symbol` | `str` (obligatoriu) | Numele instrumentului |
| `deadline` | `datetime` (opțional) | Termen-limită pentru apelul gRPC (dată și oră în UTC) |
| `cancellation_event` | `asyncio.Event` (opțional) | Eveniment pentru anularea operațiunii |

---

## ⬆️ Rezultat

| Câmp | Tip | Tip în Python | Descriere |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time` | `int64` | `int` | Marcajul temporal al cotației în fusul serverului brokerului (secunde) |
| `time_utc` | `int64` | `int` | Același moment, exprimat în UTC (secunde) |
| `bid` | `double` | `float` | Cel mai bun preț Bid curent |
| `ask` | `double` | `float` | Cel mai bun preț Ask curent |
| `last` | `double` | `float` | Prețul ultimei execuții, dacă este disponibil |
| `volume` | `uint64` | `int` | Volumul cotației, ca număr întreg |
| `time_msc` | `int64` | `int` | Marcajul temporal al cotației în fusul serverului brokerului (milisecunde) |
| `time_msc_utc` | `int64` | `int` | Același moment, exprimat în UTC (milisecunde) |
| `flags` | `uint32` | `int` | Mască de biți cu indicatorii cotației MT5 |
| `volume_real` | `double` | `float` | Volumul real, dacă brokerul îl furnizează |

**Valoare returnată:** Metoda returnează un obiect `MrpcMqlTick` cu toate câmpurile cotației.

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_with_reconnect` gestionează erorile gRPC temporare și poate restabili conexiunea.
* **Limită de timp:** Dacă `deadline` este `None`, apelul poate aștepta până la limita impusă de server, dacă există.
* **Sincronizare:** Pentru date valide, selectează și sincronizează instrumentul. Dacă Bid și Ask sunt zero, folosește mai întâi `symbol_select()` și `symbol_is_synchronized()`.
* **Marcaje de timp:** `time` (secunde) și `time_msc` (milisecunde) folosesc ora serverului brokerului. `time_utc` și `time_msc_utc` exprimă aceleași momente în UTC.
* **Spread și preț median:** Spread-ul este `ask - bid`. Prețul median este `(ask + bid) / 2`.
* **Volum:** `volume` este întreg (`uint64`), iar `volume_real` reprezintă volumul real tranzacționat (`double`).
* **Indicatori:** Masca `flags` arată ce valori s-au modificat, de exemplu Bid, Ask, ultimul preț sau volumul.
* **Vechimea cotației:** Compară `time_utc` cu ora curentă în UTC.
* **Valori zero:** Instrumentul poate să nu fie selectat sau sincronizat.

---

## 🔗 Exemple de utilizare

### 1) Citește prețurile Bid și Ask și calculează spread-ul

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Citește ultima cotație
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Instrument: EURUSD")
print(f"  Preț de vânzare (Bid): {tick.bid}")
print(f"  Preț de cumpărare (Ask): {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  Preț median: {(tick.bid + tick.ask) / 2}")
```

### 2) Verifică vechimea cotației

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Citește cotația și verifică vechimea
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Vechimea cotației: {age_seconds} secunde")

    if age_seconds > 5:
        print("Atenție: cotația poate fi depășită")
    else:
        print("Cotația este recentă")
else:
    print("Ora cotației nu este disponibilă")
```

### 3) Verifică sincronizarea înainte de a citi cotația

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# Verifică dacă instrumentul este sincronizat
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"Instrumentul {symbol} nu este sincronizat. Îl adaug în Market Watch...")

    # Selectează instrumentul
    await account.symbol_select(symbol, True)

    # Așteaptă sincronizarea
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"Sincronizat: {sync_status.is_synchronized}")

# Citește cotația
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} — preț de vânzare (Bid): {tick.bid}, preț de cumpărare (Ask): {tick.ask}")
```

### 4) Afișează informațiile despre volum

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Citește cotația și datele despre volum
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Date despre volum:")
print(f"  Volum (valoare întreagă): {tick.volume}")
print(f"  Volum real: {tick.volume_real}")
print(f"  Prețul ultimei execuții: {tick.last}")
```

### 5) Convertește marcajele de timp într-un format lizibil

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Citește cotația
tick = await account.symbol_info_tick(symbol="GBPUSD")

# Convertește marcajele de timp
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Ora cotației: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Ora cotației cu precizie la milisecundă: {time_msc_dt.isoformat()}")
    print(f"Fracțiunea de secundă: {tick.time_msc_utc % 1000} ms")
```

### 6) Citește cotația cu termen-limită

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Creează evenimentul de anulare
cancel_event = asyncio.Event()

# Stabilește termenul-limită
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Cotație primită: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"Termen-limită depășit sau eroare: {e}")
```

### 7) Validează cotația înainte de tranzacționare

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """Verifică dacă datele cotației sunt recente și valide."""
    try:
        tick = await account.symbol_info_tick(symbol)

        # Verifică dacă prețurile Bid și Ask sunt nenule
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Prețuri nevalide: Bid={tick.bid}, Ask={tick.ask}")
            return False

        # Verifică dacă spread-ul este pozitiv și se încadrează în limita aleasă
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Spread nevalid: {spread}")
            return False

        # Verifică dacă cotația are mai puțin de 10 secunde
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Cotația este prea veche: {age} secunde")
                return False

        print(f"Cotația a trecut verificările")
        return True

    except Exception as e:
        print(f"Validarea a eșuat: {e}")
        return False

# Exemplu de utilizare
if await validate_tick(account, "EURUSD"):
    print("Poți plasa ordinul")
else:
    print("Cotația nu a trecut verificările. Ordinul nu poate fi plasat.")
```

---

## 📚 Vezi și

* [symbol_is_synchronized](./symbol_is_synchronized.md) — verifică sincronizarea instrumentului.
* [symbol_select](./symbol_select.md) — adaugă sau scoate instrumentul din Market Watch.
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) — abonează-te la actualizări în timp real.
* [symbol_info_double](./symbol_info_double.md) — citește proprietăți de tip `double`.

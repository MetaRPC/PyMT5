# Citirea unei proprietăți întregi a instrumentului

> Citește o proprietate de tip întreg pentru instrumentul ales.

**Date despre API:**

* **API de nivel jos:** `MT5Account.symbol_info_integer(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.MarketInfo`
* **Definiție Protobuf:** `SymbolInfoInteger` (definit în `mt5-term-api-market-info.proto`)

### RPC

* **Serviciu:** `mt5_term_api.MarketInfo`
* **Metodă:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **Client generat de nivel jos:** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 Pe scurt

* **Ce face.** Citește o singură valoare întreagă, cum ar fi DIGITS, SPREAD sau TRADE_MODE.
* **De ce e utilă.** Poți interoga direct setarea sau indicatorul de care ai nevoie.
* **Când o folosești.** Pentru o singură proprietate. Dacă ai nevoie de mai multe, apelează `symbol_params_many()`.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* afla numărul de zecimale;
* verifica spread-ul curent în puncte;
* consulta modurile de tranzacționare și execuție;
* citi marcajele de timp de început și expirare;
* consulta datele despre volum;
* citi distanțele minime pentru SL și TP și nivelul de blocare;
* verifica setările de reportare a swap-ului;
* verifica tipurile de ordin și politicile de execuție.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**-> [symbol_info_integer— cum funcționează](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## Semnătura metodei

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**Mesajul cererii:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**Mesajul răspunsului:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 Parametri

| Parametru   | Tip                               | Descriere                               |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol` | `str` (obligatoriu) | Numele instrumentului |
| `property` | `SymbolInfoIntegerProperty` (enumerare) | Proprietatea cerută (DIGITS, SPREAD etc.) |
| `deadline`    | `datetime` (opțional)             | Termen-limită pentru apelul gRPC (dată și oră în UTC) |
| `cancellation_event` | `asyncio.Event` (opțional) | Eveniment pentru anularea operațiunii |

---

## ⬆️ Rezultat

| Câmp    | Tip     | Tip în Python | Descriere                        |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int` | Valoarea întreagă a proprietății |

**Valoare returnată:** Citește valoarea prin atributul `.value` al obiectului `SymbolInfoIntegerData`.

---

## 🧱 Enumerări din definițiile Protobuf

> În Python, folosește numele complet al enumerării din modulul Protobuf pentru informații de piață.

### `SymbolInfoIntegerProperty`

Definiție în `mt5-term-api-market-info.proto`.

### Starea și afișarea instrumentului

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | Indică dacă instrumentul există |
| `SYMBOL_SELECT` | 7 | Indică dacă instrumentul este selectat în Market Watch |
| `SYMBOL_VISIBLE` | 8 | Indică dacă instrumentul este vizibil în Market Watch |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | Întârzierea abonamentului |
| `SYMBOL_CUSTOM` | 3 | Indică dacă instrumentul este personalizat |
| `SYMBOL_BACKGROUND_COLOR` | 4 | Culoarea de fundal |
| `SYMBOL_CHART_MODE` | 5 | Modul de afișare al graficului |

### Clasificare

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | Sectorul |
| `SYMBOL_INDUSTRY` | 2 | Industria |

### Marcaje de timp și precizie

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | Ora ultimei cotații |
| `SYMBOL_TIME_MSC` | 16 | Ora ultimei cotații, în milisecunde |
| `SYMBOL_DIGITS` | 17 | Numărul de zecimale |
| `SYMBOL_START_TIME` | 23 | Data de la care instrumentul este disponibil |
| `SYMBOL_EXPIRATION_TIME` | 24 | Data expirării instrumentului |

### Spread și volum

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | Spread-ul exprimat în puncte |
| `SYMBOL_SPREAD_FLOAT` | 18 | Indică dacă spread-ul este variabil |
| `SYMBOL_VOLUME` | 12 | Volumul ultimei execuții |
| `SYMBOL_VOLUMEHIGH` | 13 | Volumul maxim al zilei |
| `SYMBOL_VOLUMELOW` | 14 | Volumul minim al zilei |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | Numărul maxim de niveluri afișate în registrul de ordine (DOM) |

### Date despre sesiune

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | Numărul de execuții din sesiunea curentă |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | Numărul ordinelor de cumpărare |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | Numărul ordinelor de vânzare |

### Condiții de tranzacționare

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | Modul de calcul al prețului contractului |
| `SYMBOL_TRADE_MODE` | 22 | Regimul de tranzacționare permis pentru instrument |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | Distanța minimă pentru nivelurile de protecție |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | Distanța în interiorul căreia sunt blocate operațiunile de tranzacționare |
| `SYMBOL_TRADE_EXEMODE` | 27 | Modul de execuție |

### Tipuri de ordin și moduri de expirare

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | Masca modurilor de expirare permise |
| `SYMBOL_FILLING_MODE` | 32 | Masca politicilor de execuție permise |
| `SYMBOL_ORDER_MODE` | 33 | Masca tipurilor de ordin permise |
| `SYMBOL_ORDER_GTC_MODE` | 34 | Regimul de expirare pentru ordinele în așteptare cu valabilitate GTC |

### Swap și marjă

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | Modul de calcul al swap-ului |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | Ziua săptămânii în care se percepe swap pentru trei zile |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | Indică dacă marja pentru hedging se calculează folosind poziția mai mare |

### Opțiuni

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | Tipul opțiunii |
| `SYMBOL_OPTION_RIGHT` | 36 | Dreptul conferit de opțiune (Call sau Put) |

**Utilizare în Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Citește numărul de zecimale
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"Zecimale: {digits_data.value}")

# Verifică spread-ul
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} puncte")
```

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_with_reconnect` poate restabili conexiunea după erori gRPC temporare.
* **Limită de timp:** Dacă `deadline` este `None`, apelul poate aștepta până la limita impusă de server, dacă există.
* **Acces la rezultat:** Citește valoarea întreagă prin atributul `.value`.
* **Moduri de tranzacționare:** Proprietățile care descriu moduri pot returna coduri sau măști întregi. Consultă definiția fiecărei proprietăți.
* **Marcaje de timp:** TIME și TIME_MSC returnează marcaje Unix, în secunde, respectiv milisecunde.
* **Unitatea spread-ului:** SYMBOL_SPREAD returnează spread-ul în puncte.
* **Valori logice:** Proprietăți precum SYMBOL_EXIST, SYMBOL_SELECT și SYMBOL_VISIBLE returnează 0 sau 1.

---

## 🔗 Exemple de utilizare

### 1) Citește numărul de zecimale și spread-ul

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Citește numărul de zecimale
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Zecimale: {result.value}")  # Rezultat: Zecimale: 5

# Citește spread-ul în puncte
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} puncte")  # Rezultat: Spread: 10 puncte
```

### 2) Verifică dacă instrumentul este selectat în Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("Instrumentul este selectat în Market Watch")
else:
    print("Instrumentul nu este selectat în Market Watch")
```

### 3) Citește modul de tranzacționare

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# Asociază fiecărui cod o descriere
trade_modes = {
    0: "Dezactivat",
    1: "Doar poziții long",
    2: "Doar poziții short",
    3: "Doar închidere",
    4: "Fără restricții"
}

mode_name = trade_modes.get(result.value, "Necunoscut")
print(f"Mod de tranzacționare: {mode_name} (cod: {result.value})")
```

### 4) Citește ora ultimei cotații

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# Citește marcajul de timp în secunde
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# Convertește într-un obiect datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"Ora ultimei cotații: {quote_time}")

# Poți citi și marcajul în milisecunde
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"Ora ultimei cotații, cu precizie la milisecundă: {quote_time_msc}")
```

### 5) Verifică distanța minimă înainte de plasarea ordinului

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"Distanță minimă pentru SL și TP: {stops_level} puncte")
print(f"Nivelurile SL și TP trebuie să fie la cel puțin {stops_level} puncte de prețul curent")
```

### 6) Citește nivelul de blocare

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Nivel de blocare: {freeze_level} puncte")
    print(f"Ordinele nu pot fi modificate când prețul se află la mai puțin de {freeze_level} puncte")
else:
    print("Nu este configurat un nivel de blocare")
```

### 7) Verifică tipurile de ordin permise

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE este o mască de biți
order_flags = result.value

# Verifică tipurile de ordin folosind măștile din exemplu
if order_flags & 1:
    print("Ordinele la piață sunt permise")
if order_flags & 2:
    print("Ordinele Limit sunt permise")
if order_flags & 4:
    print("Ordinele Stop sunt permise")
if order_flags & 8:
    print("Ordinele Stop Limit sunt permise")
```

---

## 📚 Vezi și

* [symbol_info_double](./symbol_info_double.md) — citește proprietăți de tip `double`.
* [symbol_info_string](./symbol_info_string.md) — citește proprietăți text.
* [symbol_params_many](./symbol_params_many.md) — citește mai mulți parametri într-un singur apel.

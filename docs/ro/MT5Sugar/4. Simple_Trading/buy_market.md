# Ordin de cumpărare la piață (`buy_market`)

> **Metodă MT5Sugar:** trimite un ordin de cumpărare la piață într-un singur apel.

**Informații despre API**

* **Method:** `sugar.buy_market(symbol, volume, comment, magic)`
* **Rezultat:** identificatorul ordinului, ca `int`.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def buy_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Parametri

| Parametru | Tip | Obligatoriu | Valoare implicită | Descriere |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nu | `None` | Simbolul tranzacționat. Dacă lipsește, se folosește simbolul implicit. |
| `volume` | `float` | Nu | `0.01` | Volumul în loturi. |
| `comment` | `str` | Nu | `""` | Comentariul ordinului, vizibil în terminal. |
| `magic` | `int` | Nu | `0` | Identificatorul numeric al strategiei sau al robotului. |

---

## Valoare returnată

| Tip | Descriere |
|------|-------------|
| `int` | Identificatorul ordinului din `result.order`. |

**Excepții:**

- `ValueError` dacă nu ai transmis simbolul și nu există unul implicit.
- `RuntimeError` dacă serverul returnează un cod diferit de `10009`.

---

## 🏛️ Comportament

**Ce face metoda:**

- Citește ultima cotație Ask disponibilă.
- Construiește cererea pentru un ordin de cumpărare la piață.
- Transmite o abatere admisă de zece puncte în cerere.
- Returnează identificatorul ordinului dacă execuția este confirmată.

**Caracteristici:**

- Ordinul solicită o tranzacție în sensul de cumpărare.
- Prețul Ask este reperul din cerere. Prețul executării poate diferi.
- Parametrul `slippage` este stabilit la 10 puncte.
- Un cod diferit de `10009` este raportat ca excepție de metodă.
- Efectul asupra poziției depinde de modul contului și de pozițiile existente.

---

## ⚡ Implementare

```
MT5Sugar.buy_market()
    ↓ citește cotația
MT5Service.get_symbol_tick()
    ↓ construiește OrderSendRequest
MT5Service.place_order()
    ↓ apelează
MT5Account.order_send()
    ↓ trimite cererea gRPC
TradingHelperService.OrderSend()
    ↓ terminalul MT5
```

**Ordinea apelurilor:**

1. MT5Sugar citește tickul curent prin MT5Service.
2. MT5Sugar construiește `OrderSendRequest` de tip `TMT5_ORDER_TYPE_BUY`.
3. MT5Sugar trimite cererea prin `MT5Service.place_order()`.
4. MT5Service transmite cererea către `MT5Account.order_send()`.
5. MT5Account trimite cererea gRPC către terminal.
6. MT5Sugar verifică dacă `returned_code == 10009` (`TRADE_RETCODE_DONE`).
7. Metoda returnează identificatorul din `result.order`.

**Fișiere relevante**

- MT5Sugar: `src/pymt5/mt5_sugar.py:568`
- MT5Service: `src/pymt5/mt5_service.py:929`
- MT5Account: `package/MetaRpcMT5/helpers/mt5_account.py:1911`

---

## Când se folosește

**Folosește `buy_market()` când:**

- Vrei să trimiți un ordin de cumpărare.
- Vrei să soliciți executarea la piață.
- Cererea nu include niveluri Stop Loss sau Take Profit.
- Folosești parametrii de bază ai ordinului, precum volumul și comentariul.

**Metode și condiții conexe:**

- Pentru SL și TP la intrare, folosește `buy_market_with_sltp()`.
- Pentru un ordin în așteptare la un prag ales, folosește `buy_limit()` sau `buy_stop()`.
- Executarea depinde de programul pieței și de condițiile brokerului.
- Cotația se poate modifica între citire și executare.

---

## 🔗 Exemple

### Exemplul 1. Ordin de cumpărare la piață

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Trimite ordinul cu volumul implicit de 0,01 loturi
    ticket = await sugar.buy_market()
    print(f"Identificatorul ordinului: {ticket}")

# Exemplu de rezultat:
# Identificatorul ordinului: 123456789
```

### Exemplul 2. Ordin cu parametri specificați

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Trimite un ordin de cumpărare de 0,1 loturi pentru GBPUSD
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Intrare la cumpărare",
        magic=12345
    )

    print(f"Ordin de cumpărare GBPUSD, nr. {ticket}")
```

### Exemplul 3. Tratarea erorilor

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Ordin executat, nr. {ticket}")

        # Citește soldul după tranzacție
        balance = await sugar.get_balance()
        print(f"Soldul curent: ${balance}")

    except RuntimeError as e:
        print(f"Ordinul a eșuat: {e}")
        # Tratează eroarea, de exemplu lipsa marjei sau închiderea pieței
```

---

## Greșeli frecvente

**1. Omiterea simbolului**
```python
# Instanța MT5Sugar nu are un simbol implicit
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Ridică ValueError
```

Configurează simbolul implicit sau transmite simbolul explicit.
```python
# Opțiunea 1. Configurează simbolul implicit
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# Opțiunea 2. Transmite simbolul la apel
ticket = await sugar.buy_market(symbol="EURUSD")
```

**2. Marjă liberă insuficientă**
```python
# Volumul cerut poate depăși marja liberă a contului
try:
    ticket = await sugar.buy_market(volume=10.0)  # Exemplu de volum care poate fi respins
except RuntimeError as e:
    print(f"Ordinul a eșuat: {e}")  # Codul 10019 indică fonduri insuficiente
```

Compară marja liberă cu marja estimată pentru volumul dorit.
```python
free_margin = await sugar.get_free_margin()
# Calculează marja estimată pentru ordinul planificat
required_margin = await sugar.calculate_required_margin("EURUSD", requested_volume)
margin_ok = free_margin >= required_margin
```

**3. Piață închisă**
```python
# Ordinul poate fi respins în afara sesiunii de tranzacționare
try:
    ticket = await sugar.buy_market()  # Exemplu de apel la o piață închisă
except RuntimeError as e:
    print(f"Ordinul a eșuat: {e}")  # Codul 10018 indică o piață închisă
```

Verifică programul de tranzacționare sau tratează codul de rezultat.
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "code=10018," in str(e):
        print("Piața este închisă. Ordinul nu a fost executat.")
    else:
        raise
```

---

## Recomandări de utilizare

**Păstrează identificatorul ordinului**
```python
# Păstrează identificatorul ordinului returnat după executare
ticket = await sugar.buy_market(volume=0.1)

# Pentru închidere, folosește identificatorul poziției confirmat din pozițiile deschise
await sugar.close_position(position_ticket)
```

**Etichetează ordinele prin identificatori magic**
```python
# Ordinele primei strategii folosesc identificatorul 1000
ticket1 = await sugar.buy_market(magic=1000)

# Ordinele celei de-a doua strategii folosesc identificatorul 2000
ticket2 = await sugar.buy_market(magic=2000)

# Poți folosi eticheta pentru a identifica ordinele strategiei
```

**Verifică spreadul înainte de trimitere**
```python
# Citește diferența dintre Ask și Bid din aceeași cotație
price = await sugar.get_price_info()
bid, ask = price.bid, price.ask
spread = ask - bid

# Compară spreadul cu pragul configurat
if spread < 0.0005:  # Cinci pips pentru EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Spread peste prag: {spread}")
```

---

## 📚 Vezi și

- [sell_market](sell_market.md) — trimite un ordin de vânzare la piață.
- [buy_limit](buy_limit.md) — plasează un Buy Limit în așteptare.
- [buy_stop](buy_stop.md) — plasează un Buy Stop în așteptare.
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — cumpărare cu SL și TP.
- [close_position](../6.%20Position_Management/close_position.md) — închide o poziție după identificator.

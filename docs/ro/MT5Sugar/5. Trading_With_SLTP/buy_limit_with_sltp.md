# Plasarea unui Buy Limit cu SL și TP (`buy_limit_with_sltp`)

> **Metodă MT5Sugar:** trimite un ordin în așteptare de tip Buy Limit cu nivelurile Stop Loss și Take Profit specificate.

**Informații despre API**

* **Method:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Rezultat:** identificatorul ordinului, ca `int`.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def buy_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Parametri

| Parametru | Tip | Obligatoriu | Valoare implicită | Descriere |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nu | `None` | Simbolul tranzacționat. Dacă lipsește, se folosește simbolul implicit. |
| `volume` | `float` | Nu | `0.01` | Volumul ordinului, în loturi. |
| `price` | `float` | Da, la utilizare | `0.0` | Prețul limită, sub cotația Ask curentă. Transmite un preț valid pentru simbol. |
| `sl` | `Optional[float]` | Nu | `None` | Nivelul Stop Loss, ca preț absolut. |
| `tp` | `Optional[float]` | Nu | `None` | Nivelul Take Profit, ca preț absolut. |
| `sl_pips` | `Optional[float]` | Nu | `None` | Distanța până la Stop Loss, în pips. Dacă este transmisă, are prioritate față de `sl`. |
| `tp_pips` | `Optional[float]` | Nu | `None` | Distanța până la Take Profit, în pips. Dacă este transmisă, are prioritate față de `tp`. |
| `comment` | `str` | Nu | `""` | Comentariul ordinului, vizibil în terminal. |
| `magic` | `int` | Nu | `0` | Identificatorul numeric al strategiei sau al robotului. |

---

## Valoare returnată

| Tip | Descriere |
|------|-------------|
| `int` | Identificatorul ordinului din `result.order`. |

**Excepții:**

- `ValueError` dacă nu ai transmis simbolul și nu există unul implicit.
- `RuntimeError` dacă serverul returnează un cod diferit de `10009`. Verifică starea ordinului înainte de a retrimite cererea.

---

## 🏛️ Comportament

**Ce face metoda:**

- Trimite un ordin Buy Limit la prețul limită indicat.
- Include nivelurile Stop Loss și Take Profit furnizate în cerere.
- Acceptă prețuri absolute și distanțe în pips.
- Calculează nivelurile exprimate în pips față de prețul limită al ordinului.

**Caracteristici:**

- Prețul limită trebuie să fie sub cotația Ask curentă.
- Referința pentru calcul este prețul limită.
- Pentru o cumpărare, SL este sub prețul limită, iar TP peste.
- Conversia folosește `pips × point × 10`. Verifică dacă acest raport corespunde simbolului.
- Un ordin acceptat poate rămâne în așteptare până la executare, anulare sau expirare.

---

## ⚡ Implementare

```
MT5Sugar.buy_limit_with_sltp()
    ↓ dacă ai transmis distanțe în pips, citește
MT5Sugar.get_symbol_info()
    ↓ calculează SL și TP pornind de la prețul limită
    ↓ construiește OrderSendRequest cu SL și TP
MT5Service.place_order()
    ↓ apelează
MT5Account.order_send()
    ↓ trimite cererea gRPC
TradingHelperService.OrderSend()
    ↓ terminalul MT5
```

**Ordinea apelurilor:**

1. MT5Sugar stabilește simbolul și preia prețul limită transmis. Serverul validează cererea.
2. Dacă ai transmis `sl_pips` sau `tp_pips`, MT5Sugar citește valoarea `point` a simbolului.
3. Calculează nivelurile exprimate în pips: `SL = price − sl_pips × point × 10`, `TP = price + tp_pips × point × 10`.
4. Construiește `OrderSendRequest` și completează `stop_loss` și `take_profit` dacă au fost specificate.
5. Trimite cererea prin MT5Service și MT5Account.
6. Implementarea acceptă doar `10009` și returnează identificatorul ordinului. Dacă serverul răspunde cu `10008` (`TRADE_RETCODE_PLACED`), metoda ridică `RuntimeError` chiar dacă ordinul a fost plasat.

**Fișiere relevante**

- MT5Sugar: `src/pymt5/mt5_sugar.py:983`
- MT5Service: `src/pymt5/mt5_service.py:929`
- MT5Account: `package/MetaRpcMT5/helpers/mt5_account.py:1911`

---

## Când se folosește

**Folosește `buy_limit_with_sltp()` când:**

- Vrei să incluzi nivelurile de ieșire în cererea inițială.
- Ai definit nivelurile de preț sau distanțele până la SL și TP.
- Ai nevoie de un apel care să calculeze prețurile nivelurilor exprimate în pips.
- Vrei să plasezi un ordin la un preț limită ales.

**Metode și condiții conexe:**

- Pentru trimiterea ordinului la piață, folosește `buy_market_with_sltp()`.
- După deschiderea unei poziții, nivelurile ei se pot modifica prin `modify_position_sltp()`.
- Dacă prețul nu atinge nivelul limită, ordinul poate rămâne neexecutat.

---

## 🔗 Exemple

### Exemplul 1. Ordin Buy Limit cu distanțe exprimate în pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Exemplu de cotație Ask curentă: 1,0850
    # Plasează ordinul Buy Limit cu nivelurile SL și TP
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # SL la 50 pips sub prețul limită
        tp_pips=100,  # TP la 100 pips peste prețul limită
        comment="Buy Limit cu SL și TP"
    )

    print(f"Ordin Buy Limit nr. {ticket}, la prețul 1.0840")
    print("Niveluri transmise: SL=1.0790, TP=1.0940")
```

### Exemplul 2. Ordin la un nivel de suport

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Nivelul de suport ales în exemplu
    support = 1.0820

    # Plasează Buy Limit la nivelul ales, cu prețuri absolute pentru SL și TP
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL cu 30 pips sub nivelul de intrare
        tp=support + 0.0100,  # TP cu 100 pips peste nivelul de intrare
        comment="Ordin la nivelul de suport"
    )

    print(f"Ordin nr. {ticket}, la nivelul de suport {support}")
```

### Exemplul 3. Grilă de ordine Buy Limit cu SL și TP

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Exemplu de cotație Ask curentă: 1,0850
    # Plasează o grilă de ordine Buy Limit sub cotația Ask
    base_price = 1.0840
    grid_step = 0.0010  # Pas de zece pips pentru EURUSD

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Ordin în grilă {i+1}, la {entry_price}"
        )
        tickets.append(ticket)
        print(f"Ordin în grilă nr. {ticket}, la prețul {entry_price}")

    print(f"Numărul de ordine din grilă: {len(tickets)}")
```

---

## Greșeli frecvente

**1. Calcularea nivelurilor pornind de la cotația curentă**
```python
# Exemplu de calcul față de cotația Ask curentă
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# Pentru distanțe față de intrare, folosește prețul limită de 1,0840
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # Distanță calculată față de Ask
    tp=ask + 0.0100   # Distanță calculată față de Ask
)
```

Exprimă distanțele în pips sau calculează nivelurile pornind de la prețul limită.
```python
entry_price = 1.0840

# Opțiunea 1. Lasă metoda să calculeze nivelurile din pips
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# Opțiunea 2. Calculează nivelurile pornind de la prețul limită
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # Sub prețul limită
    tp=entry_price + 0.0100   # Peste prețul limită
)
```

**2. Preț limită peste cotația Ask**
```python
# Un Buy Limit se plasează sub cotația Ask
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # Peste cotația Ask din exemplu
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(f"Ordinul a eșuat: {e}")  # Serverul poate respinge prețul
```

Alege un preț limită sub cotația Ask și verifică regulile simbolului.
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # Exemplu: 1,0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**3. Inversarea nivelurilor SL și TP**
```python
# Combinație inversată la cumpărare: SL peste intrare și TP sub intrare
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # Peste prețul limită
    tp=1.0830   # Sub prețul limită
)
```

Pentru cumpărare, stabilește SL sub prețul limită și TP peste acesta.
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # Sub prețul limită
    tp=entry + 0.0100   # Peste prețul limită
)
```

---

## Recomandări de utilizare

**Folosește distanțe exprimate în pips**
```python
# Metoda calculează SL și TP pornind de la prețul limită
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # SL calculat: 1,0790
    tp_pips=100,  # TP calculat: 1,0940
    comment="Buy Limit cu distanțe în pips"
)
```

**Plasează ordinul în așteptare la un nivel ales**
```python
# Nivel de suport folosit în exemplu: 1,0820
# Plasează ordinul înainte ca Ask să ajungă la nivel
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Ordin în așteptare la suport"
)
# Ordinul poate fi declanșat dacă Ask coboară la nivelul limită
```

**Verifică ulterior starea ordinului**
```python
# Plasează ordinul în așteptare
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# Caută identificatorul în lista ordinelor în așteptare
orders = await service.get_opened_orders()

pending = any(order.ticket == ticket for order in orders.opened_orders)
if pending:
    print(f"Ordinul nr. {ticket} este încă în așteptare")

# Absența din listă poate avea mai multe cauze.


else:
    print(f"Ordinul nr. {ticket} nu apare în lista ordinelor în așteptare. Verifică istoricul.")
```

---

## 📚 Vezi și

- [sell_limit_with_sltp](sell_limit_with_sltp.md) — Sell Limit cu SL și TP.
- [buy_market_with_sltp](buy_market_with_sltp.md) — cumpărare la piață cu SL și TP.
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) — Buy Limit fără SL și TP.
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — modifică nivelurile unei poziții deschise.

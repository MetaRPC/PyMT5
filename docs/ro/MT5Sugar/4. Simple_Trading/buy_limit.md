# Plasarea unui ordin Buy Limit (`buy_limit`)

> **Metodă MT5Sugar:** trimite un ordin în așteptare de cumpărare la un prag sub cotația Ask curentă.

**Informații despre API**

* **Method:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **Rezultat:** identificatorul ordinului, ca `int`.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def buy_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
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

- Construiește un ordin în așteptare de tip Buy Limit.
- Ordinul se poate declanșa când cotația Ask coboară până la nivelul stabilit.
- Executarea poate modifica o poziție existentă sau deschide una nouă, în funcție de modul contului.
- Ordinul acceptat rămâne în așteptare până la declanșare, anulare sau expirare, după caz.

**Caracteristici:**

- Prețul ordinului trebuie să fie sub cotația Ask curentă.
- Ordinul limită poate fi executat la prețul indicat sau la unul mai favorabil.
- Executarea depinde de lichiditate și de regulile brokerului.
- Metoda transmite prețul limită în cerere.

---

## ⚡ Implementare

```
MT5Sugar.buy_limit()
    ↓ construiește OrderSendRequest
MT5Service.place_order()
    ↓ apelează
MT5Account.order_send()
    ↓ trimite cererea gRPC
TradingHelperService.OrderSend()
    ↓ terminalul MT5
```

**Ordinea apelurilor:**

1. MT5Sugar construiește `OrderSendRequest` de tip `TMT5_ORDER_TYPE_BUY_LIMIT`.
2. MT5Sugar trimite cererea prin `MT5Service.place_order()`.
3. MT5Service transmite cererea către `MT5Account.order_send()`.
4. MT5Account trimite cererea gRPC către terminal.
5. Implementarea acceptă doar codul `10009` (`TRADE_RETCODE_DONE`). Dacă serverul răspunde cu `10008` (`TRADE_RETCODE_PLACED`), metoda ridică `RuntimeError` chiar dacă ordinul a fost plasat.
6. Metoda returnează identificatorul din `result.order`.
7. Pentru a afla dacă ordinul este încă în așteptare sau a fost executat, consultă starea ordinelor și istoricul.

**Fișiere relevante**

- MT5Sugar: `src/pymt5/mt5_sugar.py:658`
- MT5Service: `src/pymt5/mt5_service.py:929`
- MT5Account: `package/MetaRpcMT5/helpers/mt5_account.py:1911`

---

## Când se folosește

**Folosește `buy_limit()` când:**

- Vrei să condiționezi intrarea de un preț sub cotația curentă.
- Vrei să plasezi ordinul înainte ca prețul să atingă nivelul.
- Strategia urmărește o deplasare a prețului în jos până la un prag prestabilit.
- Vrei să trimiți volumul și nivelul declanșator într-o cerere în așteptare.

**Metode și condiții conexe:**

- Pentru un ordin la piață, folosește `buy_market()`.
- Pentru un nivel peste cotația curentă, folosește `buy_stop()`.
- Ordinul poate rămâne în așteptare dacă prețul nu atinge nivelul.

---

## 🔗 Exemple

### Exemplul 1. Plasarea unui Buy Limit

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Exemplu de cotație Ask curentă: 1,0850
    # Plasează Buy Limit la 1,0840, sub cotația Ask
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Cumpărare la 1.0840"
    )

    print(f"Ordin Buy Limit plasat, nr. {ticket}")

# Exemplu de rezultat:
# Ordin Buy Limit plasat, nr. 123456791
```

### Exemplul 2. Grilă de ordine Buy Limit

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Exemplu de preț curent: 1,0850
    # Pregătește ordinele Buy Limit la mai multe niveluri
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Cumpărare în grilă la {price}"
        )
        tickets.append(ticket)
        print(f"Ordin nr. {ticket}, la prețul {price}")

    print(f"Număr total de ordine plasate: {len(tickets)}")
```

### Exemplul 3. Calcularea unui preț limită sub cotația curentă

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Citește cotația Ask
    ask = await sugar.get_ask()

    # Calculează un nivel cu 20 pips sub Ask pentru EURUSD
    symbol_info = await sugar.get_symbol_info("EURUSD")
    point = symbol_info.point

    limit_price = round(ask - 20 * 0.0001, symbol_info.digits)  # Distanță de 20 pips

    # Verifică dacă prețul calculat este pozitiv
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment="Limită cu 20 pips sub Ask"
        )
        print(f"Ordin Buy Limit plasat la {limit_price}")
    else:
        print("Prețul limită calculat este nevalid")
```

---

## Greșeli frecvente

**1. Preț limită peste cotația Ask**
```python
# Un Buy Limit se plasează sub cotația Ask
# Exemplu de cotație Ask: 1,0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Preț peste Ask
except RuntimeError as e:
    print(f"Ordinul a eșuat: {e}")  # Serverul poate respinge prețul
```

Folosește un preț limită sub Ask și respectă regulile simbolului.
```python
ask = await sugar.get_ask()  # Exemplu: 1,0850
limit_price = ask - 0.0010   # Exemplu: 1,0840
ticket = await sugar.buy_limit(price=limit_price)
```

**2. Confundarea prețului cu distanța în pips**
```python
# Parametrul price primește un preț absolut
ticket = await sugar.buy_limit(price=20)  # Aceasta înseamnă prețul 20, nu 20 pips
```

Convertește distanța în unități de preț și calculează nivelul.
```python
# Citește cotația curentă
ask = await sugar.get_ask()  # Exemplu: 1,0850

# Calculează nivelul țintă
target = ask - 0.0020  # Cu 20 pips sub Ask pentru EURUSD

ticket = await sugar.buy_limit(price=target)  # Exemplu: 1,0830
```

---

## Recomandări de utilizare

**Formatează prețul la precizia simbolului**
```python
# Citește numărul de zecimale al simbolului
symbol_info = await sugar.get_symbol_info("EURUSD")
digits = symbol_info.digits

# Rotunjește prețul limită la precizia simbolului
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**Urmărește ordinele în așteptare**
```python
# Plasează ordinul limită
ticket = await sugar.buy_limit(price=1.0840)

# Verifică dacă identificatorul apare în lista ordinelor în așteptare
orders = await service.get_opened_orders()

for order in orders.opened_orders:
    if order.ticket == ticket:
        print(f"Ordinul nr. {ticket} este încă în așteptare")
        break
else:
    print(f"Ordinul nr. {ticket} nu apare în lista ordinelor în așteptare. Verifică istoricul.")
```

**Asociază un Stop Loss unei poziții confirmate**
```python
# Plasează ordinul limită
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# Verifică istoricul ordinului înainte de a căuta poziția rezultată
# Folosește identificatorul confirmat al poziției, disponibil în position_ticket
try:
    await sugar.modify_position_sltp(
        ticket=position_ticket,
        sl=1.0820  # Nivelul Stop Loss din exemplu
    )
except ValueError:
    print("Poziția nu a putut fi identificată")
```

---

## 📚 Vezi și

- [sell_limit](sell_limit.md) — plasează un Sell Limit în așteptare.
- [buy_stop](buy_stop.md) — plasează un Buy Stop în așteptare.
- [buy_market](buy_market.md) — trimite un ordin de cumpărare la piață.
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) — Buy Limit cu SL și TP.

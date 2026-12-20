# Plasarea unui ordin Buy Stop (`buy_stop`)

> **Metodă MT5Sugar:** trimite un ordin în așteptare de cumpărare la un prag peste cotația Ask curentă.

**Informații despre API**

* **Method:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **Rezultat:** identificatorul ordinului, ca `int`.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def buy_stop(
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
| `price` | `float` | Da, la utilizare | `0.0` | Prețul de declanșare, peste cotația Ask curentă. Transmite un preț valid pentru simbol. |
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

- Construiește un ordin în așteptare de tip Buy Stop.
- Ordinul se poate declanșa când cotația Ask urcă până la nivelul stabilit.
- Executarea poate modifica o poziție existentă sau deschide una nouă, în funcție de modul contului.
- Ordinul acceptat rămâne în așteptare până la declanșare, anulare sau expirare, după caz.

**Caracteristici:**

- Prețul ordinului trebuie să fie peste cotația Ask curentă.
- Ordinul este declanșat la atingerea pragului superior.
- Executarea la piață după declanșare poate avea loc la un preț diferit de prag.
- Ordinul transmite nivelul de declanșare, fără niveluri SL sau TP.

---

## ⚡ Implementare

```
MT5Sugar.buy_stop()
    ↓ construiește OrderSendRequest
MT5Service.place_order()
    ↓ apelează
MT5Account.order_send()
    ↓ trimite cererea gRPC
TradingHelperService.OrderSend()
    ↓ terminalul MT5
```

**Ordinea apelurilor:**

1. MT5Sugar construiește `OrderSendRequest` de tip `TMT5_ORDER_TYPE_BUY_STOP`.
2. MT5Sugar trimite cererea prin `MT5Service.place_order()`.
3. MT5Service transmite cererea către `MT5Account.order_send()`.
4. MT5Account trimite cererea gRPC către terminal.
5. Implementarea acceptă doar codul `10009` (`TRADE_RETCODE_DONE`). Dacă serverul răspunde cu `10008` (`TRADE_RETCODE_PLACED`), metoda ridică `RuntimeError` chiar dacă ordinul a fost plasat.
6. Metoda returnează identificatorul din `result.order`.
7. Pentru a afla dacă ordinul este încă în așteptare sau a fost executat, consultă starea ordinelor și istoricul.

**Fișiere relevante**

- MT5Sugar: `src/pymt5/mt5_sugar.py:738`
- MT5Service: `src/pymt5/mt5_service.py:929`
- MT5Account: `package/MetaRpcMT5/helpers/mt5_account.py:1911`

---

## Când se folosește

**Folosește `buy_stop()` când:**

- Vrei să condiționezi intrarea de un preț peste cotația curentă.
- Vrei să plasezi ordinul înainte ca prețul să atingă nivelul.
- Strategia urmărește o deplasare a prețului în sus până la un prag prestabilit.
- Vrei să trimiți volumul și nivelul declanșator într-o cerere în așteptare.

**Metode și condiții conexe:**

- Pentru un ordin la piață, folosește `buy_market()`.
- Pentru un nivel sub cotația curentă, folosește `buy_limit()`.
- Ordinul poate rămâne în așteptare dacă prețul nu atinge nivelul.
- Atingerea pragului nu garantează continuarea mișcării.

---

## 🔗 Exemple

### Exemplul 1. Ordin Buy Stop dincolo de un nivel de rezistență

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Exemplu de cotație Ask curentă: 1,0850
    # Nivelul de rezistență din exemplu: 1,0870
    # Plasează Buy Stop peste nivelul ales
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Cumpărare la depășirea nivelului 1.0875"
    )

    print(f"Ordin Buy Stop plasat, nr. {ticket}")

# Exemplu de rezultat:
# Ordin Buy Stop plasat, nr. 123456793
```

### Exemplul 2. Ordine la mai multe niveluri de rezistență

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Exemplu de cotație curentă: 1,0850
    # Nivelurile de rezistență urmărite în exemplu
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # Plasează un Buy Stop la o distanță de fiecare nivel
        stop_price = resistance + 0.0005  # Cu cinci pips peste nivel

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Prag de cumpărare pentru nivelul {resistance}"
        )
        tickets.append(ticket)
        print(f"Ordin Buy Stop la {stop_price}, nr. {ticket}")

    print(f"Număr total de ordine plasate: {len(tickets)}")
```

### Exemplul 3. Ordin Buy Stop la o distanță față de cotația curentă

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Citește cotația Ask curentă
    ask = await sugar.get_ask()

    # Calculează nivelul la 20 pips peste cotația Ask, pentru EURUSD
    # Acesta este pragul de declanșare al ordinului
    symbol_info = await sugar.get_symbol_info("EURUSD")
    digits = symbol_info.digits

    stop_price = round(ask + 20 * 0.0001, digits)  # Distanță de 20 pips

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Ordin de cumpărare la pragul ales"
    )

    print(f"Pragul ordinului Buy Stop: {stop_price}")
    print(f"Identificatorul ordinului: {ticket}")
```

---

## Greșeli frecvente

**1. Prag de declanșare sub cotația Ask**
```python
# Un Buy Stop se plasează peste cotația Ask
# Exemplu de cotație Ask: 1,0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # Preț sub Ask
except RuntimeError as e:
    print(f"Ordinul a eșuat: {e}")  # Serverul poate respinge prețul
```

Alege un prag peste cotația Ask curentă, conform regulilor simbolului.
```python
ask = await sugar.get_ask()  # Exemplu: 1,0850
stop_price = ask + 0.0020    # Exemplu: 1,0870
ticket = await sugar.buy_stop(price=stop_price)
```

**2. Confundarea ordinelor Buy Stop și Buy Limit**
```python
# Ordinul limită de cumpărare se plasează sub cotația Ask
# Ordinul stop de cumpărare se plasează peste cotația Ask

# Exemplu de cotație curentă: 1,0850

# Ordinul limită folosește nivelul 1,0840
buy_limit = await sugar.buy_limit(price=1.0840)

# Ordinul stop folosește nivelul 1,0870
buy_stop = await sugar.buy_stop(price=1.0870)
```

**3. Presupunerea că mișcarea continuă după declanșare**
```python
# Prețul poate atinge pragul și își poate schimba direcția
# Ordinul se declanșează la 1,0870, apoi cotația revine către 1,0850
# O revenire nefavorabilă poate produce o pierdere

# Ordin stop cu nivelul de declanșare la 1,0870
ticket = await sugar.buy_stop(price=1.0870)
# Cotația atinge 1,0871 și declanșează ordinul
# Cotația revine apoi la 1,0850
```

Poți stabili o distanță suplimentară față de nivel. Riscul de revenire rămâne.
```python
# Exemplu de distanță suplimentară față de nivelul de rezistență
resistance = 1.0870
buffer = 0.0005  # Distanță suplimentară de cinci pips

stop_price = resistance + buffer  # Nivel rezultat: 1,0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## Recomandări de utilizare

**Planifică nivelul Stop Loss**
```python
# Calculează pragul Buy Stop și nivelul Stop Loss dorit
stop_price = 1.0870
stop_loss = 1.0850  # La 20 pips sub pragul ordinului

# Plasează ordinul în așteptare
ticket = await sugar.buy_stop(price=stop_price)

# Verifică dacă ordinul s-a executat și identifică poziția asociată
# Folosește identificatorul confirmat al poziției pentru a adăuga Stop Loss
```

**Folosește maximul din ziua anterioară**
```python
# Citește sau configurează maximul din ziua anterioară
yesterday_high = 1.0865

# Plasează Buy Stop cu cinci pips peste maxim
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Peste maximul zilei anterioare"
)
```

---

## 📚 Vezi și

- [sell_stop](sell_stop.md) — plasează un Sell Stop în așteptare.
- [buy_limit](buy_limit.md) — plasează un Buy Limit în așteptare.
- [buy_market](buy_market.md) — trimite un ordin de cumpărare la piață.

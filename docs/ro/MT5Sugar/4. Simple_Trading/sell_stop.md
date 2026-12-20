# Plasarea unui ordin Sell Stop (`sell_stop`)

> **Metodă MT5Sugar:** trimite un ordin în așteptare de vânzare la un prag sub cotația Bid curentă.

**Informații despre API**

* **Method:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **Rezultat:** identificatorul ordinului, ca `int`.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def sell_stop(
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
| `price` | `float` | Da, la utilizare | `0.0` | Prețul de declanșare, sub cotația Bid curentă. Transmite un preț valid pentru simbol. |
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

- Construiește un ordin în așteptare de tip Sell Stop.
- Ordinul se poate declanșa când cotația Bid coboară până la nivelul stabilit.
- Executarea poate modifica o poziție existentă sau deschide una nouă, în funcție de modul contului.
- Ordinul acceptat rămâne în așteptare până la declanșare, anulare sau expirare, după caz.

**Caracteristici:**

- Prețul ordinului trebuie să fie sub cotația Bid curentă.
- Ordinul este declanșat la atingerea pragului inferior.
- Executarea la piață după declanșare poate avea loc la un preț diferit de prag.
- Ordinul transmite nivelul de declanșare, fără niveluri SL sau TP.

---

## ⚡ Implementare

```
MT5Sugar.sell_stop()
    ↓ construiește OrderSendRequest
MT5Service.place_order()
    ↓ apelează
MT5Account.order_send()
    ↓ trimite cererea gRPC
TradingHelperService.OrderSend()
    ↓ terminalul MT5
```

**Ordinea apelurilor:**

1. MT5Sugar construiește `OrderSendRequest` de tip `TMT5_ORDER_TYPE_SELL_STOP`.
2. MT5Sugar trimite cererea prin `MT5Service.place_order()`.
3. MT5Service transmite cererea către `MT5Account.order_send()`.
4. MT5Account trimite cererea gRPC către terminal.
5. Implementarea acceptă doar codul `10009` (`TRADE_RETCODE_DONE`). Dacă serverul răspunde cu `10008` (`TRADE_RETCODE_PLACED`), metoda ridică `RuntimeError` chiar dacă ordinul a fost plasat.
6. Metoda returnează identificatorul din `result.order`.
7. Pentru a afla dacă ordinul este încă în așteptare sau a fost executat, consultă starea ordinelor și istoricul.

**Fișiere relevante**

- MT5Sugar: `src/pymt5/mt5_sugar.py:778`
- MT5Service: `src/pymt5/mt5_service.py:929`
- MT5Account: `package/MetaRpcMT5/helpers/mt5_account.py:1911`

---

## Când se folosește

**Folosește `sell_stop()` când:**

- Vrei să condiționezi intrarea de un preț sub cotația curentă.
- Vrei să plasezi ordinul înainte ca prețul să atingă nivelul.
- Strategia urmărește o deplasare a prețului în jos până la un prag prestabilit.
- Vrei să trimiți volumul și nivelul declanșator într-o cerere în așteptare.

**Metode și condiții conexe:**

- Pentru un ordin la piață, folosește `sell_market()`.
- Pentru un nivel peste cotația curentă, folosește `sell_limit()`.
- Ordinul poate rămâne în așteptare dacă prețul nu atinge nivelul.
- Atingerea pragului nu garantează continuarea mișcării.

---

## 🔗 Exemple

### Exemplul 1. Ordin Sell Stop dincolo de un nivel de suport

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Exemplu de cotație Bid curentă: 1,0850
    # Nivelul de suport din exemplu: 1,0830
    # Plasează Sell Stop sub nivelul ales
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Vânzare la depășirea nivelului 1.0825"
    )

    print(f"Ordin Sell Stop plasat, nr. {ticket}")

# Exemplu de rezultat:
# Ordin Sell Stop plasat, nr. 123456794
```

### Exemplul 2. Ordine la mai multe niveluri de suport

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Exemplu de cotație curentă: 1,0850
    # Nivelurile de suport urmărite în exemplu
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # Plasează un Sell Stop la o distanță de fiecare nivel
        stop_price = support - 0.0005  # Cu cinci pips sub nivel

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Prag de vânzare pentru nivelul {support}"
        )
        tickets.append(ticket)
        print(f"Ordin Sell Stop la {stop_price}, nr. {ticket}")

    print(f"Număr total de ordine plasate: {len(tickets)}")
```

### Exemplul 3. Ordin Sell Stop la o distanță față de cotația curentă

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Citește cotația Bid curentă
    bid = await sugar.get_bid()

    # Calculează nivelul la 20 pips sub cotația Bid, pentru EURUSD
    # Acesta este pragul de declanșare al ordinului
    symbol_info = await sugar.get_symbol_info("EURUSD")
    digits = symbol_info.digits

    stop_price = round(bid - 20 * 0.0001, digits)  # Distanță de 20 pips

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Ordin de vânzare la pragul ales"
    )

    print(f"Pragul ordinului Sell Stop: {stop_price}")
    print(f"Identificatorul ordinului: {ticket}")
```

---

## Greșeli frecvente

**1. Prag de declanșare peste cotația Bid**
```python
# Un Sell Stop se plasează sub cotația Bid
# Exemplu de cotație Bid: 1,0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # Preț peste Bid
except RuntimeError as e:
    print(f"Ordinul a eșuat: {e}")  # Serverul poate respinge prețul
```

Alege un prag sub cotația Bid curentă, conform regulilor simbolului.
```python
bid = await sugar.get_bid()  # Exemplu: 1,0850
stop_price = bid - 0.0020    # Exemplu: 1,0830
ticket = await sugar.sell_stop(price=stop_price)
```

**2. Confundarea ordinelor Sell Stop și Sell Limit**
```python
# Ordinul limită de vânzare se plasează peste cotația Bid
# Ordinul stop de vânzare se plasează sub cotația Bid

# Exemplu de cotație curentă: 1,0850

# Ordinul limită folosește nivelul 1,0870
sell_limit = await sugar.sell_limit(price=1.0870)

# Ordinul stop folosește nivelul 1,0830
sell_stop = await sugar.sell_stop(price=1.0830)
```

**3. Presupunerea că mișcarea continuă după declanșare**
```python
# Prețul poate atinge pragul și își poate schimba direcția
# Ordinul se declanșează la 1,0830, apoi cotația revine către 1,0850
# O revenire nefavorabilă poate produce o pierdere

# Ordin stop cu nivelul de declanșare la 1,0830
ticket = await sugar.sell_stop(price=1.0830)
# Cotația atinge 1,0829 și declanșează ordinul
# Cotația revine apoi la 1,0850
```

Poți stabili o distanță suplimentară față de nivel. Riscul de revenire rămâne.
```python
# Exemplu de distanță suplimentară față de nivelul de suport
support = 1.0830
buffer = 0.0005  # Distanță suplimentară de cinci pips

stop_price = support - buffer  # Nivel rezultat: 1,0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## Recomandări de utilizare

**Folosește minimul din ziua anterioară**
```python
# Citește sau configurează minimul din ziua anterioară
yesterday_low = 1.0835

# Plasează Sell Stop cu cinci pips sub minim
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Sub minimul zilei anterioare"
)
```

**Compară niveluri de suport din mai multe intervale**
```python
# Niveluri de suport pentru intervale de analiză diferite
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# În acest exemplu, alege nivelul cel mai jos
main_support = min(h4_support, h1_support, m15_support)

# Plasează ordinul sub nivelul ales
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Sub nivelurile de suport urmărite"
)
```

---

## 📚 Vezi și

- [buy_stop](buy_stop.md) — plasează un Buy Stop în așteptare.
- [sell_limit](sell_limit.md) — plasează un Sell Limit în așteptare.
- [sell_market](sell_market.md) — trimite un ordin de vânzare la piață.


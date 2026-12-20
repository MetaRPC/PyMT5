# Plasarea unui ordin Sell Limit (`sell_limit`)

> **Metodă MT5Sugar:** trimite un ordin în așteptare de vânzare la un prag peste cotația Bid curentă.

**Informații despre API**

* **Method:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **Rezultat:** identificatorul ordinului, ca `int`.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def sell_limit(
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
| `price` | `float` | Da, la utilizare | `0.0` | Prețul limită, peste cotația Bid curentă. Transmite un preț valid pentru simbol. |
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

- Construiește un ordin în așteptare de tip Sell Limit.
- Ordinul se poate declanșa când cotația Bid urcă până la nivelul stabilit.
- Executarea poate modifica o poziție existentă sau deschide una nouă, în funcție de modul contului.
- Ordinul acceptat rămâne în așteptare până la declanșare, anulare sau expirare, după caz.

**Caracteristici:**

- Prețul ordinului trebuie să fie peste cotația Bid curentă.
- Ordinul limită poate fi executat la prețul indicat sau la unul mai favorabil.
- Executarea depinde de lichiditate și de regulile brokerului.
- Metoda transmite prețul limită în cerere.

---

## ⚡ Implementare

```
MT5Sugar.sell_limit()
    ↓ construiește OrderSendRequest
MT5Service.place_order()
    ↓ apelează
MT5Account.order_send()
    ↓ trimite cererea gRPC
TradingHelperService.OrderSend()
    ↓ terminalul MT5
```

**Ordinea apelurilor:**

1. MT5Sugar construiește `OrderSendRequest` de tip `TMT5_ORDER_TYPE_SELL_LIMIT`.
2. MT5Sugar trimite cererea prin `MT5Service.place_order()`.
3. MT5Service transmite cererea către `MT5Account.order_send()`.
4. MT5Account trimite cererea gRPC către terminal.
5. Implementarea acceptă doar codul `10009` (`TRADE_RETCODE_DONE`). Dacă serverul răspunde cu `10008` (`TRADE_RETCODE_PLACED`), metoda ridică `RuntimeError` chiar dacă ordinul a fost plasat.
6. Metoda returnează identificatorul din `result.order`.
7. Pentru a afla dacă ordinul este încă în așteptare sau a fost executat, consultă starea ordinelor și istoricul.

**Fișiere relevante**

- MT5Sugar: `src/pymt5/mt5_sugar.py:698`
- MT5Service: `src/pymt5/mt5_service.py:929`
- MT5Account: `package/MetaRpcMT5/helpers/mt5_account.py:1911`

---

## Când se folosește

**Folosește `sell_limit()` când:**

- Vrei să condiționezi intrarea de un preț peste cotația curentă.
- Vrei să plasezi ordinul înainte ca prețul să atingă nivelul.
- Strategia urmărește o deplasare a prețului în sus până la un prag prestabilit.
- Vrei să trimiți volumul și nivelul declanșator într-o cerere în așteptare.

**Metode și condiții conexe:**

- Pentru un ordin la piață, folosește `sell_market()`.
- Pentru un nivel sub cotația curentă, folosește `sell_stop()`.
- Ordinul poate rămâne în așteptare dacă prețul nu atinge nivelul.

---

## 🔗 Exemple

### Exemplul 1. Plasarea unui Sell Limit

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Exemplu de cotație Bid curentă: 1,0850
    # Plasează Sell Limit la 1,0860, peste cotația Bid
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Vânzare la 1.0860"
    )

    print(f"Ordin Sell Limit plasat, nr. {ticket}")

# Exemplu de rezultat:
# Ordin Sell Limit plasat, nr. 123456792
```

### Exemplul 2. Ordine Sell Limit la mai multe niveluri

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Citește cotația de referință pentru grila de vânzare
    bid = await sugar.get_bid()
    print(f"Preț Bid de referință: {bid}")

    # Pregătește ordine de vânzare la trei niveluri
    # Efectul asupra pozițiilor existente depinde de modul contului
    symbol_info = await sugar.get_symbol_info("EURUSD")

    targets = [
        (0.1, round(bid + 0.0030, symbol_info.digits)),  # Cu 30 pips peste Bid
        (0.1, round(bid + 0.0050, symbol_info.digits)),  # Cu 50 pips peste Bid
        (0.1, round(bid + 0.0100, symbol_info.digits))   # Cu 100 pips peste Bid
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"Vânzare la {price}"
        )
        print(f"Ordin Sell Limit nr. {ticket}, la prețul {price}")
```

### Exemplul 3. Ordin de vânzare la un nivel de rezistență

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

  # Nivelul de rezistență ales
    resistance = 1.0900

    # Citește cotația Bid
    bid = await sugar.get_bid()

    # Plasează ordinul dacă Bid este încă sub nivelul ales
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Vânzare la rezistență"
        )
        print(f"Ordin Sell Limit la {resistance}, nr. {ticket}")

        # Calculează distanța până la nivelul ales
        pips_away = (resistance - bid) / 0.0001
        print(f"Distanță până la rezistență: {pips_away:.1f} pips")
    else:
        print("Cotația Bid a atins sau a depășit nivelul de rezistență")
```

---

## Greșeli frecvente

**1. Preț limită sub cotația Bid**
```python
# Un Sell Limit se plasează peste cotația Bid
# Exemplu de cotație Bid: 1,0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Preț sub Bid
except RuntimeError as e:
    print(f"Ordinul a eșuat: {e}")  # Serverul poate respinge prețul
```

Folosește un preț limită peste Bid și respectă regulile simbolului.
```python
bid = await sugar.get_bid()  # Exemplu: 1,0850
limit_price = bid + 0.0010   # Exemplu: 1,0860
ticket = await sugar.sell_limit(price=limit_price)
```

**2. Confundarea unui Sell Limit cu închiderea unei poziții de cumpărare**
```python
# Un ordin de cumpărare returnează identificatorul ordinului
buy_ticket = await sugar.buy_market()

# Sell Limit creează o cerere separată de vânzare în așteptare
# Efectul la executare depinde de modul contului
sell_ticket = await sugar.sell_limit(price=1.0870)

# Pentru a închide o poziție anume, folosește identificatorul poziției
await sugar.close_position(buy_position_ticket)
```

**3. Plasarea la un nivel îndepărtat de cotația curentă**
```python
# Ordinul poate rămâne neexecutat dacă prețul nu ajunge la nivel
bid = await sugar.get_bid()  # Exemplu: 1,0850

# În acest exemplu, nivelul este la 500 pips peste Bid
ticket = await sugar.sell_limit(price=bid + 0.0500)  # Exemplu: 1,1350
# Ordinul rămâne în așteptare până la executare, anulare sau expirare
```

Alege nivelul în funcție de strategia aplicației.
```python
bid = await sugar.get_bid()

# Exemplu de nivel mai apropiat de cotație
realistic_target = bid + 0.0030  # Cu 30 pips peste Bid
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## Recomandări de utilizare

**Construiește o grilă de vânzare**
```python
# Plasează mai multe ordine Sell Limit peste cotația curentă
bid = await sugar.get_bid()

# Creează niveluri din zece în zece pips
for i in range(1, 6):
    price = bid + (i * 0.0010)  # Distanțele în pips: 10, 20, 30, 40 și 50
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Vânzare în grilă, nivelul {i}"
    )
    print(f"Nivelul {i} al grilei: {price}")
```

**Folosește niveluri de rezistență**
```python
# Niveluri de rezistență folosite în exemplu
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# Plasează un Sell Limit la primul nivel aflat peste Bid
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Rezistență la {level}"
        )
        print(f"Ordin plasat la nivelul de rezistență {level}")
        break
```

---

## 📚 Vezi și

- [buy_limit](buy_limit.md) — plasează un Buy Limit în așteptare.
- [sell_stop](sell_stop.md) — plasează un Sell Stop în așteptare.
- [sell_market](sell_market.md) — trimite un ordin de vânzare la piață.
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) — Sell Limit cu SL și TP.

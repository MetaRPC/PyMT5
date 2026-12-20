# Ordin de vânzare la piață cu SL și TP (`sell_market_with_sltp`)

> **Metodă MT5Sugar:** trimite un ordin de vânzare la piață cu nivelurile Stop Loss și Take Profit specificate.

**Informații despre API**

* **Method:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Rezultat:** identificatorul ordinului, ca `int`.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def sell_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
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

- Trimite un ordin de vânzare la piață, cu prețul Bid citit înainte de trimitere.
- Include nivelurile Stop Loss și Take Profit furnizate în cerere.
- Acceptă prețuri absolute și distanțe în pips.
- Calculează nivelurile exprimate în pips față de cotația folosită în cerere.

**Caracteristici:**

- Pentru o vânzare, SL se stabilește peste nivelul de referință, iar TP sub.
- Poți alege separat, pentru fiecare nivel, un preț absolut sau o distanță în pips.
- Implementarea convertește distanța prin `pips × point × 10`.
- Dacă folosești pips, metoda citește valoarea `point` din proprietățile simbolului.
- Cererea include o abatere admisă de zece puncte. Conversia presupune că un pip are zece puncte.

---

## ⚡ Implementare

```
MT5Sugar.sell_market_with_sltp()
    ↓ citește cotația
MT5Service.get_symbol_tick()
    ↓ dacă ai transmis distanțe în pips, citește
MT5Sugar.get_symbol_info()
    ↓ calculează nivelurile SL și TP
    ↓ construiește OrderSendRequest cu SL și TP
MT5Service.place_order()
    ↓ apelează
MT5Account.order_send()
    ↓ trimite cererea gRPC
TradingHelperService.OrderSend()
    ↓ terminalul MT5
```

**Ordinea apelurilor:**

1. MT5Sugar citește prețul Bid din ultimul tick disponibil.
2. Dacă ai transmis `sl_pips` sau `tp_pips`, MT5Sugar citește valoarea `point` a simbolului.
3. Calculează nivelurile exprimate în pips: `SL = bid + sl_pips × point × 10`, `TP = bid − tp_pips × point × 10`.
4. Construiește `OrderSendRequest` și completează `stop_loss` și `take_profit` dacă au fost specificate.
5. Trimite cererea prin MT5Service și MT5Account.
6. Dacă serverul confirmă execuția cu `10009`, returnează identificatorul ordinului.

**Fișiere relevante**

- MT5Sugar: `src/pymt5/mt5_sugar.py:902`
- MT5Service: `src/pymt5/mt5_service.py:929`
- MT5Account: `package/MetaRpcMT5/helpers/mt5_account.py:1911`

---

## Când se folosește

**Folosește `sell_market_with_sltp()` când:**

- Vrei să incluzi nivelurile de ieșire în cererea inițială.
- Ai definit nivelurile de preț sau distanțele până la SL și TP.
- Ai nevoie de un apel care să calculeze prețurile nivelurilor exprimate în pips.
- Intenționezi să trimiți ordinul la piață.

**Metode și condiții conexe:**

- Pentru un ordin la piață fără niveluri de ieșire, folosește `sell_market()`.
- După deschiderea unei poziții, nivelurile ei se pot modifica prin `modify_position_sltp()`.
- Pentru a aplica reguli de risc, verifică nivelurile și condițiile de executare ale simbolului.

---

## 🔗 Exemple

### Exemplul 1. Distanțe exprimate în pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Trimite ordinul cu SL la 50 pips și TP la 100 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss la 50 pips peste cotația Bid de referință
        tp_pips=100,  # Take Profit la 100 pips sub cotația Bid de referință
        comment="Raport al distanțelor 1:2"
    )

    print(f"Identificatorul ordinului de vânzare: {ticket}")
    print("SL: 50 pips, TP: 100 pips (raport al distanțelor 1:2)")

# Exemplu de rezultat:
# Identificatorul ordinului de vânzare: 123456796
# SL: 50 pips, TP: 100 pips (raport al distanțelor 1:2)
```

### Exemplul 2. Niveluri exprimate ca prețuri absolute

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Citește cotația Bid înainte de trimitere
    bid = await sugar.get_bid()  # 1.0850

    # Trimite ordinul de vânzare cu nivelurile SL și TP specificate
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss peste cotația Bid de referință
        tp=1.0750,  # Take Profit sub cotația Bid de referință
        comment="Niveluri de rezistență și suport"
    )

    print(f"Bid înainte de trimitere: {bid}. Ordin nr. {ticket}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### Exemplul 3. Ordin de vânzare cu distanțe SL și TP diferite

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Citește cotația Bid înainte de trimitere
    bid = await sugar.get_bid()

    # Trimite ordinul cu un raport al distanțelor de 1:3
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # Distanța până la Stop Loss
        tp_pips=120,  # De trei ori distanța până la SL
        comment="Vânzare cu distanțe SL și TP de 1:3"
    )

    print(f"Ordin de vânzare nr. {ticket}. Bid înainte de trimitere: {bid}")
    print("Raportul distanțelor SL și TP: 1:3")

    # Citește rezultatul nerealizat la nivel de cont
    floating_profit = await sugar.get_floating_profit()
    print(f"Rezultatul nerealizat al contului: ${floating_profit:.2f}")
```

---

## Greșeli frecvente

**1. Inversarea nivelurilor SL și TP la vânzare**
```python
# Exemplu de niveluri inversate: SL sub Bid și TP peste Bid
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # Sub cotația de referință
    tp=1.0900   # Peste cotația de referință
)
# Serverul poate respinge combinația de niveluri
```

Pentru vânzare, stabilește SL peste nivelul de referință și TP sub acesta.
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Cu 50 pips peste Bid în acest exemplu
    tp=1.0750   # Cu 100 pips sub Bid în acest exemplu
)
```

**2. Confundarea direcției nivelurilor la cumpărare și la vânzare**
```python
# La cumpărare, SL este sub nivelul de referință și TP peste acesta
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # Cu 50 pips sub cotația Ask
    tp_pips=100  # Cu 100 pips peste cotația Ask
)

# La vânzare, SL este peste nivelul de referință și TP sub acesta
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # Cu 50 pips peste cotația Bid
    tp_pips=100  # Cu 100 pips sub cotația Bid
)
```

**3. Refolosirea acelorași prețuri absolute după o schimbare a cotației**
```python
# Distanțele până la nivelurile absolute se schimbă odată cu prețul
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# Mai târziu, cotația Bid ajunge la 1,0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Acum la 100 pips peste Bid
    tp=1.0750   # Acum la 50 pips sub Bid
)
```

Folosește distanțe în pips când strategia le raportează la cotația de la fiecare apel.
```python
# Nivelurile se calculează față de Bid citit la primul apel
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# Apelul ulterior folosește o nouă cotație Bid
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## Recomandări de utilizare

**Compară două cotații înainte de trimitere**
```python
import asyncio

# Citește cotația Bid inițială
initial_bid = await sugar.get_bid()  # 1.0850

# Așteaptă 60 de secunde înainte de a reciti cotația
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# În acest exemplu, ordinul se trimite dacă Bid a coborât
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Vânzare după scăderea cotației Bid"
    )
```

**Folosește un nivel de rezistență ca reper pentru SL și TP**
```python
# Nivelul de rezistență folosit în exemplu
resistance = 1.0900
bid = await sugar.get_bid()

# Trimite ordinul doar în apropierea nivelului ales
if abs(bid - resistance) < 0.0010:  # Distanță mai mică de zece pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL cu zece pips peste nivel
        tp=resistance - 0.0100,  # TP cu 100 pips sub nivel
        comment="Vânzare în apropierea rezistenței"
    )
```

**Trimite ordine distincte cu ținte diferite**
```python
# Trimite ordine de vânzare cu distanțe TP diferite
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # Distanțe TP de 50, 75 și 100 pips

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"TP la {tp_pips} pips"
    )
    tickets.append(ticket)

print(f"Ordine de vânzare executate: {len(tickets)}")
```

---

## 📚 Vezi și

- [buy_market_with_sltp](buy_market_with_sltp.md) — cumpărare la piață cu SL și TP.
- [sell_limit_with_sltp](sell_limit_with_sltp.md) — Sell Limit cu SL și TP.
- [sell_market](../4.%20Simple_Trading/sell_market.md) — vânzare la piață fără SL și TP.
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — modifică nivelurile unei poziții deschise.

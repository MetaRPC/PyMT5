# Plasarea unui Sell Limit cu SL și TP (`sell_limit_with_sltp`)

> **Metodă MT5Sugar:** trimite un ordin în așteptare de tip Sell Limit cu nivelurile Stop Loss și Take Profit specificate.

**Informații despre API**

* **Method:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Rezultat:** identificatorul ordinului, ca `int`.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def sell_limit_with_sltp(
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
| `price` | `float` | Da, la utilizare | `0.0` | Prețul limită, peste cotația Bid curentă. Transmite un preț valid pentru simbol. |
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

- Trimite un ordin Sell Limit la prețul limită indicat.
- Include nivelurile Stop Loss și Take Profit furnizate în cerere.
- Acceptă prețuri absolute și distanțe în pips.
- Calculează nivelurile exprimate în pips față de prețul limită al ordinului.

**Caracteristici:**

- Prețul limită trebuie să fie peste cotația Bid curentă.
- Referința pentru calcul este prețul limită.
- Pentru o vânzare, SL este peste prețul limită, iar TP sub.
- Conversia folosește `pips × point × 10`. Verifică dacă acest raport corespunde simbolului.
- Un ordin acceptat poate rămâne în așteptare până la executare, anulare sau expirare.

---

## ⚡ Implementare

```
MT5Sugar.sell_limit_with_sltp()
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
3. Calculează nivelurile exprimate în pips: `SL = price + sl_pips × point × 10`, `TP = price − tp_pips × point × 10`.
4. Construiește `OrderSendRequest` și completează `stop_loss` și `take_profit` dacă au fost specificate.
5. Trimite cererea prin MT5Service și MT5Account.
6. Implementarea acceptă doar `10009` și returnează identificatorul ordinului. Dacă serverul răspunde cu `10008` (`TRADE_RETCODE_PLACED`), metoda ridică `RuntimeError` chiar dacă ordinul a fost plasat.

**Fișiere relevante**

- MT5Sugar: `src/pymt5/mt5_sugar.py:1058`
- MT5Service: `src/pymt5/mt5_service.py:929`
- MT5Account: `package/MetaRpcMT5/helpers/mt5_account.py:1911`

---

## Când se folosește

**Folosește `sell_limit_with_sltp()` când:**

- Vrei să incluzi nivelurile de ieșire în cererea inițială.
- Ai definit nivelurile de preț sau distanțele până la SL și TP.
- Ai nevoie de un apel care să calculeze prețurile nivelurilor exprimate în pips.
- Vrei să plasezi un ordin la un preț limită ales.

**Metode și condiții conexe:**

- Pentru trimiterea ordinului la piață, folosește `sell_market_with_sltp()`.
- După deschiderea unei poziții, nivelurile ei se pot modifica prin `modify_position_sltp()`.
- Dacă prețul nu atinge nivelul limită, ordinul poate rămâne neexecutat.

---

## 🔗 Exemple

### Exemplul 1. Ordin Sell Limit cu distanțe exprimate în pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Exemplu de cotație Bid curentă: 1,0850
    # Plasează ordinul Sell Limit cu nivelurile SL și TP
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # SL la 50 pips peste prețul limită
        tp_pips=100,  # TP la 100 pips sub prețul limită
        comment="Sell Limit cu SL și TP"
    )

    print(f"Ordin Sell Limit nr. {ticket}, la prețul 1.0870")
    print("Niveluri transmise: SL=1.0920, TP=1.0770")
```

### Exemplul 2. Ordin la un nivel de rezistență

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

    # Nivelul de rezistență ales în exemplu
    resistance = 1.0900

    # Plasează Sell Limit la nivelul ales, cu prețuri absolute pentru SL și TP
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL cu 30 pips peste nivelul de intrare
        tp=resistance - 0.0100,  # TP cu 100 pips sub nivelul de intrare
        comment="Ordin la nivelul de rezistență"
    )

    print(f"Ordin nr. {ticket}, la nivelul de rezistență {resistance}")
```

### Exemplul 3. Ordine Sell Limit la mai multe niveluri

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Citește cotația Bid pentru a calcula nivelurile ordinelor
    bid = await sugar.get_bid()

    # Ordinele de vânzare sunt cereri distincte, fiecare cu SL și TP
    digits = (await sugar.get_symbol_info("EURUSD")).digits

    targets = [
        (0.1, round(bid + 0.0030, digits), 50),   # Intrare la +30 pips, SL la 50 pips
        (0.1, round(bid + 0.0050, digits), 30),   # Intrare la +50 pips, SL la 30 pips
        (0.1, round(bid + 0.0100, digits), 20)    # Intrare la +100 pips, SL la 20 pips
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Ordin de vânzare la {entry}"
        )
        tickets.append(ticket)
        print(f"Ordin Sell Limit nr. {ticket}, la prețul {entry}")
```

---

## Greșeli frecvente

**1. Preț limită sub cotația Bid**
```python
# Un Sell Limit se plasează peste cotația Bid
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # Sub cotația Bid din exemplu
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(f"Ordinul a eșuat: {e}")  # Serverul poate respinge prețul
```

Alege un preț limită peste Bid și verifică regulile simbolului.
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # Exemplu: 1,0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**2. Inversarea nivelurilor SL și TP la vânzare**
```python
# Combinație inversată la vânzare: SL sub intrare și TP peste intrare
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # Sub prețul limită
    tp=1.0900   # Peste prețul limită
)
```

Pentru vânzare, stabilește SL peste prețul limită și TP sub acesta.
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Peste prețul limită, la 1,0920
    tp=entry - 0.0100   # Sub prețul limită, la 1,0770
)
```

**3. Calcularea nivelurilor pornind de la cotația curentă**
```python
# Exemplu de calcul față de cotația Bid, nu față de nivelul ordinului
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # Distanță calculată față de Bid: 1,0900
    tp=bid - 0.0100   # Distanță calculată față de Bid: 1,0750
)
# Față de prețul limită de 1,0870, SL este la doar 30 pips.
```

Exprimă distanțele în pips sau calculează nivelurile pornind de la prețul limită.
```python
entry = 1.0870

# Opțiunea 1. Lasă metoda să calculeze nivelurile din pips
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # La 50 pips de prețul limită
    tp_pips=100   # La 100 pips de prețul limită
)

# Opțiunea 2. Calculează nivelurile pornind de la prețul limită
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Peste prețul limită
    tp=entry - 0.0100   # Sub prețul limită
)
```

---

## Recomandări de utilizare

**Plasează ordine la niveluri de rezistență alese**
```python
# Plasează ordinele înainte ca Bid să ajungă la nivelurile urmărite
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"Ordin la rezistența {resistance}"
    )
    tickets.append(ticket)

print(f"Numărul de ordine plasate la rezistență: {len(tickets)}")
```

**Alege distanța până la SL pentru fiecare ordin**
```python
# Exemplu cu distanțe diferite în funcție de nivelul ordinului
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # Primul nivel, SL la 30 pips
    (1.0880, 40),  # Al doilea nivel, SL la 40 pips
    (1.0900, 50)   # Al treilea nivel, SL la 50 pips
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Intrare la {entry}, SL la {sl_pips} pips"
    )
```

**Combină ordinul la piață cu unul în așteptare**
```python
# Trimite ordinul inițial cu un volum redus
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# Plasează un Sell Limit la un nivel mai ridicat
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # Cu 20 pips peste cotația Bid
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Ordin de vânzare suplimentar"
)

print(f"Ordin la piață nr. {initial}, ordin în așteptare nr. {add_on}")
```

---

## 📚 Vezi și

- [buy_limit_with_sltp](buy_limit_with_sltp.md) — Buy Limit cu SL și TP.
- [sell_market_with_sltp](sell_market_with_sltp.md) — vânzare la piață cu SL și TP.
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) — Sell Limit fără SL și TP.
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — modifică nivelurile unei poziții deschise.

## Cum funcționează order_history

---

## 📌 Prezentare

Exemplul arată cum citești istoricul tranzacțiilor dintr-un interval cu metoda asincronă de nivel jos `order_history()` și analizezi datele local.

Metoda furnizează înregistrările pe baza cărora funcția calculează:

* numărul execuțiilor cu profit;
* numărul execuțiilor cu pierdere;
* procentul execuțiilor cu profit;
* câștigul și pierderea totală.

Calculele sunt implementate în codul apelant.

---

## Semnătura metodei

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**Detalii de apelare:**

* Apelează metoda asincronă cu `await`.
* `from_dt` și `to_dt` delimitează intervalul citit.
* `items_per_page=0` cere toate rezultatele într-un singur răspuns.
* Metoda returnează înregistrările din istoric pentru analiză locală.

---

## 🧩 Exemplu de cod: analiza execuțiilor cu profit și cu pierdere

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Compară execuțiile cu profit și pe cele cu pierdere."""

    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print("Statistici de tranzacționare:")
    print(f"  Număr total de execuții analizate: {total_trades}")
    print(f"  Cu profit: {wins} ({win_rate:.1f}%)")
    print(f"  Cu pierdere: {losses}")
    print(f"  Câștig total: ${total_win_profit:.2f}")
    print(f"  Pierdere totală: ${total_loss_profit:.2f}")
    print(f"  Profit net: ${result['net_profit']:+.2f}")

    return result
```

Exemplul arată cum obții statistici pe baza înregistrărilor istorice.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Apelarea metodei order_history

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

În această etapă:

* funcția face o singură cerere asincronă;
* serverul returnează înregistrările din intervalul cerut;
* funcția primește înregistrările înainte de a le selecta și clasifica.

Răspunsul conține datele istorice de tranzacționare.

---

### 2️⃣ Inițializarea contoarelor și a sumelor

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

Variabilele sunt definite în codul aplicației:

* funcția păstrează separat câștigurile și pierderile;
* inițializează contoarele înainte de parcurgerea istoricului.

---

### 3️⃣ Parcurgerea istoricului

```python
for item in data.history_data:
```

`history_data` este lista înregistrărilor istorice.

Înregistrările pot descrie ordine sau execuții, iar funcția alege ce date să analizeze.

---

### 4️⃣ Selectarea înregistrărilor de execuție

```python
if item.history_deal:
```

În exemplu:

* funcția analizează execuțiile;
* omite înregistrările care nu conțin o execuție.

Codul apelant stabilește regula de filtrare.

---

### 5️⃣ Clasificarea execuțiilor după profit

```python
profit = item.history_deal.profit
```

Funcția clasifică fiecare execuție după semnul rezultatului:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

Pragul folosit pentru clasificare este stabilit în exemplu.

---

### 6️⃣ Calcularea statisticilor finale

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

Funcția calculează statisticile local și tratează cazul în care nu există rezultate eligibile.

---

### 7️⃣ Construirea rezultatului

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

Codul aplicației reunește statisticile într-un dicționar.

---

## Rolul metodei de nivel jos

Metoda și codul apelant au roluri distincte:

**`order_history()`**:

* citește înregistrările istorice;
* filtrează după intervalul cerut;
* acceptă sortare și paginare;
* returnează datele pentru analiza din aplicație.

**Codul apelant**:

* alege înregistrările de analizat;
* stabilește criteriul de profit și pierdere;
* calculează statisticile;
* afișează și returnează rezultatul.

---

## Pe scurt

Exemplul arată cum să prelucrezi date istorice:

> Citește istoricul, selectează înregistrările, analizează rezultatele și calculează statisticile.

`order_history()` furnizează istoricul, iar codul apelant efectuează analiza.

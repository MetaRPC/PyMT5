# Citirea profitului sau a pierderii nerealizate (`get_floating_profit`)

> **Metodă MT5Sugar:** returnează rezultatul nerealizat al pozițiilor deschise, raportat de terminal.

**Informații despre API**

* **Metodă:** `sugar.get_floating_profit()`
* **Rezultat:** profitul sau pierderea nerealizată, ca `float`.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ Parametri și rezultat

| Parametru | Tip | Descriere |
|-------|------|-------------|
| Niciunul | — | Metoda se apelează fără argumente. |

| Rezultat | Tip | Descriere |
|--------|------|-------------|
| `profit` | `float` | Rezultatul nerealizat, pozitiv la profit și negativ la pierdere. |

---

## 🏛️ Comportament

* **Ce reprezintă:** profitul sau pierderea nerealizată pe care terminalul o raportează pentru cont.
* **La ce folosește:** urmărirea rezultatului pozițiilor cât timp acestea sunt deschise.
* **Sursa valorii:** proprietatea `ACCOUNT_PROFIT`. Diferența dintre capitalul propriu și sold poate include și alte ajustări.

---

## ⚡ Implementare

```
MT5Sugar.get_floating_profit()
    ↓ apelează
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ apelează
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ trimite cererea gRPC
AccountInformationService.AccountInfoDouble(property_id=ACCOUNT_PROFIT)
    ↓ terminalul MT5
```

**Ordinea apelurilor:**

1. MT5Sugar cere proprietatea `ACCOUNT_PROFIT` prin MT5Service.
2. MT5Service transmite cererea către MT5Account.
3. MT5Account citește proprietatea prin gRPC.
4. Apelul returnează rezultatul nerealizat raportat de MT5. Valoarea se poate schimba odată cu prețurile.

**Fișiere relevante**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Când se folosește

**Monitorizarea performanței** — urmărește profitul fără a închide pozițiile.

**Gestionarea riscului** — compară pierderea nerealizată cu un prag ales.

**Gestionarea pozițiilor profitabile** — citește rezultatul curent înainte de a decide dacă închizi o poziție.

**Alerte de pierdere** — urmărește variațiile rezultatului nerealizat.

**Tablou de bord** — afișează rezultatul curent al contului.

---

## 🔗 Exemple

### 1. Citirea rezultatului nerealizat

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"Profit nerealizat: +${profit:.2f}")
elif profit < 0:
    print(f"Pierdere nerealizată: ${abs(profit):.2f}")
else:
    print("Rezultatul nerealizat este zero")

# Exemplu de rezultat: Profit nerealizat: +$125.50
```

---

### 2. Compararea rezultatului nerealizat cu soldul

```python
info = await sugar.get_account_info()
balance = info.balance
equity = info.equity
floating_pl = info.profit

# Folosește valorile raportate de server în același rezumat
# Capitalul propriu poate include și alte ajustări ale contului

print(f"Sold: ${balance:.2f}")
print(f"Rezultat nerealizat: ${floating_pl:+.2f}")
print(f"Capital propriu curent: ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100 if balance > 0 else None
if profit_percent is not None:
    print(f"Rezultat nerealizat ca procent din sold: {profit_percent:+.2f}%")
```

---

### 3. Închiderea pozițiilor la depășirea pragului de pierdere

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"Sold: ${balance:.2f}")
print(f"Rezultat nerealizat: ${floating_pl:+.2f}")
print(f"Prag de pierdere: ${max_loss:.2f}")

if balance > 0 and floating_pl < -max_loss:
    print("Pragul de pierdere a fost depășit. Se solicită închiderea tuturor pozițiilor.")
    await sugar.close_all_positions()
```

---

## Metode conexe

**Metode pentru urmărirea rezultatului:**

* `get_balance()` — soldul contului.
* `get_equity()` — capitalul propriu curent.
* `get_total_profit()` — însumează profitul pozițiilor deschise.
* `get_profit_by_symbol()` — însumează profitul pozițiilor pentru un simbol.
* `get_profit()` — rezultatul brut realizat într-o perioadă.

**Compararea valorilor raportate**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# Diferența dintre capitalul propriu și sold poate include ajustări
equity_minus_balance = equity - balance
```

---

## Greșeli frecvente

### 1. Confundarea rezultatului nerealizat cu cel realizat

```python
# Această valoare se poate modifica cât timp pozițiile sunt deschise
floating_pl = await sugar.get_floating_profit()
print(f"Rezultat nerealizat: ${floating_pl:+.2f}")

# Diferența dintre două solduri arată variația totală a soldului
balance_before = await sugar.get_balance()
# ... între cele două citiri pot avea loc operațiuni în cont ...
balance_after = await sugar.get_balance()
balance_change = balance_after - balance_before
print(f"Variația soldului: ${balance_change:+.2f}")
```

### 2. Ignorarea semnului

```python
# O etichetă generică lasă semnul să indice dacă este profit sau pierdere
profit = await sugar.get_floating_profit()
print(f"Rezultat: ${profit:+.2f}")

# Sau afișează o etichetă în funcție de semn
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"Rezultat nerealizat: ${profit:+.2f}")
else:
    print(f"Pierdere nerealizată: ${abs(profit):.2f}")
```

---

## Recomandări de utilizare

1. **Recitește valoarea când este necesar.** Poate varia odată cu prețurile.

2. **Ține cont de diferența față de profitul realizat.** Prețul efectiv de închidere poate schimba rezultatul.

3. **Folosește valoarea alături de celelalte date ale contului** în monitorizare.

4. **Citește `ACCOUNT_PROFIT` pentru rezultatul raportat de MT5.** Capitalul propriu poate include și alte ajustări.

5. **Urmărește un simbol separat** prin `get_profit_by_symbol()`.

---

## 📚 Vezi și

- [get_equity](get_equity.md) — citește capitalul propriu.
- [get_balance](get_balance.md) — citește soldul curent.
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) — citește rezultatul pozițiilor unui simbol.

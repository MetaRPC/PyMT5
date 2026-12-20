# Obtenir le profit flottant (`get_floating_profit`)

> **Méthode Sugar :** retourne le P/L non réalisé total de toutes les positions ouvertes.

**Informations sur l'API :**

* **Méthode :** `sugar.get_floating_profit()`
* **Retourne :** le profit/perte flottant en tant que `float`
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ Entrée / Sortie

| Entrée | Type | Description |
|-------|------|-------------|
| *Aucune* | - | Aucun paramètre requis |

| Sortie | Type | Description |
|--------|------|-------------|
| `profit` | `float` | Profit flottant total (positif) ou perte (négatif) |

---

## 🏛️ Essentiels

* **Ce que c'est :** la somme des profits/pertes non réalisés de toutes les positions ouvertes.
* **Pourquoi en avez-vous besoin :** suivre la performance en temps réel sans fermer les positions.
* **Formule :** P/L flottant = Equity - Balance

---

## ⚡ Sous le capot

```
MT5Sugar.get_floating_profit()
    ↓ appelle
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ appelle
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5 Terminal
```

**Ce qui se passe :**

1. **Couche Sugar :** appelle le service avec la constante ACCOUNT_PROFIT
2. **Couche Service :** demande la propriété profit au compte
3. **Couche Account :** appel gRPC au terminal
4. **Résultat :** la somme du P/L de toutes les positions ouvertes, actualisée à chaque tick

**Fichiers associés :**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Quand l'utiliser

**Suivi de performance** - Surveiller les profits sans fermer

**Gestion du risque** - Vérifier si les pertes dépassent les limites

**Décisions de prise de profit** - Décider quand fermer les positions gagnantes

**Surveillance du stop loss** - Suivre si les pertes sont acceptables

**Affichage sur tableau de bord** - Montrer le P/L du compte en temps réel

---

## 🔗 Exemples d'utilisation

### 1) Vérification de base du P/L flottant

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"Profit: +${profit:.2f}")
else:
    print(f"Perte: ${profit:.2f}")

# Sortie : Profit: +$125.50
```

---

### 2) Suivre la performance par rapport au balance

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# Vérifier : equity doit être égale à balance + floating_pl
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"Solde de départ :   ${balance:.2f}")
print(f"P/L flottant :      ${floating_pl:+.2f}")
print(f"Equity actuelle :   ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"Rendement :         {profit_percent:+.2f}%")
```

---

### 3) Gestion du risque - fermer si la limite de perte est dépassée

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"Solde :       ${balance:.2f}")
print(f"P/L flottant: ${floating_pl:+.2f}")
print(f"Perte max:    -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("Limite de perte dépassée - fermeture de toutes les positions")
    await sugar.close_all_positions()
```

---

## Méthodes associées

**Méthodes de suivi du P/L :**

* `get_balance()` - Capital de départ + trades clôturés
* `get_equity()` - Balance + P/L flottant
* `get_total_profit()` - Alias de get_floating_profit()
* `get_profit_by_symbol()` - P/L pour un symbole précis
* `get_profit()` - Profit historique pour une période

**Relations du P/L :**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# Ces valeurs sont équivalentes :
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## Pièges courants

### 1) Confondre profit flottant et profit réalisé

```python
# FAUX - le profit flottant n'est PAS réalisé
floating_pl = await sugar.get_floating_profit()
print(f"J'ai gagné ${floating_pl:.2f}")  # Pas encore !

# CORRECT - seulement une fois les positions fermées
balance_before = await sugar.get_balance()
# ... fermer les positions ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"Profit réalisé : ${realized_profit:.2f}")
```

### 2) Ne pas gérer les valeurs négatives

```python
# FAUX - supposer que le profit est toujours positif
profit = await sugar.get_floating_profit()
print(f"Profit: ${profit:.2f}")  # Déroutant si négatif !

# CORRECT - afficher le signe explicitement
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"Profit: +${profit:.2f}")
else:
    print(f"Perte: ${profit:.2f}")
```

---

## Astuces de pro

1. **Actualisé en temps réel** - Le P/L flottant change à chaque tick de prix

2. **Non réalisé tant que non fermé** - Le profit flottant peut disparaître avant la fermeture

3. **À utiliser pour la surveillance** - Suivez-le mais ne vous y fiez pas pour les décisions

4. **Formule de l'equity** - Equity = Balance + P/L flottant (toujours)

5. **Suivi par symbole** - Utilisez `get_profit_by_symbol()` pour les symboles individuels

---

## 📚 Voir aussi

- [get_equity](get_equity.md) - Obtenir l'equity (balance + P/L flottant)
- [get_balance](get_balance.md) - Obtenir le balance actuel du compte
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - Obtenir le profit pour un symbole précis

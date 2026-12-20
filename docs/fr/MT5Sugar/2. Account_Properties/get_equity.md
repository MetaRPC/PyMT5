# Obtenir l'equity du compte (`get_equity`)

> **Méthode Sugar :** retourne l'equity actuelle (balance + P/L flottant) en une ligne.

**Informations sur l'API :**

* **Méthode :** `sugar.get_equity()`
* **Retourne :** l'equity actuelle en tant que `float`
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_equity(self) -> float
```

---

## ℹ️ Entrée / Sortie

| Entrée | Type | Description |
|-------|------|-------------|
| *Aucune* | - | Aucun paramètre requis |

| Sortie | Type | Description |
|--------|------|-------------|
| `equity` | `float` | Equity actuelle (balance + profit flottant) |

---

## 🏛️ Essentiels

* **Ce que c'est :** la valeur actuelle du compte, y compris le profit/perte flottant des positions ouvertes.
* **Pourquoi en avez-vous besoin :** valeur du compte en temps réel, calculs du niveau de marge, gestion du risque.
* **Formule :** Equity = Balance + Profit flottant - Perte flottante

---

## ⚡ Sous le capot

```
MT5Sugar.get_equity()
    ↓ appelle
MT5Service.get_account_summary()
    ↓ appelle
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**Ce qui se passe :**

1. **Couche Sugar :** une méthode async simple extrait le champ equity
2. **Couche Service :** retourne la dataclass AccountSummary
3. **Couche Account :** appel gRPC au terminal
4. **Résultat :** Balance + P/L de toutes les positions ouvertes

**Fichiers associés :**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Quand l'utiliser

**Gestion du risque** - Calculer le niveau de marge et les fonds disponibles

**Surveillance des positions** - Suivre la valeur du compte en temps réel

**Prévention du stop-out** - Surveiller l'equity pour éviter les appels de marge

**Suivi de performance** - Voir la valeur totale du compte, trades ouverts inclus

**Avant de trader** - Vérifier une equity suffisante pour de nouvelles positions

---

## 🔗 Exemples d'utilisation

### 1) Utilisation de base

```python
equity = await sugar.get_equity()
print(f"Equity: ${equity:.2f}")
# Sortie : Equity: $10250.50
```

---

### 2) Comparer balance et equity

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"Solde :       ${balance:.2f}")
print(f"Equity:       ${equity:.2f}")
print(f"P/L flottant : ${floating_pl:+.2f}")

# Sortie :
# Solde :       $10000.00
# Equity:       $10250.50
# P/L flottant : +$250.50
```

---

### 3) Surveiller le niveau de marge

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Equity:        ${equity:.2f}")
    print(f"Marge :        ${margin:.2f}")
    print(f"Niveau de marge : {margin_level:.2f}%")

    if margin_level < 100:
        print("ATTENTION : niveau de marge faible !")
```

---

## Méthodes associées

**Méthodes de valeur du compte :**

* `get_balance()` - Balance sans les positions ouvertes
* `get_floating_profit()` - Uniquement le P/L des positions ouvertes
* `get_margin()` - Marge utilisée
* `get_margin_level()` - Pourcentage du niveau de marge
* `get_account_info()` - Toutes les données du compte en une fois

**Différence clé :**
```python
# Balance : votre point de départ + trades clôturés
balance = await sugar.get_balance()

# Equity : balance + P/L flottant (vérification de la réalité)
equity = await sugar.get_equity()

# La différence correspond au P/L de vos positions ouvertes
floating = equity - balance
```

---

## Pièges courants

### 1) Utiliser le balance au lieu de l'equity pour les contrôles de marge

```python
# FAUX - le balance ne reflète pas les positions ouvertes
balance = await sugar.get_balance()
if balance < 1000:
    print("Fonds faibles")  # Peut être erroné !

# CORRECT - l'equity montre la valeur réelle du compte
equity = await sugar.get_equity()
if equity < 1000:
    print("Fonds faibles")  # Contrôle exact
```

### 2) Ne pas tenir compte des pertes flottantes

```python
# FAUX - vérifier seulement le balance
balance = await sugar.get_balance()
print(f"J'ai ${balance:.2f}")  # Trompeur si les positions sont perdantes

# CORRECT - vérifier l'equity pour la réalité
equity = await sugar.get_equity()
print(f"Valeur réelle : ${equity:.2f}")  # Montre la vraie situation
```

---

## Astuces de pro

1. **L'equity est la réalité** - Utilisez toujours l'equity pour la valeur actuelle du compte

2. **Formule du niveau de marge** - (Equity / Margin) * 100

3. **Surveillance du stop-out** - Les courtiers ferment les positions quand le niveau de marge passe sous un seuil (généralement 20 à 50 %)

4. **Utilisez get_account_info()** - Obtenir equity, balance et margin en une fois

5. **Suivez les variations d'equity** - Surveillez l'equity dans le temps pour mesurer la performance

---

## 📚 Voir aussi

- [get_balance](get_balance.md) - Obtenir le balance actuel du compte
- [get_floating_profit](get_floating_profit.md) - Obtenir le profit/perte flottant actuel
- [get_margin_level](get_margin_level.md) - Obtenir le pourcentage du niveau de marge

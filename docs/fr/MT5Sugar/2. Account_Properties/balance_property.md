# Propriété Balance (`balance`)

> **Propriété async :** syntaxe alternative pour `get_balance()`.

**Informations sur l'API :**

* **Propriété :** `await sugar.balance`
* **Retourne :** le balance actuel en tant que `float`
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la propriété

```python
@property
async def balance(self) -> float
```

---

## ℹ️ Entrée / Sortie

| Entrée | Type | Description |
|-------|------|-------------|
| *Aucune* | - | Aucun paramètre requis |

| Sortie | Type | Description |
|--------|------|-------------|
| `balance` | `float` | Balance actuel du compte |

---

## 🏛️ Essentiels

* **Ce que c'est :** la syntaxe de propriété Python pour obtenir le balance.
* **Pourquoi l'utiliser :** une syntaxe plus propre et plus pythonique que `get_balance()`.
* **Différence :** `await sugar.balance` vs `await sugar.get_balance()` - les deux sont identiques.

---

## ⚡ Sous le capot

```
await sugar.balance
    ↓ appelle en interne
sugar.get_balance()
    ↓ appelle
MT5Service.get_account_summary()
    ↓ appelle
MT5Account.account_summary()
    ↓ gRPC protobuf
MT5 Terminal
```

**Ce qui se passe :**

1. **Propriété :** transmet à la méthode `get_balance()`
2. **Même chaîne :** identique à l'appel direct de `get_balance()`

**Fichiers associés :**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## Quand l'utiliser

**Syntaxe plus propre** - Lorsque vous préférez le style propriété

**Accès rapide** - Code plus court pour les vérifications de balance

**Code pythonique** - Syntaxe Python plus naturelle

---

## 🔗 Exemples d'utilisation

### 1) Syntaxe propriété vs méthode

```python
# Utilisation de la propriété (plus propre)
balance = await sugar.balance
print(f"Solde : ${balance:.2f}")

# Utilisation de la méthode (traditionnelle)
balance = await sugar.get_balance()
print(f"Solde : ${balance:.2f}")

# Les deux sont IDENTIQUES
```

---

### 2) Utilisation dans des expressions

```python
# La syntaxe de propriété paraît plus propre
if await sugar.balance < 1000:
    print("Solde faible")

# vs la syntaxe de méthode
if await sugar.get_balance() < 1000:
    print("Solde faible")
```

---

### 3) Plusieurs propriétés ensemble

```python
# Très propre avec les propriétés
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"Solde :  ${balance:.2f}")
print(f"Equity:  ${equity:.2f}")
print(f"Profit:  ${profit:+.2f}")
```

---

## Propriétés associées

**Autres propriétés async :**

* `equity` - Equity actuelle
* `margin` - Marge utilisée
* `free_margin` - Marge libre
* `margin_level` - Niveau de marge en %
* `profit` - Profit/perte flottant

**Méthodes équivalentes :**

* `get_balance()` - Même résultat, syntaxe différente
* `get_account_info()` - Obtenir toutes les données du compte en une fois

---

## Pièges courants

### 1) Oublier await

```python
# FAUX - await manquant
balance = sugar.balance  # Retourne une coroutine !

# CORRECT - toujours await les propriétés
balance = await sugar.balance
```

### 2) Tenter de définir la propriété

```python
# FAUX - les propriétés sont en lecture seule
sugar.balance = 10000  # Non autorisé !

# Les propriétés servent uniquement à LIRE
balance = await sugar.balance  # Correct
```

---

## Astuces de pro

1. **Choisissez votre style** - Propriétés vs méthodes - les deux fonctionnent de manière identique

2. **Toujours async** - Il faut await les propriétés tout comme les méthodes

3. **Lecture seule** - Impossible de définir des valeurs via les propriétés

4. **Prise en charge par l'IDE** - Les propriétés apparaissent dans l'auto-complétion

5. **Utilisez get_account_info()** - Plus efficace pour plusieurs valeurs

---

## 📚 Voir aussi

- [get_balance](get_balance.md) - Accès de type méthode au balance
- [get_equity](get_equity.md) - Obtenir l'equity (balance + P/L flottant)

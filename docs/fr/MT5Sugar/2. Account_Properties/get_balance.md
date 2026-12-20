# Obtenir le balance du compte (`get_balance`)

> **Méthode Sugar :** retourne le balance actuel du compte en une ligne.

**Informations sur l'API :**

* **Méthode :** `sugar.get_balance()`
* **Retourne :** le balance actuel en tant que `float`
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_balance(self) -> float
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

* **Ce que c'est :** obtient le balance de votre compte - l'argent dont vous disposez avant de tenir compte des positions ouvertes.
* **Pourquoi en avez-vous besoin :** vérifier les fonds disponibles, calculer les montants de risque, valider avant de trader.
* **Contrôle de cohérence :** Balance <= Equity (l'equity inclut le P/L flottant).

---

## ⚡ Sous le capot

Cette méthode illustre l'architecture à trois niveaux en action :

```
MT5Sugar.get_balance()
    ↓ appelle
MT5Service.get_account_summary()
    ↓ appelle
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**Ce qui se passe :**

1. **Couche Sugar :** méthode async simple sans paramètres
2. **Couche Service :** appelle `account_summary()` et extrait le champ `balance` de la dataclass AccountSummary
3. **Couche Account :** effectue l'appel gRPC au terminal MT5, retourne l'objet protobuf Data
4. **Résultat :** une valeur float propre prête à l'emploi

**Fichiers associés :**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Quand l'utiliser

**Avant de trader** - Vérifier si vous avez assez de fonds

**Calcul du risque** - Calculer la taille de position en fonction du balance

**Surveillance** - Suivre la valeur du compte

**Rapports** - Générer des rapports de compte

**Validation** - Garantir des fonds suffisants pour trader

---

## 🔗 Exemples d'utilisation

### 1) Utilisation de base

```python
balance = await sugar.get_balance()
print(f"Solde : ${balance:.2f}")
# Sortie : Solde : $10000.00
```

---

### 2) Vérifier avant de trader

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("Solde insuffisant pour trader")
    return

print("Solde suffisant - poursuite du trade")
```

---

### 3) Calculer le montant du risque

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"Solde :      ${balance:.2f}")
print(f"Risque (2%): ${risk_amount:.2f}")

# Mieux : utilisez calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Taille lot:  {lot_size:.2f}")
```

---

## Méthodes associées

**Autres méthodes de balance :**

* `get_equity()` - Balance + P/L flottant
* `get_margin()` - Marge utilisée
* `get_free_margin()` - Marge disponible pour trader
* `get_floating_profit()` - Profit/perte flottant actuel
* `get_account_info()` - Obtenir toutes les données du compte en une fois

**Schéma recommandé :**

```python
# Au lieu d'appeler get_balance, get_equity, etc. séparément :
account_info = await sugar.get_account_info()
# Vous avez maintenant : balance, equity, margin, free_margin, profit, etc.
```

---

## Pièges courants

### 1) Confondre Balance et Equity

```python
# FAUX - utiliser Balance alors que vous avez besoin d'Equity
balance = await sugar.get_balance()  # N'inclut pas les positions ouvertes !

# CORRECT - utilisez Equity pour la valeur totale du compte
equity = await sugar.get_equity()  # Inclut le P/L flottant
```

### 2) Ne pas utiliser await

```python
# FAUX - oublier await
balance = sugar.get_balance()  # Retourne une coroutine, pas un float !

# CORRECT - toujours await les méthodes async
balance = await sugar.get_balance()
```

---

## Astuces de pro

1. **Utilisez get_account_info()** - Plus efficace que d'appeler plusieurs méthodes

2. **Balance pour le calcul du risque** - Utilisez le balance (et non l'equity) pour le dimensionnement de position

3. **Vérifiez avant de trader** - Vérifiez toujours que le balance est suffisant

4. **Suivez les variations** - Surveillez le balance pour mesurer la performance

5. **L'equity est la réalité** - Le balance est historique, l'equity est actuelle

---

## 📚 Voir aussi

- [get_equity](get_equity.md) - Obtenir l'equity (balance + P/L flottant)
- [get_account_info](get_account_info.md) - Obtenir toutes les données du compte en une fois

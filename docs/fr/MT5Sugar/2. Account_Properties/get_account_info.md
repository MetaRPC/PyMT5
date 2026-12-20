# Obtenir les informations du compte (`get_account_info`)

> **Méthode Sugar :** retourne les informations complètes du compte sous forme de dataclass structurée.

**Informations sur l'API :**

* **Méthode :** `sugar.get_account_info()`
* **Retourne :** la dataclass `AccountInfo` avec 10 champs
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ Entrée / Sortie

| Entrée | Type | Description |
|-------|------|-------------|
| *Aucune* | - | Aucun paramètre requis |

| Sortie | Type | Description |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | Informations complètes du compte |

**Champs d'AccountInfo :**

- `login` (int) - Numéro de compte
- `balance` (float) - Balance du compte
- `equity` (float) - Equity actuelle
- `profit` (float) - P/L flottant
- `margin` (float) - Marge utilisée
- `free_margin` (float) - Marge libre
- `margin_level` (float) - Niveau de marge en %
- `leverage` (int) - Levier du compte
- `currency` (str) - Devise du compte
- `company` (str) - Nom du courtier

---

## 🏛️ Essentiels

* **Ce que c'est :** une méthode unique pour obtenir TOUTES les données du compte en une fois.
* **Pourquoi en avez-vous besoin :** plus efficace que d'appeler plus de 10 méthodes distinctes.
* **Avantage :** un seul appel d'API au lieu de plusieurs requêtes.

---

## ⚡ Sous le capot

```
MT5Sugar.get_account_info()
    ↓ appelle
MT5Service.get_account_summary()
    ↓ appelle plusieurs fois
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (5 appels en interne)
AccountHelperService + AccountInformationService
    ↓ MT5 Terminal
```

**Ce qui se passe :**

1. **Couche Sugar :** appelle le service, enveloppe le résultat dans la dataclass AccountInfo
2. **Couche Service :** effectue 5 appels gRPC internes, retourne AccountSummary
3. **Couche Account :** combine account_summary() + 4 appels account_info_double()
4. **Résultat :** instantané complet du compte dans une seule dataclass

**Fichiers associés :**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Quand l'utiliser

**Tableau de bord du compte** - Afficher toutes les métriques du compte

**Contrôles de risque** - Vérifier plusieurs paramètres à la fois

**Journalisation** - Enregistrer l'état complet du compte

**Prise de décision** - Accéder à toutes les données pour la logique de trading

**Efficacité** - Remplacer plusieurs appels individuels

---

## 🔗 Exemples d'utilisation

### 1) Obtenir toutes les données du compte en une fois

```python
info = await sugar.get_account_info()

print(f"Compte :      {info.login}")
print(f"Solde :       ${info.balance:.2f}")
print(f"Equity:       ${info.equity:.2f}")
print(f"Profit:       ${info.profit:+.2f}")
print(f"Marge libre : ${info.free_margin:.2f}")
print(f"Niveau de marge : {info.margin_level:.2f}%")
print(f"Levier : 1:{info.leverage}")
print(f"Devise :      {info.currency}")
```

---

### 2) Approche efficace vs inefficace

```python
# INEFFICACE - 6 appels distincts
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# EFFICACE - 1 appel récupère tout
info = await sugar.get_account_info()
# Accès : info.balance, info.equity, info.margin, etc.
```

---

### 3) Contrôle de santé complet du compte

```python
info = await sugar.get_account_info()

print("=" * 50)
print("RAPPORT DE SANTÉ DU COMPTE")
print("=" * 50)
print(f"Broker:        {info.company}")
print(f"Compte :       {info.login}")
print(f"Devise :       {info.currency}")
print(f"Levier : 1:{info.leverage}")
print("-" * 50)
print(f"Solde :        ${info.balance:>12,.2f}")
print(f"Equity:        ${info.equity:>12,.2f}")
print(f"Profit/Perte : ${info.profit:>12,.2f}")
print("-" * 50)
print(f"Marge utilisée : ${info.margin:>12,.2f}")
print(f"Marge libre :  ${info.free_margin:>12,.2f}")
print(f"Niveau de marge : {info.margin_level:>11.2f}%")
print("=" * 50)

# Évaluation de la santé
if info.margin_level < 100:
    status = "CRITIQUE"
elif info.margin_level < 200:
    status = "AVERTISSEMENT"
elif info.free_margin < 100:
    status = "MARGE FAIBLE"
else:
    status = "SAIN"

print(f"Statut : {status}")
```

---

## Méthodes associées

**Accesseurs individuels (moins efficaces) :**

* `get_balance()` - Seulement le balance
* `get_equity()` - Seulement l'equity
* `get_margin()` - Seulement la marge
* `get_free_margin()` - Seulement la marge libre
* `get_margin_level()` - Seulement le niveau de marge
* `get_floating_profit()` - Seulement le P/L flottant

**Bonne pratique :**

```python
# Si vous avez besoin de 1 à 2 valeurs :
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# Si vous avez besoin de 3 valeurs ou plus :
info = await sugar.get_account_info()
# Utilisez info.balance, info.equity, info.margin, etc.
```

---

## Pièges courants

### 1) Faire plusieurs appels alors qu'un seul suffit

```python
# FAUX - gaspillage
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4 allers-retours gRPC distincts !

# CORRECT - efficace
info = await sugar.get_account_info()
# 1 appel, accès à tous les champs
```

### 2) Ne pas utiliser correctement la dataclass

```python
# FAUX - recréer ce qui existe déjà
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# Utilisez info directement !

# CORRECT - utilisez la dataclass telle quelle
info = await sugar.get_account_info()
print(f"Solde : ${info.balance:.2f}")
print(f"Equity: ${info.equity:.2f}")
```

---

## Astuces de pro

1. **Utilisez-la pour les tableaux de bord** - Parfaite pour afficher l'état complet du compte

2. **Mettez en cache pour l'efficacité** - Si vous avez besoin de plusieurs champs, appelez une fois et réutilisez

3. **Avantages de la dataclass** - Annotations de type, auto-complétion dans l'IDE

4. **Vérifiez la santé de la marge** - Utilisez `margin_level` et `free_margin` pour la surveillance du risque

5. **Avantage de l'appel unique** - Plus efficace que plusieurs appels de méthodes individuels

---

## 📚 Voir aussi

- [get_balance](get_balance.md) - Obtenir le balance actuel du compte
- [get_equity](get_equity.md) - Obtenir l'equity (balance + P/L flottant)
- [get_margin](get_margin.md) - Obtenir la marge utilisée

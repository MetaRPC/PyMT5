# Obtenir la marge utilisée (`get_margin`)

> **Méthode Sugar :** retourne la marge actuellement utilisée (fonds bloqués) en une ligne.

**Informations sur l'API :**

* **Méthode :** `sugar.get_margin()`
* **Retourne :** la marge utilisée en tant que `float`
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_margin(self) -> float
```

---

## ℹ️ Entrée / Sortie

| Entrée | Type | Description |
|-------|------|-------------|
| *Aucune* | - | Aucun paramètre requis |

| Sortie | Type | Description |
|--------|------|-------------|
| `margin` | `float` | Marge actuellement utilisée |

---

## 🏛️ Essentiels

* **Ce que c'est :** la somme de la marge bloquée par toutes vos positions ouvertes.
* **Pourquoi en avez-vous besoin :** vérifier la marge disponible avant d'ouvrir de nouveaux trades, calculer le niveau de marge.
* **Formule :** la marge totale requise pour maintenir les positions ouvertes actuelles.

---

## ⚡ Sous le capot

```
MT5Sugar.get_margin()
    ↓ appelle
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ appelle
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5 Terminal
```

**Ce qui se passe :**

1. **Couche Sugar :** appelle le service avec la constante ACCOUNT_MARGIN
2. **Couche Service :** appelle le compte avec le property_id de la marge
3. **Couche Account :** appel gRPC avec l'enum de propriété précis
4. **Résultat :** la marge utilisée en tant que float

**Fichiers associés :**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Quand l'utiliser

**Avant de trader** - Vérifier si vous avez de la marge libre pour de nouvelles positions

**Gestion du risque** - Surveiller l'utilisation de la marge par rapport à la taille du compte

**Calcul du niveau de marge** - Calculer (Equity / Margin) * 100

**Dimensionnement de position** - Garantir de ne pas dépasser les limites de marge

**Positions multiples** - Suivre l'engagement total en marge

---

## 🔗 Exemples d'utilisation

### 1) Utilisation de base

```python
margin = await sugar.get_margin()
print(f"Marge utilisée : ${margin:.2f}")
# Sortie : Marge utilisée : $500.00
```

---

### 2) Vérifier la marge disponible avant de trader

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Equity:        ${equity:.2f}")
print(f"Marge utilisée : ${margin:.2f}")
print(f"Marge libre :  ${free_margin:.2f}")

if free_margin < 100:
    print("Pas assez de marge libre pour trader")
```

---

### 3) Calculer le niveau de marge

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Niveau de marge : {margin_level:.2f}%")

    if margin_level < 200:
        print("ATTENTION : niveau de marge faible")
    elif margin_level < 100:
        print("DANGER : risque de stop-out !")
else:
    print("Aucune position ouverte")
```

---

## Méthodes associées

**Méthodes liées à la marge :**

* `get_free_margin()` - Marge disponible pour trader
* `get_margin_level()` - Pourcentage du niveau de marge
* `get_equity()` - Valeur actuelle du compte
* `calculate_required_margin()` - Calculer la marge pour un trade prévu
* `get_account_info()` - Toutes les données du compte, marge incluse

**Calcul de la marge :**

```python
# Calcul manuel
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# Ou utilisez les méthodes dédiées
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## Pièges courants

### 1) Confondre la marge et le balance

```python
# FAUX - la marge n'est pas le balance
margin = await sugar.get_margin()
print(f"J'ai ${margin:.2f}")  # C'est bloqué, pas disponible !

# CORRECT - utilisez le balance ou l'equity
balance = await sugar.get_balance()
print(f"Solde : ${balance:.2f}")
```

### 2) Ne pas vérifier la marge avant de trader

```python
# FAUX - ouvrir un trade sans vérifier la marge
ticket = await sugar.buy_market("EURUSD", 1.0)  # Peut échouer !

# CORRECT - vérifier d'abord la marge libre
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Marge insuffisante")
```

---

## Astuces de pro

1. **Marge nulle = Aucune position** - La marge est à 0 quand vous n'avez aucune position ouverte

2. **La marge augmente avec le levier** - Un levier plus faible = plus de marge requise

3. **Surveillez le niveau de marge** - Gardez le niveau de marge au-dessus de 200 % pour la sécurité

4. **Utilisez get_free_margin()** - Plus simple que le calcul equity - margin

5. **Calculez avant de trader** - Utilisez `calculate_required_margin()` pour planifier les trades

---

## 📚 Voir aussi

- [get_free_margin](get_free_margin.md) - Obtenir la marge disponible pour trader
- [get_margin_level](get_margin_level.md) - Obtenir le pourcentage du niveau de marge
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Calculer la marge requise pour un trade

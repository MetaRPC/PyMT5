# Obtenir le niveau de marge (`get_margin_level`)

> **Méthode Sugar :** retourne le pourcentage du niveau de marge (Equity/Margin × 100) en une ligne.

**Informations sur l'API :**

* **Méthode :** `sugar.get_margin_level()`
* **Retourne :** le niveau de marge en tant que `float` (pourcentage)
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ Entrée / Sortie

| Entrée | Type | Description |
|-------|------|-------------|
| *Aucune* | - | Aucun paramètre requis |

| Sortie | Type | Description |
|--------|------|-------------|
| `margin_level` | `float` | Pourcentage du niveau de marge |

---

## 🏛️ Essentiels

* **Ce que c'est :** le ratio entre l'equity et la marge utilisée, exprimé en pourcentage.
* **Pourquoi en avez-vous besoin :** surveiller la santé du compte et éviter les appels de marge.
* **Formule :** Niveau de marge = (Equity / Marge utilisée) × 100

---

## ⚡ Sous le capot

```
MT5Sugar.get_margin_level()
    ↓ appelle
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ appelle
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5 Terminal
```

**Ce qui se passe :**

1. **Couche Sugar :** appelle le service avec la constante ACCOUNT_MARGIN_LEVEL
2. **Couche Service :** demande la propriété du niveau de marge
3. **Couche Account :** appel gRPC au terminal
4. **Résultat :** le niveau de marge pré-calculé par MT5

**Fichiers associés :**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Quand l'utiliser

**Surveillance du risque** - Vérifier en continu la sécurité du compte

**Prévention du stop-out** - Éviter la fermeture forcée des positions

**Gestion des positions** - Décider quand fermer ou réduire des positions

**Limites de trading** - Définir des seuils minimaux de niveau de marge

**Systèmes automatisés** - Déclencher des alertes ou des actions selon le niveau

---

## 🔗 Exemples d'utilisation

### 1) Vérification de base du niveau de marge

```python
margin_level = await sugar.get_margin_level()
print(f"Niveau de marge : {margin_level:.2f}%")

if margin_level < 200:
    print("ATTENTION : niveau de marge faible")
# Sortie : Niveau de marge : 450.00%
```

---

### 2) Gestion des positions basée sur le risque

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("CRITIQUE : stop-out imminent !")
    # Fermer les positions perdantes
    await sugar.close_all_positions()
elif margin_level < 200:
    print("ATTENTION : réduisez l'exposition")
    # Fermer 50 % des positions
elif margin_level > 500:
    print("Possible de trader en sécurité")
```

---

### 3) Tableau de bord complet de la marge

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("TABLEAU DE BORD DE SANTÉ DE LA MARGE")
print("=" * 40)
print(f"Equity:        ${equity:>10,.2f}")
print(f"Marge utilisée : ${margin:>10,.2f}")
print(f"Marge libre :  ${free_margin:>10,.2f}")
print(f"Niveau de marge : {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "DANGER"
elif margin_level < 200:
    status = "AVERTISSEMENT"
else:
    status = "SAIN"

print(f"Statut : {status}")
```

---

## Méthodes associées

**Méthodes d'analyse de la marge :**

* `get_equity()` - Valeur totale du compte
* `get_margin()` - Marge utilisée
* `get_free_margin()` - Marge disponible
* `get_balance()` - Balance du compte
* `get_account_info()` - Toutes les données du compte en une fois

**Comprendre les niveaux de marge :**
```python
# Calcul manuel
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# Ou obtenir directement depuis MT5
margin_level = await sugar.get_margin_level()

# Les deux doivent correspondre
```

---

## Pièges courants

### 1) Ne pas comprendre les seuils de niveau de marge

```python
# FAUX - ne pas connaître les limites du courtier
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("Il faut fermer des positions")  # Trop tard !

# CORRECT - agir tôt
if margin_level < 200:
    print("Réduisez l'exposition maintenant")
elif margin_level < 100:
    print("CRITIQUE : fermez les positions immédiatement")
```

### 2) Ignorer le cas de la marge nulle

```python
# FAUX - division par zéro quand il n'y a aucune position
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # Erreur si margin = 0 !

# CORRECT - utilisez get_margin_level() ou vérifiez d'abord
margin_level = await sugar.get_margin_level()
# Ou manuellement avec une vérification :
level = (equity / margin * 100) if margin > 0 else 0
```

---

## Astuces de pro

1. **Seuils du courtier** - Niveaux de stop-out typiques : 20 à 50 %, appel de marge : 80 à 100 %

2. **Surveillez en continu** - En trading réel, vérifiez toutes les quelques minutes

3. **Définissez des alertes** - Déclenchez des avertissements à 200 %, 150 %, 100 %

4. **Agissez tôt** - N'attendez pas l'appel de marge - réduisez les positions à 200 %

5. **Zéro = Aucune position** - Le niveau de marge est à 0 quand vous n'avez aucune position ouverte

---

## 📚 Voir aussi

- [get_margin](get_margin.md) - Obtenir la marge utilisée
- [get_free_margin](get_free_margin.md) - Obtenir la marge disponible pour trader
- [get_equity](get_equity.md) - Obtenir l'equity (balance + P/L flottant)

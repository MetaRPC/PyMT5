## symbol_info_tick — Fonctionnement

---

## 📌 Vue d'ensemble

Cet exemple montre comment utiliser la méthode asynchrone de bas niveau `symbol_info_tick()` pour récupérer le tick actuel d'un symbole et effectuer une **validation personnalisée des données de marché avant de trader**.

Un tick est l'information de marché la plus récente disponible (Bid, Ask, heure, etc.). À lui seul, il ne garantit pas que les données conviennent au trading, c'est pourquoi l'exemple montre immédiatement comment ces données sont validées côté utilisateur.

---

## Signature de la méthode

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Points clés :

* La méthode est asynchrone et s'appelle avec `await`
* `symbol` — nom du symbole de trading
* La méthode renvoie un objet contenant le dernier tick connu
* La méthode n'effectue pas de contrôle d'exactitude des données

---

## 🧩 Exemple de code — Validation du tick avant de trader

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Prix invalides : bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Spread invalide : {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick trop ancien : {age} secondes")
                return False

        print("Validation du tick réussie")
        return True

    except Exception as e:
        print(f"Erreur de validation : {e}")
        return False
```

Cet exemple montre une vérification de sécurité typique, effectuée **avant d'envoyer des opérations de trading**.

---

## 🟢 Explication détaillée

---

### 1️⃣ Récupération du dernier tick

```python
tick = await account.symbol_info_tick(symbol)
```

À cette étape :

* un seul appel asynchrone est effectué
* le terminal renvoie le dernier tick connu pour le symbole
* l'objet `tick` contient les prix et l'heure

La méthode renvoie les données « telles quelles », sans interprétation.

---

### 2️⃣ Vérification des prix Bid et Ask

```python
if tick.bid <= 0 or tick.ask <= 0:
```

La présence de prix valides est vérifiée :

* les valeurs `<= 0` indiquent l'absence de cotations valides
* de telles données ne peuvent pas être utilisées pour le trading

---

### 3️⃣ Vérification du spread

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

Ici, la cohérence logique des prix est vérifiée :

* Ask doit être supérieur à Bid
* le spread doit être positif

---

### 4️⃣ Vérification de la fraîcheur du tick

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

L'heure du tick est comparée à l'heure actuelle :

* `tick.time_utc` — timestamp Unix
* l'âge du tick est calculé en secondes

---

```python
if age > 10:
```

L'exemple utilise une règle personnalisée :

* un tick plus ancien que 10 secondes est considéré comme inadapté au trading

Ce n'est pas une règle de l'API, mais une décision du code applicatif.

---

### 5️⃣ Validation réussie

```python
print("Validation du tick réussie")
return True
```

Si toutes les vérifications passent, le tick est considéré comme valide.

---

### 6️⃣ Gestion des erreurs

```python
except Exception:
    return False
```

Toute erreur lors de la récupération ou de la vérification du tick entraîne l'interdiction de trader.

---

## Le rôle de la méthode de bas niveau

Limite claire des responsabilités :

**`symbol_info_tick()`** :

* renvoie le dernier tick
* ne vérifie pas son exactitude
* n'évalue pas la fraîcheur des données

**`validate_tick()`** :

* vérifie les prix
* vérifie le spread
* vérifie l'âge du tick
* prend la décision d'autoriser ou non le trading

---

## Résumé

Cet exemple illustre le modèle de base du travail avec une API de bas niveau :

> **données de bas niveau → validation personnalisée → décision de trading**

La méthode `symbol_info_tick()` fournit des données de marché brutes, tandis que toute la logique de leur interprétation et de leur validation reste du côté de l'utilisateur.

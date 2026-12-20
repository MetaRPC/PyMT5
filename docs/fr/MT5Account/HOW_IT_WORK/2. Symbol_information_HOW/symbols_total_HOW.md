## symbols_total — Fonctionnement

---

## 📌 Vue d'ensemble

Cet exemple montre comment utiliser la méthode asynchrone de bas niveau `symbols_total()` pour obtenir **le nombre de symboles de trading** et calculer sur cette base l'utilisation du Market Watch.

La méthode `symbols_total()` ne renvoie qu'une valeur numérique — le nombre total de symboles. Toute l'analyse et l'interprétation sont effectuées du côté du code utilisateur.

---

## Signature de la méthode

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Points clés :

* La méthode est asynchrone et s'appelle avec `await`
* `selected_only=True` — compter uniquement les symboles du Market Watch
* `selected_only=False` — compter tous les symboles disponibles sur le serveur
* La méthode renvoie un objet contenant la valeur numérique `total`

---

## 🧩 Exemple de code — Calcul de l'utilisation du Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Utilisation du Market Watch :")
    print(f"  {used} symboles utilisés sur {total} ({usage_pct:.1f}%)")

    return result
```

Dans cet exemple, la méthode est appelée deux fois avec des paramètres différents pour comparer le nombre total de symboles et le nombre de symboles ajoutés au Market Watch.

---

## 🟢 Explication détaillée

---

### 1️⃣ Obtention du nombre total de symboles

```python
all_data = await account.symbols_total(selected_only=False)
```

À cette étape :

* un seul appel asynchrone est effectué
* le serveur renvoie le nombre de tous les symboles disponibles sur la plateforme
* la valeur est disponible dans le champ `all_data.total`

---

### 2️⃣ Obtention du nombre de symboles du Market Watch

```python
mw_data = await account.symbols_total(selected_only=True)
```

Ici, la méthode est de nouveau utilisée, mais pour une portion de données différente :

* seuls les symboles ajoutés au Market Watch sont comptés
* le résultat est également renvoyé dans le champ `mw_data.total`

---

### 3️⃣ Extraction des valeurs numériques

```python
total = all_data.total
used = mw_data.total
```

À ce stade :

* l'API n'est plus utilisée
* le travail ordinaire avec des nombres en Python suit

---

### 4️⃣ Calcul du pourcentage d'utilisation

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

Le code utilisateur :

* se protège contre la division par zéro
* calcule le pourcentage de symboles ajoutés au Market Watch

---

### 5️⃣ Construction du résultat

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

La méthode `symbols_total()` ne renvoie qu'un nombre, tandis que la structure du résultat est entièrement construite du côté de l'utilisateur.

---

## Le rôle de la méthode de bas niveau

Limite claire des responsabilités :

**`symbols_total()`** :

* renvoie le nombre de symboles
* ne compare pas les valeurs
* ne calcule pas de pourcentages
* ne tire aucune conclusion

**`calculate_mw_usage()`** :

* appelle la méthode avec différents paramètres
* compare les résultats
* effectue les calculs
* construit les statistiques

---

## Résumé

Cet exemple illustre un modèle simple mais important de travail avec une API de bas niveau :

> **obtenir des valeurs numériques → effectuer un calcul → interpréter le résultat**

La méthode `symbols_total()` fournit les données de base, tandis que toute l'analyse et les conclusions restent du côté du code utilisateur.

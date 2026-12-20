## market_book_release — Comment ça marche

---

## 📌 Vue d'ensemble

La méthode `market_book_release()` est conçue pour **mettre fin explicitement au travail avec la profondeur de marché (DOM)** d'un symbole.

Elle n'existe pas pour récupérer des données ou analyser le marché, mais pour **gérer correctement le cycle de vie du DOM en tant que ressource**.

Cette méthode doit **toujours** être appelée lorsque le travail avec le carnet d'ordres est terminé.

---

## Pourquoi market_book_release existe

Le DOM **n'est pas une requête ponctuelle**, mais une ressource active :

* il est ouvert en appelant `market_book_add()`
* maintenu par le serveur et le terminal
* consomme des ressources
* existe dans le temps

`market_book_release()` est nécessaire pour **indiquer explicitement au système** que :

> « Ce carnet d'ordres n'est plus nécessaire, les ressources peuvent être libérées »

Sans cet appel, le DOM est considéré comme actif.

---

## Signature de la méthode

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Points clés :

* la méthode est asynchrone
* fonctionne au sein d'une connexion déjà établie
* ne renvoie pas de données de marché
* ne ferme pas la connexion au serveur

---

## 🧩 Exemple de code — Désabonnement garanti via un gestionnaire de contexte

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Échec de l'abonnement au DOM de {symbol}")

        print(f"[ABONNÉ] DOM de {symbol}")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[LIBÉRÉ] DOM de {symbol}")
```

Cet exemple montre le schéma d'utilisation correct de `market_book_release()`.

---

## 🟢 Explication détaillée

---

### 1️⃣ Ouvrir le DOM

```python
await account.market_book_add(symbol)
```

Le DOM passe à l'état actif :

* le terminal commence à maintenir le carnet d'ordres
* les données deviennent disponibles via `market_book_get()`

---

### 2️⃣ Travailler avec le carnet d'ordres à l'intérieur du contexte

```python
yield
```

Dans ce bloc :

* le DOM est garanti ouvert
* vous pouvez demander son état en toute sécurité
* le code utilisateur peut se terminer de n'importe quelle manière

---

### 3️⃣ Désabonnement automatique

```python
await account.market_book_release(symbol)
```

Ce code est exécuté **toujours** :

* à la sortie normale
* sur `return`
* en cas d'exception

Il s'agit d'une garantie clé de la libération correcte des ressources.

---

## Ce que market_book_release fait et ne fait PAS

**Fait :**

* ferme le DOM du symbole
* libère les ressources du terminal et du serveur
* met fin à l'abonnement au carnet d'ordres

**Ne fait PAS :**

* ne ferme pas la connexion
* ne met pas fin à la session de trading
* n'affecte pas les autres symbols
* ne renvoie pas de données

---

## Le rôle de la méthode de bas niveau

Frontière claire des responsabilités :

**`market_book_release()`** :

* gère le cycle de vie du DOM
* met fin au travail avec la ressource

**Le code utilisateur** :

* décide quand le DOM n'est plus nécessaire
* garantit l'appel de la libération
* définit l'architecture (try/finally, gestionnaire de contexte, etc.)

---

## Résumé

La méthode `market_book_release()` a été créée dans un but précis :

> **mettre fin au travail avec le carnet d'ordres de manière explicite et sûre**

Elle n'est pas facultative et doit être considérée comme une **étape obligatoire** dans tout travail avec le DOM.

Schéma d'utilisation correct :

> **ouvrir le DOM → travailler → toujours libérer la ressource**

## symbol_name — Como funciona

---

## 📌 Visão geral

Este exemplo mostra como obter **nomes de símbolos de trading por índice** usando o método assíncrono de baixo nível `symbol_name()` e como, com base nele, construir uma lista de símbolos com tratamento de erros de forma segura.

O próprio método `symbol_name()` é muito simples — ele retorna o nome do símbolo a partir de um índice fornecido. No entanto, na prática, ele é quase sempre usado **em par com `symbols_total()`** e dentro de um loop.

---

## Assinatura do método

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Pontos principais:

* O método é assíncrono e chamado com `await`
* `index` — índice do símbolo (a numeração começa em `0`)
* `selected` determina de onde a lista de símbolos é obtida:

  * `True` — apenas os símbolos do Market Watch
  * `False` — todos os símbolos disponíveis
* O método retorna um objeto com o nome do símbolo

---

## 🧩 Exemplo de código — Obtenção segura da lista de símbolos

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Erro ao obter o símbolo no índice {i}: {e}")
                continue

        print(f"{len(symbols)} de {total} símbolos obtidos com sucesso")

    except Exception as e:
        print(f"Erro ao obter a contagem de símbolos: {e}")

    return symbols
```

Este exemplo demonstra uma forma resistente a erros de iterar pela lista de símbolos.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Obtendo a contagem de símbolos

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

Nesta etapa:

* uma chamada de baixo nível separada é realizada
* o servidor retorna o número total de símbolos
* esse valor é usado como limite do loop

Sem esta etapa, é impossível usar `symbol_name()` corretamente.

---

### 2️⃣ Iterando pelos índices

```python
for i in range(total):
```

O código itera por todos os índices possíveis:

* cada índice corresponde a um símbolo
* a ordem é determinada pelo servidor

Índices não são identificadores estáveis para os símbolos.

---

### 3️⃣ Obtendo o nome do símbolo por índice

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

Nesta etapa:

* uma chamada assíncrona é realizada
* o servidor retorna o nome do símbolo para o índice fornecido
* o nome está disponível no campo `symbol_data.name`

O método não retorna nenhuma informação adicional sobre o símbolo.

---

### 4️⃣ Tratamento local de erros

```python
except Exception as e:
    print(f"Erro ao obter o símbolo no índice {i}: {e}")
    continue
```

Aqui, uma lógica de proteção importante é implementada:

* um erro ao obter um símbolo não interrompe todo o processo
* o índice problemático é simplesmente ignorado
* o loop continua

Isso é especialmente importante ao trabalhar com listas grandes de símbolos.

---

### 5️⃣ Tratando o erro na contagem de símbolos

```python
except Exception as e:
    print(f"Erro ao obter a contagem de símbolos: {e}")
```

Se o número total de símbolos não puder ser obtido:

* a iteração posterior é impossível
* a função retorna uma lista vazia

---

## O papel do método de baixo nível

Limite claro de responsabilidade:

**`symbol_name()`**:

* retorna o nome do símbolo por índice
* não conhece o número total de símbolos
* não gerencia a iteração da lista
* não trata erros de iteração

**`get_symbols_safe()`**:

* obtém o número de símbolos
* gerencia o loop
* trata os erros
* forma a lista final

---

## Resumo

Este exemplo ilustra o padrão padrão de trabalho com métodos de baixo nível baseados em índice:

> **obter o tamanho → iterar → tratar erros → coletar o resultado**

O método `symbol_name()` fornece acesso mínimo aos dados, enquanto toda a lógica de iteração e resiliência é implementada do lado do código do usuário.

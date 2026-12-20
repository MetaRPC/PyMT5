## symbol_params_many — Como funciona

---

## 📌 Visão geral

Este exemplo mostra como usar o método assíncrono de baixo nível `symbol_params_many()` para obter **parâmetros de todos os símbolos** usando carregamento por paginação.

O método `symbol_params_many()` foi projetado para a obtenção em lote de informações de vários símbolos de uma só vez. Como o número de símbolos pode ser grande, a API usa **paginação**.

---

## Assinatura do método

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Pontos principais:

* O método é assíncrono e chamado com `await`
* Os parâmetros da solicitação são passados por meio de um objeto `SymbolParamsManyRequest`
* As configurações de paginação são especificadas na solicitação
* O método retorna uma página de dados por chamada

---

## 🧩 Exemplo de código — Iterando por todas as páginas

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"Página {page_number}: {len(data.symbol_infos)} símbolos obtidos")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Total de símbolos obtidos: {len(all_symbols)}")
    return all_symbols
```

Neste exemplo, o método `symbol_params_many()` é usado dentro de um loop para obter sequencialmente todas as páginas.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Inicializando os parâmetros de paginação

```python
page_number = 0
items_per_page = 100
```

* `page_number` especifica o número da página (a numeração começa em `0`)
* `items_per_page` determina o número máximo de símbolos por página

O tamanho da página é escolhido pelo usuário com base no equilíbrio entre velocidade e volume de dados.

---

### 2️⃣ Montando a solicitação

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

Em cada passo do loop:

* um novo objeto de solicitação é criado
* os parâmetros da página atual são definidos nele

O método não armazena o estado da paginação — todo o gerenciamento das páginas fica do lado do código do usuário.

---

### 3️⃣ Obtendo uma página de dados

```python
data = await account.symbol_params_many(request)
```

Nesta etapa:

* uma chamada assíncrona é realizada
* o servidor retorna uma página de símbolos
* a resposta contém:

  * a lista de parâmetros dos símbolos da página atual
  * o número total de símbolos (`symbols_total`)

---

### 4️⃣ Acumulando os resultados

```python
all_symbols.extend(data.symbol_infos)
```

Os dados obtidos são adicionados à lista geral.

A API não agrega as páginas automaticamente — isso é feito manualmente no código do usuário.

---

### 5️⃣ Condições de saída do loop

```python
if len(all_symbols) >= data.symbols_total:
    break
```

O loop termina quando:

* o número de símbolos coletados atinge a contagem total

---

```python
if len(data.symbol_infos) == 0:
    break
```

Verificação de segurança adicional:

* se o servidor retornou uma página vazia
* não faz sentido fazer mais solicitações

---

### 6️⃣ Avançando para a próxima página

```python
page_number += 1
```

Após processar a página atual, o número é incrementado e o loop continua.

---

## O papel do método de baixo nível

Limite claro de responsabilidade:

**`symbol_params_many()`**:

* retorna uma página de parâmetros de símbolos
* informa o número total de símbolos
* não gerencia a paginação
* não agrega os dados

**`get_all_symbols()`**:

* gerencia os números das páginas
* acumula os resultados
* determina as condições de término
* forma a lista final

---

## Resumo

Este exemplo demonstra o padrão padrão de trabalho com métodos de baixo nível paginados:

> **solicitar página → processar dados → verificar condições → solicitar a próxima página**

O método `symbol_params_many()` fornece acesso aos dados por páginas, enquanto toda a lógica de iteração e agregação é implementada do lado do código do usuário.

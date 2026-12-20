## symbol_info_string — Como funciona (SYMBOL_PATH)

---

## 📌 Visão geral

Este exemplo mostra como usar o método assíncrono de baixo nível `symbol_info_string()` para obter uma propriedade de string de um símbolo e processá-la no nível do código da aplicação.

O exemplo usa a propriedade `SYMBOL_PATH`, que descreve a localização do símbolo na hierarquia do Market Watch do terminal MetaTrader.

---

## Assinatura do método

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Pontos-chave:

* O método é assíncrono e chamado com `await`
* `symbol` — nome do símbolo de trading
* `property` especifica qual propriedade de string do símbolo obter
* O método retorna um objeto contendo o valor da propriedade de string

---

## 🧩 Exemplo de código — Obtendo e processando o caminho do símbolo

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"Caminho do símbolo: {path}")
print(f"Hierarquia: {' > '.join(folders)}")
```

Neste exemplo, o método `symbol_info_string()` é usado para obter o caminho do símbolo, após o que a string é processada em níveis separados.

---

## 🟢 Explicação detalhada

---

### 1️⃣ Solicitando a propriedade de string do símbolo

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

Nesta etapa:

* uma chamada assíncrona é realizada
* o nome do símbolo e o tipo da propriedade de string são passados ao terminal
* um objeto de resposta é retornado

O método em si não interpreta o valor — apenas retorna a string associada ao símbolo.

---

### 2️⃣ Extraindo o valor

```python
path = result.value
```

Aqui:

* `result.value` — string Python comum
* valor de exemplo:

```
Forex\\Majors\\EURUSD
```

Após esta linha, o trabalho com a API está concluído, apenas o valor local é usado em seguida.

---

### 3️⃣ Processando a string em níveis

```python
folders = path.split("\\")
```

O separador de níveis é o caractere `\\`.

O resultado é uma lista de strings:

```python
["Forex", "Majors", "EURUSD"]
```

O processamento da string é realizado inteiramente do lado do código do usuário.

---

### 4️⃣ Representação legível

```python
print(f"Hierarquia: {' > '.join(folders)}")
```

Esta etapa não está relacionada à API.

Ela é necessária apenas para:

* exibição visual da hierarquia
* depuração
* saída na interface

---

## O que SYMBOL_PATH significa

`SYMBOL_PATH` é uma descrição em string de **onde o símbolo está localizado na árvore do Market Watch** do terminal MetaTrader.

O último elemento do caminho sempre corresponde ao símbolo em si, enquanto todos os elementos anteriores são os grupos em que ele é exibido.

Por exemplo:

```
Forex\\Majors\\EURUSD
```

significa:

> o símbolo `EURUSD` está localizado no grupo `Majors`, que está no grupo `Forex`

---

## Observação importante

A estrutura de `SYMBOL_PATH`:

* não é padronizada
* pode diferir entre brokers
* pode ter profundidade diferente

Portanto, o caminho deve ser considerado como **metadados descritivos**, não como um formato rígido.

---

## Resumo

Neste exemplo, `symbol_info_string()` é usado para obter uma propriedade de string de um símbolo e processá-la no código da aplicação.

O método retorna a string sem interpretação, enquanto toda a lógica de análise e uso do valor fica inteiramente do lado do usuário.

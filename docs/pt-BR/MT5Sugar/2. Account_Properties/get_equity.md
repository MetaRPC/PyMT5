# Obter patrimônio líquido da conta (`get_equity`)

> **Método Sugar:** Retorna o patrimônio líquido atual (saldo + P/L flutuante) em uma linha.

**Informações da API:**

* **Método:** `sugar.get_equity()`
* **Retorna:** Patrimônio líquido atual como `float`
* **Camada:** ALTA (MT5Sugar)

---

## Assinatura do método

```python
async def get_equity(self) -> float
```

---

## ℹ️ Entrada / Saída

| Entrada | Tipo | Descrição |
|-------|------|-------------|
| *Nenhuma* | - | Nenhum parâmetro necessário |

| Saída | Tipo | Descrição |
|--------|------|-------------|
| `equity` | `float` | Patrimônio líquido atual (saldo + lucro flutuante) |

---

## 🏛️ Fundamentos

* **O que é:** O valor atual da conta, incluindo o lucro/prejuízo flutuante das posições abertas.
* **Por que você precisa:** Valor da conta em tempo real, cálculos de nível de margem, gestão de risco.
* **Fórmula:** Patrimônio líquido = Saldo + Lucro flutuante - Prejuízo flutuante

---

## ⚡ Nos bastidores

```
MT5Sugar.get_equity()
    ↓ chama
MT5Service.get_account_summary()
    ↓ chama
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**O que acontece:**

1. **Camada Sugar:** Método assíncrono simples que extrai o campo equity
2. **Camada Service:** Retorna a dataclass AccountSummary
3. **Camada Account:** Chamada gRPC ao terminal
4. **Resultado:** Saldo + P/L de todas as posições abertas

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Quando usar

**Gestão de risco** - Calcular o nível de margem e os fundos disponíveis

**Monitoramento de posições** - Acompanhar o valor da conta em tempo real

**Prevenção de stop-out** - Monitorar o patrimônio líquido para evitar margin calls

**Acompanhamento de desempenho** - Ver o valor total da conta, incluindo as operações abertas

**Antes de operar** - Verificar se há patrimônio líquido suficiente para novas posições

---

## 🔗 Exemplos de uso

### 1) Uso básico

```python
equity = await sugar.get_equity()
print(f"Patrimônio líquido: ${equity:.2f}")
# Saída: Patrimônio líquido: $10250.50
```

---

### 2) Comparar saldo vs patrimônio líquido

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"Saldo:         ${balance:.2f}")
print(f"Patrimônio líquido: ${equity:.2f}")
print(f"P/L flutuante: ${floating_pl:+.2f}")

# Saída:
# Saldo:         $10000.00
# Patrimônio líquido: $10250.50
# P/L flutuante: +$250.50
```

---

### 3) Monitorar o nível de margem

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Patrimônio líquido: ${equity:.2f}")
    print(f"Margem:        ${margin:.2f}")
    print(f"Nível de margem: {margin_level:.2f}%")

    if margin_level < 100:
        print("AVISO: Nível de margem baixo!")
```

---

## Métodos relacionados

**Métodos de valor da conta:**

* `get_balance()` - Saldo sem as posições abertas
* `get_floating_profit()` - Apenas o P/L das posições abertas
* `get_margin()` - Margem usada
* `get_margin_level()` - Percentual do nível de margem
* `get_account_info()` - Todos os dados da conta de uma vez

**Diferença principal:**
```python
# Saldo: Com o que você começou + operações fechadas
balance = await sugar.get_balance()

# Patrimônio líquido: Saldo + P/L flutuante (verificação da realidade)
equity = await sugar.get_equity()

# A diferença é o P/L das suas posições abertas
floating = equity - balance
```

---

## Armadilhas comuns

### 1) Usar o saldo em vez do patrimônio líquido nas verificações de margem

```python
# ERRADO - o saldo não reflete as posições abertas
balance = await sugar.get_balance()
if balance < 1000:
    print("Fundos baixos")  # Pode estar errado!

# CORRETO - o patrimônio líquido mostra o valor real da conta
equity = await sugar.get_equity()
if equity < 1000:
    print("Fundos baixos")  # Verificação precisa
```

### 2) Não considerar os prejuízos flutuantes

```python
# ERRADO - verificando apenas o saldo
balance = await sugar.get_balance()
print(f"Tenho ${balance:.2f}")  # Enganoso se as posições estiverem no prejuízo

# CORRETO - verifique o patrimônio líquido para a realidade
equity = await sugar.get_equity()
print(f"Valor real: ${equity:.2f}")  # Mostra a situação verdadeira
```

---

## Dicas profissionais

1. **O patrimônio líquido é a realidade** - Sempre use o patrimônio líquido para o valor atual da conta

2. **Fórmula do nível de margem** - (Patrimônio líquido / Margem) * 100

3. **Atenção ao stop-out** - Os brokers fecham posições quando o nível de margem cai abaixo de um limite (tipicamente 20-50%)

4. **Use get_account_info()** - Obtém patrimônio líquido, saldo e margem de uma só vez

5. **Acompanhe as mudanças do patrimônio líquido** - Monitore o patrimônio líquido ao longo do tempo para medir o desempenho

---

## 📚 Veja também

- [get_balance](get_balance.md) - Obtém o saldo atual da conta
- [get_floating_profit](get_floating_profit.md) - Obtém o lucro/prejuízo flutuante atual
- [get_margin_level](get_margin_level.md) - Obtém o percentual do nível de margem

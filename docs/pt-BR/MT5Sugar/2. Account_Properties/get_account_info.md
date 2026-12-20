# Obter informações da conta (`get_account_info`)

> **Método Sugar:** Retorna informações completas da conta como uma dataclass estruturada.

**Informações da API:**

* **Método:** `sugar.get_account_info()`
* **Retorna:** dataclass `AccountInfo` com 10 campos
* **Camada:** ALTA (MT5Sugar)

---

## Assinatura do método

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ Entrada / Saída

| Entrada | Tipo | Descrição |
|-------|------|-------------|
| *Nenhuma* | - | Nenhum parâmetro necessário |

| Saída | Tipo | Descrição |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | Informações completas da conta |

**Campos de AccountInfo:**

- `login` (int) - Número da conta
- `balance` (float) - Saldo da conta
- `equity` (float) - Patrimônio líquido atual
- `profit` (float) - P/L flutuante
- `margin` (float) - Margem usada
- `free_margin` (float) - Margem livre
- `margin_level` (float) - Nível de margem %
- `leverage` (int) - Alavancagem da conta
- `currency` (str) - Moeda da conta
- `company` (str) - Nome do broker

---

## 🏛️ Fundamentos

* **O que é:** Um único método para obter TODOS os dados da conta de uma vez.
* **Por que você precisa:** Mais eficiente do que chamar mais de 10 métodos separados.
* **Vantagem:** Uma chamada à API em vez de várias solicitações.

---

## ⚡ Nos bastidores

```
MT5Sugar.get_account_info()
    ↓ chama
MT5Service.get_account_summary()
    ↓ chama vários
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (5 chamadas internamente)
AccountHelperService + AccountInformationService
    ↓ MT5 Terminal
```

**O que acontece:**

1. **Camada Sugar:** Chama o service, envolve o resultado na dataclass AccountInfo
2. **Camada Service:** Faz 5 chamadas gRPC internas, retorna AccountSummary
3. **Camada Account:** Combina account_summary() + 4 chamadas account_info_double()
4. **Resultado:** Um snapshot completo da conta em uma única dataclass

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Quando usar

**Painel da conta** - Exibir todas as métricas da conta

**Verificações de risco** - Verificar vários parâmetros de uma vez

**Logging** - Registrar o estado completo da conta

**Tomada de decisão** - Acessar todos os dados para a lógica de trading

**Eficiência** - Substituir várias chamadas individuais

---

## 🔗 Exemplos de uso

### 1) Obter todos os dados da conta de uma vez

```python
info = await sugar.get_account_info()

print(f"Conta:        {info.login}")
print(f"Saldo:        ${info.balance:.2f}")
print(f"Patrimônio líquido: ${info.equity:.2f}")
print(f"Lucro:        ${info.profit:+.2f}")
print(f"Margem livre: ${info.free_margin:.2f}")
print(f"Nível de margem: {info.margin_level:.2f}%")
print(f"Alavancagem:  1:{info.leverage}")
print(f"Moeda:        {info.currency}")
```

---

### 2) Abordagem eficiente vs ineficiente

```python
# INEFICIENTE - 6 chamadas separadas
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# EFICIENTE - 1 chamada obtém tudo
info = await sugar.get_account_info()
# Acesse: info.balance, info.equity, info.margin, etc.
```

---

### 3) Verificação completa de saúde da conta

```python
info = await sugar.get_account_info()

print("=" * 50)
print("RELATÓRIO DE SAÚDE DA CONTA")
print("=" * 50)
print(f"Broker:        {info.company}")
print(f"Conta:         {info.login}")
print(f"Moeda:         {info.currency}")
print(f"Alavancagem:   1:{info.leverage}")
print("-" * 50)
print(f"Saldo:         ${info.balance:>12,.2f}")
print(f"Patrimônio líq.: ${info.equity:>12,.2f}")
print(f"Lucro/Prejuízo: ${info.profit:>12,.2f}")
print("-" * 50)
print(f"Margem usada:  ${info.margin:>12,.2f}")
print(f"Margem livre:  ${info.free_margin:>12,.2f}")
print(f"Nível de margem: {info.margin_level:>11.2f}%")
print("=" * 50)

# Avaliação de saúde
if info.margin_level < 100:
    status = "CRÍTICO"
elif info.margin_level < 200:
    status = "AVISO"
elif info.free_margin < 100:
    status = "MARGEM BAIXA"
else:
    status = "SAUDÁVEL"

print(f"Status: {status}")
```

---

## Métodos relacionados

**Getters individuais (menos eficientes):**

* `get_balance()` - Apenas o saldo
* `get_equity()` - Apenas o patrimônio líquido
* `get_margin()` - Apenas a margem
* `get_free_margin()` - Apenas a margem livre
* `get_margin_level()` - Apenas o nível de margem
* `get_floating_profit()` - Apenas o P/L flutuante

**Boa prática:**

```python
# Se você precisa de 1-2 valores:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# Se você precisa de 3 ou mais valores:
info = await sugar.get_account_info()
# Use info.balance, info.equity, info.margin, etc.
```

---

## Armadilhas comuns

### 1) Fazer várias chamadas quando uma basta

```python
# ERRADO - desperdício
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4 roundtrips gRPC separados!

# CORRETO - eficiente
info = await sugar.get_account_info()
# 1 chamada, acesse todos os campos
```

### 2) Não usar a dataclass corretamente

```python
# ERRADO - recriar o que já está pronto
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# Basta usar info diretamente!

# CORRETO - use a dataclass como está
info = await sugar.get_account_info()
print(f"Saldo: ${info.balance:.2f}")
print(f"Patrimônio líquido: ${info.equity:.2f}")
```

---

## Dicas profissionais

1. **Use para painéis** - Perfeito para exibir o estado completo da conta

2. **Faça cache para eficiência** - Se você precisa de vários campos, chame uma vez e reutilize

3. **Benefícios da dataclass** - Type hints, autocompletar na IDE

4. **Verifique a saúde da margem** - Use `margin_level` e `free_margin` para monitorar o risco

5. **Vantagem da chamada única** - Mais eficiente do que várias chamadas de método individuais

---

## 📚 Veja também

- [get_balance](get_balance.md) - Obtém o saldo atual da conta
- [get_equity](get_equity.md) - Obtém o patrimônio líquido (saldo + P/L flutuante)
- [get_margin](get_margin.md) - Obtém a margem usada

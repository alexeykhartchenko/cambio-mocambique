# Guia Rápido de Início - Sistema de Gestão de Câmbios

## 🚀 Configuração Rápida (5 minutos)

### 1. Configurar Firebase

1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Clique em "Adicionar projeto" e crie um novo projeto
3. Nome: "Cambio Moçambique" (ou outro de sua preferência)

#### Ativar Authentication
1. No menu lateral, clique em **Authentication**
2. Clique em "Começar"
3. Na aba "Sign-in method", ative **Email/Senha**

#### Ativar Firestore Database
1. No menu lateral, clique em **Firestore Database**
2. Clique em "Criar banco de dados"
3. Escolha "Iniciar no modo de teste" (pode mudar depois)
4. Selecione a localização mais próxima (ex: `europe-west1`)

#### Obter Configurações do Firebase
1. Clique no ícone de engrenagem ⚙️ > **Configurações do projeto**
2. Role para baixo até "Seus apps"
3. Clique no ícone **Web** (`</>`)
4. Registre o app com um apelido (ex: "cambio-web")
5. Copie as configurações mostradas

### 2. Configurar Variáveis de Ambiente

1. Na pasta `cambio-web`, crie um arquivo `.env`:

```bash
cp .env.example .env
```

2. Edite o arquivo `.env` com as configurações do Firebase:

```env
REACT_APP_FIREBASE_API_KEY=sua_api_key_aqui
REACT_APP_FIREBASE_AUTH_DOMAIN=seu-projeto.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=seu-projeto-id
REACT_APP_FIREBASE_STORAGE_BUCKET=seu-projeto.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=seu_sender_id
REACT_APP_FIREBASE_APP_ID=seu_app_id
```

### 3. Obter Chave da API de Taxas

1. Acesse [ExchangeRate-API](https://www.exchangerate-api.com/)
2. Clique em "Get Free API Key"
3. Registre-se gratuitamente
4. Copie sua API Key
5. Adicione ao arquivo `.env`:

```env
REACT_APP_EXCHANGE_RATE_API_KEY=sua_chave_aqui
```

### 4. Executar o Projeto

```bash
# Instalar dependências (se ainda não instalou)
npm install

# Iniciar servidor de desenvolvimento
npm start
```

O aplicativo abrirá em `http://localhost:3000`

## 👤 Criar Primeiro Usuário Admin

Como o sistema está vazio, você precisa criar o primeiro usuário admin manualmente:

### Opção 1: Via Firebase Console

1. No Firebase Console, vá em **Authentication** > **Users**
2. Clique em "Adicionar usuário"
3. Insira email e senha
4. Copie o UID do usuário criado

5. Vá em **Firestore Database**
6. Clique em "Iniciar coleção"
7. Nome da coleção: `users`
8. ID do documento: **cole o UID do usuário**
9. Adicione os seguintes campos:

```
email: string = seu@email.com
name: string = Seu Nome
role: string = admin
isActive: boolean = true
createdAt: timestamp = (use o valor atual)
lastLogin: timestamp = (use o valor atual)
```

### Opção 2: Via Console do Navegador

1. Abra o aplicativo em `http://localhost:3000`
2. Abra o Console do navegador (F12)
3. Cole e execute este código (ajuste os valores):

```javascript
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import app from './src/services/firebaseConfig';

const auth = getAuth(app);
const db = getFirestore(app);

// Criar usuário
const email = 'admin@cambio.mz';
const password = 'senha123456';
const name = 'Administrador';

createUserWithEmailAndPassword(auth, email, password)
  .then(async (userCredential) => {
    const user = userCredential.user;
    
    // Criar perfil no Firestore
    await setDoc(doc(db, 'users', user.uid), {
      email: email,
      name: name,
      role: 'admin',
      isActive: true,
      createdAt: serverTimestamp(),
      lastLogin: serverTimestamp()
    });
    
    console.log('Usuário admin criado com sucesso!', user.uid);
  })
  .catch((error) => {
    console.error('Erro ao criar usuário:', error);
  });
```

## 🎯 Primeiro Uso

1. **Login**: Acesse `http://localhost:3000` e faça login com o usuário admin
2. **Dashboard**: Você verá o dashboard com as estatísticas
3. **Atualizar Taxas**: Clique em "Atualizar Taxas" para buscar da API
4. **Ver Taxas**: Vá em "Taxas de Câmbio" para ver todas as taxas
5. **Adicionar Usuários**: Vá em "Usuários" para criar novos usuários

## 🔧 Próximos Passos

### Configurar Cloud Functions (Atualização Automática)

```bash
# Instalar Firebase CLI
npm install -g firebase-tools

# Fazer login no Firebase
firebase login

# Inicializar Functions
cd functions
npm install

# Voltar para a raiz e fazer deploy
cd ..
firebase deploy --only functions
```

### Configurar Regras de Produção do Firestore

1. No Firebase Console, vá em **Firestore Database** > **Regras**
2. Cole o conteúdo do arquivo `firestore.rules`
3. Clique em "Publicar"

### Deploy em Produção

```bash
# Build do projeto
npm run build

# Deploy no Firebase Hosting
firebase deploy
```

## 📞 Suporte

Se encontrar problemas:

1. Verifique se todas as variáveis de ambiente estão configuradas
2. Confirme que o Firebase está ativo e configurado
3. Verifique o console do navegador para erros
4. Consulte o README.md para mais detalhes

## 🎉 Pronto!

Seu sistema de gestão de câmbios está funcionando!

---

**Dica**: Para desenvolvimento, você pode usar o plano gratuito do Firebase e do ExchangeRate-API. Para produção, considere升级 para planos pagos conforme necessário.

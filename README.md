# 🔐 TodoCrypt

A **demonstration application** showcasing the power of **mirage-encryption** - a custom-built npm package for MongoDB Client-Side Field Level Encryption (CSFLE). This full-stack todo application serves as a practical example of how to implement enterprise-grade encryption in modern web applications using TypeScript, React, and Node.js.

> **🚀 Featured Technology**: This project demonstrates the **mirage-encryption** package - a purpose-built solution for simplifying MongoDB CSFLE implementation in Node.js applications.

## 🌐 **Live Demo**

**🎯 [Try the Live Application →](https://todocrypt.vercel.app)**

Experience the power of secure, encrypted todo management firsthand. Create an account, add todos, and see how seamlessly the encryption works behind the scenes!

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=node.js&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![npm](https://img.shields.io/badge/mirage--encryption-CB3837?style=flat&logo=npm&logoColor=white)](https://www.npmjs.com/package/mirage-encryption)

## 🌟 **About mirage-encryption**

**mirage-encryption** is a custom-developed npm package that simplifies MongoDB Client-Side Field Level Encryption (CSFLE) implementation. This TodoCrypt application serves as a **live demonstration** of how the package enables developers to:

- 🔐 **Seamlessly encrypt sensitive data** at the field level in MongoDB
- 🚀 **Simplify CSFLE setup** with an intuitive API
- 🛡️ **Implement enterprise-grade security** without complexity
- ⚡ **Maintain application performance** while ensuring data protection
- 🔧 **Integrate easily** into existing Node.js/TypeScript applications

## ✨ Features

### 🔒 **Security First (Powered by mirage-encryption)**

- **MongoDB CSFLE**: Automatic field-level encryption using the custom mirage-encryption package
- **Transparent Encryption**: Data is encrypted/decrypted seamlessly without application complexity
- **Enterprise Security**: Bank-level encryption standards for personal todo data
- **Key Management**: Secure local key management with automatic key generation
- **Schema-Based Encryption**: Configurable encryption fields via JSON schema
- **JWT Authentication**: Secure user authentication with JSON Web Tokens
- **Secure API**: Protected endpoints with authentication middleware

### 🎯 **Core Functionality**

- **User Management**: Secure user registration and login
- **Todo CRUD Operations**: Create, read, update, and delete todos
- **Task Completion**: Mark todos as complete/incomplete
- **Real-time Updates**: Instant UI updates with optimistic rendering
- **Responsive Design**: Beautiful UI that works on all devices

### 🎨 **Modern UI/UX**

- **Dark Theme**: Elegant dark mode interface
- **Smooth Animations**: Framer Motion powered transitions
- **Glassmorphism Design**: Modern glass-like UI components
- **Interactive Elements**: Hover effects and micro-interactions
- **Mobile Responsive**: Optimized for all screen sizes

## 🛠 Tech Stack

### **Frontend**

- **React 19** with TypeScript
- **Vite** for blazing fast development
- **React Router Dom** for routing
- **TailwindCSS** for styling
- **Framer Motion** for animations
- **Lucide React** for icons
- **Axios** for API calls

### **Backend**

- **mirage-encryption** (Custom Package) for MongoDB CSFLE
- **Node.js** with Express.js
- **TypeScript** for type safety
- **MongoDB** with Client-Side Field Level Encryption
- **JWT** for authentication
- **bcryptjs** for password hashing
- **Winston** for logging
- **CORS** enabled for cross-origin requests

### **DevOps & Tools**

- **ESLint** for code linting
- **tsup** for building
- **ts-node-dev** for development
- **Bruno** for API testing

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/Nikhil-Gautam-dev/TodoCrypt.git
   cd todocrypt
   ```

2. **Backend Setup**

   ```bash
   cd backend
   npm install

   # Create environment file
   cp .env.example .env
   # Update .env with your MongoDB connection string and other variables

   # Start development server
   npm run dev
   ```

3. **Frontend Setup**

   ```bash
   cd frontend/todocrypt
   npm install

   # Start development server
   npm run dev
   ```

4. **Environment Variables**

   Create a `.env` file in the backend directory:

   ```env
   PORT=8080
   MONGODB_URI=mongodb://localhost:27017/todocrypt
   JWT_SECRET=your-super-secret-jwt-key
   FRONTEND_ORIGIN=http://localhost:5173
   MONGO_DB_NAME=todocrypt
   MONGO_CRYPT_LIB_PATH=./path/to/mongo_crypt_v1.dll
   MONGO_SCHEMA_PATH=./config/schema.json
   ```

## 🔐 mirage-encryption Implementation

This project demonstrates the practical implementation of the **mirage-encryption** package, showcasing how easily MongoDB CSFLE can be integrated into a production application.

### **Key Features Demonstrated:**

#### 🛡️ **Automatic Field-Level Encryption**

```typescript
// Initialize encryption service with local KMS
const kmsProvider: IKMSProvider = {
	type: "local",
	local: {
		key: generateLocalKey(), // Automatic key generation/loading
	},
};

// Simple initialization
await encryptionService.initializeWithFile("./config/schema.json");
```

#### 🚀 **Transparent Database Operations**

```typescript
// Data is automatically encrypted/decrypted
const todoCollection =
	EncryptedMongoClient.getInstance().getCollection<ITodo>("todos");

// Standard MongoDB operations work seamlessly
await todoCollection.insertOne({
	title: "My Secret Todo", // Encrypted automatically
	description: "Sensitive data", // Encrypted automatically
	completed: false,
});
```

#### 📋 **Schema-Based Configuration**

The encryption schema is defined in `config/schema.json`, allowing you to specify exactly which fields should be encrypted without changing application code.

### **Benefits Demonstrated:**

- ✅ **Zero Application Complexity**: Encryption is transparent to business logic
- ✅ **Enterprise Security**: Bank-level encryption for personal data
- ✅ **Performance Optimized**: Minimal overhead on database operations
- ✅ **Developer Friendly**: Simple API that works like standard MongoDB
- ✅ **Production Ready**: Robust error handling and logging

## 📱 Usage

1. **Sign Up**: Create a new account with email and password
2. **Login**: Access your secure todo dashboard
3. **Create Todos**: Add new tasks with title and description
4. **Manage Tasks**: Edit, delete, or mark todos as complete
5. **Stay Organized**: View all your tasks in a beautiful interface

## 🔧 API Endpoints

### Authentication

- `POST /api/v1/auth/signup` - Register new user
- `POST /api/v1/auth/login` - User login
- `GET /api/v1/auth/me` - Get current user

### Todos

- `GET /api/v1/todos` - Get user's todos
- `POST /api/v1/todos` - Create new todo
- `GET /api/v1/todos/:id` - Get specific todo
- `PUT /api/v1/todos/:id` - Update todo
- `DELETE /api/v1/todos/:id` - Delete todo
- `PATCH /api/v1/todos/:id/complete` - Toggle todo completion

### System

- `GET /api/v1/health` - Health check

## 🏗 Project Structure

```
TodoCrypt/
├── backend/                    # Node.js backend
│   ├── src/
│   │   ├── controllers/       # Request handlers
│   │   ├── middlewares/       # Authentication & logging
│   │   ├── models/           # Data models
│   │   ├── routes/           # API routes
│   │   ├── services/         # Business logic
│   │   └── utils/            # Utilities
│   └── todo-crypt-apis/      # Bruno API collection
└── frontend/todocrypt/        # React frontend
    └── src/
        ├── api/              # API client
        ├── auth/             # Authentication logic
        ├── components/       # Reusable components
        ├── pages/            # Route components
        └── lib/              # Utilities
```

## 🔐 Security Features

- **Password Hashing**: bcryptjs with salt rounds
- **JWT Tokens**: Secure authentication tokens
- **Input Validation**: Server-side validation for all inputs
- **CORS Protection**: Configured for specific origins
- **Error Handling**: Secure error messages without data leaks
- **Request Logging**: Comprehensive request/response logging

## 🎨 UI Components

- **Glassmorphism Cards**: Modern glass-like effect
- **Animated Interactions**: Smooth hover and click animations
- **Responsive Layout**: Mobile-first design approach
- **Dark Theme**: Elegant dark mode throughout
- **Loading States**: Smooth loading indicators
- **Toast Notifications**: User feedback for actions

## 📈 Performance

- **Fast Build Times**: Vite for lightning-fast development
- **Optimized Bundles**: Tree-shaking and code splitting
- **Lazy Loading**: Components loaded on demand
- **Efficient State Management**: React Context for auth state
- **Minimal Dependencies**: Carefully selected packages

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Nikhil** - Creator of mirage-encryption

- 📦 **npm Package**: [mirage-encryption](https://www.npmjs.com/package/mirage-encryption)
- 🐙 **GitHub**: [Nikhil-Gautam-dev](https://github.com/Nikhil-Gautam-dev)
- 💼 **LinkedIn**: [Nikhil Malhotra](www.linkedin.com/in/nikhil-malhotra-80a344218)

> _"Building secure, developer-friendly solutions for MongoDB encryption"_

## 🙏 Acknowledgments

- **MongoDB Team** for Client-Side Field Level Encryption capabilities
- Icons by [Lucide](https://lucide.dev/)
- UI inspiration from modern web applications
- Security best practices from OWASP guidelines

## 🚀 Related Projects

- 📦 **[mirage-encryption](https://www.npmjs.com/package/mirage-encryption)** - The core npm package for MongoDB CSFLE simplification

---

**⭐ If you found this project helpful, please consider:**

- Giving it a star on GitHub
- Trying the [mirage-encryption](https://www.npmjs.com/package/mirage-encryption) package in your own projects
- Sharing your experience with MongoDB CSFLE implementation

#WebDevelopment #TypeScript #React #NodeJS #FullStack #Security #MongoDB #Encryption #npm #OpenSource

- UI inspiration from modern web applications
- Security best practices from OWASP guidelines

---

**⭐ If you found this project helpful, please consider giving it a star!**

#WebDevelopment #TypeScript #React #NodeJS #FullStack #Security #TodoApp #Encryption

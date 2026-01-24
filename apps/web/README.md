# React + TypeScript + Vite Template

A minimal setup to get **React** working with **Vite** and **TypeScript**, complete with **HMR** (Hot Module Replacement) and recommended **ESLint** rules.

---

## Features

- React + TypeScript integration with Vite
- Fast refresh using official React plugins
- ESLint preconfigured for TypeScript projects
- Option to expand ESLint rules for production-quality code
- Optional React Compiler support

---

## Available React Plugins

Two official plugins are available for fast refresh:

1. **[@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react)**  
   Uses **Babel** (or [OXC](https://oxc.rs) when using [rollup-vite](https://vite.dev/guide/rollup)) for fast refresh.

2. **[@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc)**  
   Uses **SWC** for fast refresh.

---

## React Compiler

The **React Compiler** is **not enabled by default** in this template due to its impact on development and build performance.  

To enable it, follow the official guide: [React Compiler Installation](https://react.dev/learn/react-compiler/installation)

---

## ESLint Configuration

### Minimal Setup

The template comes with a basic ESLint setup for TypeScript.  

### Expanding ESLint for Production

For production-level applications, enable **type-aware lint rules**:

```ts
// eslint.config.js
import { defineConfig } from 'eslint-define-config'
import tseslint from 'typescript-eslint'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Recommended type-checked rules
      tseslint.configs.recommendedTypeChecked,
      // Stricter rules (optional)
      tseslint.configs.strictTypeChecked,
      // Stylistic rules (optional)
      tseslint.configs.stylisticTypeChecked,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
])

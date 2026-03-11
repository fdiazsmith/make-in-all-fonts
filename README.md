# Soffi Figma Plugin

## About

A well-structured Figma plugin built with React + TypeScript. Features modular architecture with separate plugin/UI layers, comprehensive type definitions, and shadcn/ui components. Includes design token inspection, variable extraction, and deep analysis capabilities inspired by Tokens Studio.

## Quickstart

- Run `yarn` to install dependencies.
- Run `yarn build:watch` to start webpack in watch mode.
- Open `Figma` -> `Plugins` -> `Development` -> `Import plugin from manifest...` and choose `manifest.json` file from this repo.

## Scaffolding

**Plugin Structure:**
- `/src/plugin/` - Figma API layer (controller, handlers, utilities)
- `/src/app/` - React UI layer (components, services, types)
- `/src/app/components/features/` - Feature-specific components
- `/src/app/types/` - TypeScript interfaces and types
- `/src/app/services/` - Plugin messaging and communication

**Key Files:**
- [controller.ts](./src/plugin/controller.ts) - Main plugin entry point
- [App.tsx](./src/app/components/App.tsx) - React UI root
- [selection.ts](./src/app/types/selection.ts) - Core type definitions
- [deepInspector.ts](./src/plugin/utils/deepInspector.ts) - Token extraction logic

## Toolings

This repo is using:

- React + Webpack
- TypeScript
- Prettier precommit hook

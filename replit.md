# Meta-Cognitive Multi-Agent System

## Overview

This is a sophisticated meta-cognitive system that implements multiple AI agents working together to continuously improve their own reasoning strategies and prompt engineering capabilities. The system features a self-improving architecture where agents analyze their own performance, generate new strategies, and evolve their cognitive processes.

## System Architecture

The application follows a modern full-stack architecture with clear separation between frontend, backend, and data layers:

### Frontend (React + TypeScript)
- **Framework**: React 18 with TypeScript for type safety
- **UI Components**: ShadCN UI components with Radix UI primitives
- **Styling**: Tailwind CSS for responsive design
- **State Management**: TanStack Query for server state and React hooks for local state
- **Real-time Communication**: WebSocket connection for live updates
- **Routing**: Wouter for client-side navigation

### Backend (Node.js + Express)
- **Runtime**: Node.js with TypeScript using ESM modules
- **Framework**: Express.js for API endpoints
- **Real-time**: WebSocket server for live data streaming
- **AI Integration**: OpenAI API for agent cognitive capabilities
- **Architecture**: Service-oriented with clear separation of concerns

### Database Layer
- **ORM**: Drizzle ORM with PostgreSQL support
- **Database**: PostgreSQL (configured via Neon serverless)
- **Schema**: Type-safe database schemas with Zod validation
- **Migrations**: Drizzle migrations for schema management

## Key Components

### 1. Meta-Compiler Service
- **Purpose**: Orchestrates the self-improvement loop where agents analyze and enhance their own reasoning strategies
- **Functionality**: Manages iterative cycles of performance analysis, strategy generation, and implementation
- **Safety**: Includes emergency stop mechanisms and safety monitoring

### 2. Multi-Agent System
- **Agent-Writer**: Generates new cognitive strategies and prompt improvements
- **Agent-Critic**: Evaluates and critiques proposed strategies for safety and effectiveness
- **Agent-Integrator**: Synthesizes feedback and makes final implementation decisions
- **Communication**: Structured dialogue system with thread management

### 3. Memory and Learning System
- **Prompt Versioning**: Tracks evolution of prompts with performance metrics
- **Memory Strategies**: Stores and categorizes successful reasoning patterns
- **Test Cases**: Automated testing framework for validating improvements
- **Reasoning Logs**: Comprehensive logging of agent decision-making processes

### 4. Safety and Monitoring
- **Safety Events**: Real-time monitoring of potential issues
- **Performance Tracking**: Metrics on success rates and usage patterns
- **Emergency Controls**: Immediate shutdown capabilities
- **Audit Trail**: Complete history of all system changes

### 5. Real-time Dashboard
- **System Overview**: Live statistics and agent status monitoring
- **Interactive Controls**: Start/stop meta-compilation processes
- **Log Viewing**: Real-time streaming of reasoning logs
- **Test Management**: Execute and monitor test cases

## Data Flow

1. **Meta-Loop Initiation**: User starts meta-compilation through dashboard
2. **Agent Activation**: Writer agent analyzes current performance and generates improvement proposals
3. **Critique Phase**: Critic agent evaluates proposals for safety and effectiveness
4. **Integration**: Integrator agent synthesizes feedback and implements approved changes
5. **Testing**: Automated test cases validate new strategies
6. **Storage**: All changes, logs, and metrics are persisted to database
7. **Real-time Updates**: WebSocket streams updates to connected clients

## External Dependencies

### Core Dependencies
- **OpenAI API**: Powers the cognitive capabilities of all three agents
- **PostgreSQL**: Primary data storage via Neon serverless platform
- **Node.js Ecosystem**: Express, TypeScript, and various supporting libraries

### UI and Frontend
- **Radix UI**: Accessible component primitives
- **Tailwind CSS**: Utility-first styling framework
- **Lucide Icons**: Consistent icon library
- **TanStack Query**: Server state management

### Development Tools
- **Vite**: Fast development server and build tool
- **ESBuild**: Production bundling
- **TypeScript**: Type safety across the entire stack
- **Drizzle Kit**: Database migration and schema management

## Deployment Strategy

### Development Environment
- **Replit Integration**: Configured for seamless Replit development
- **Hot Reloading**: Vite provides instant feedback during development
- **Database**: PostgreSQL module automatically provisioned
- **Environment**: Node.js 20 runtime with TypeScript support

### Production Build
- **Frontend**: Vite builds optimized static assets
- **Backend**: ESBuild creates bundled server application
- **Database**: Drizzle migrations ensure schema consistency
- **Deployment**: Configured for autoscale deployment target

### Monitoring and Scaling
- **WebSocket Scaling**: Service designed to handle multiple concurrent connections
- **Database Optimization**: Indexed queries and connection pooling
- **Error Handling**: Comprehensive error boundaries and logging
- **Performance**: Real-time metrics and performance monitoring

## Changelog

- June 25, 2025. Initial setup
- June 25, 2025. PromptOS Meta-Cognitive System fully operational with OpenAI integration
- June 25, 2025. Meta-compiler and multi-agent dialogue systems running successfully
- June 25, 2025. Fixed meta-compilation iteration bug with agent response handling

## User Preferences

Preferred communication style: Simple, everyday language.
Architecture preference: In-memory storage preferred over database for meta-cognitive data
System design: Focus on real-time processing and ephemeral reasoning logs
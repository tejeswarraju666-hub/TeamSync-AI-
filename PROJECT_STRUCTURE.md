
# TeamSync AI Project Structure

This document provides an overview of the directory structure for the TeamSync AI application.

```
/
├── .env                  # Environment variables (kept private, contains API keys)
├── apphosting.yaml       # Configuration for Firebase App Hosting
├── components.json       # Configuration for shadcn/ui components
├── docs/
│   └── backend.json      # JSON schema defining the Firestore data models
├── firestore.rules       # Security rules for the Firestore database
├── next.config.ts        # Next.js application configuration
├── package.json          # Lists project dependencies and npm scripts
├── README.md             # General information about the project
├── tailwind.config.ts    # Configuration for Tailwind CSS styling
├── tsconfig.json         # TypeScript compiler options
└── src/
    ├── ai/               # Artificial Intelligence (AI) components using Genkit
    │   ├── dev.ts        # Development entry point for running Genkit flows
    │   ├── genkit.ts     # Main Genkit configuration and initialization
    │   └── flows/        # Directory for all AI-powered business logic
    │       ├── ai-suggested-task-distribution.ts
    │       ├── sentiment-analysis-notifications.ts
    │       └── set-user-role.ts
    │
    ├── app/              # Core application code using the Next.js App Router
    │   ├── dashboard/    # Pages and layout for the authenticated user dashboard
    │   │   ├── admin/    # Admin-only user management page
    │   │   ├── analytics/
    │   │   ├── chat/
    │   │   ├── projects/
    │   │   ├── sentiment/
    │   │   ├── settings/
    │   │   ├── tasks/
    │   │   ├── team/
    │   │   ├── layout.tsx # Layout for the entire dashboard
    │   │   └── page.tsx   # Main dashboard overview page
    │   ├── login/        # User login page
    │   │   └── page.tsx
    │   ├── signup/       # User registration page
    │   │   └── page.tsx
    │   ├── globals.css   # Global styles and CSS variables for theming
    │   ├── layout.tsx    # Root layout for the entire application
    │   └── page.tsx      # Landing page, redirects to login
    │
    ├── components/       # Reusable React components
    │   ├── dashboard/    # Components specific to the dashboard
    │   │   ├── admin/
    │   │   ├── chat-layout.tsx
    │   │   ├── header.tsx
    │   │   └── sidebar-nav.tsx
    │   └── ui/           # Core UI elements from shadcn/ui (Button, Card, etc.)
    │
    ├── firebase/         # Firebase configuration and custom hooks
    │   ├── client-provider.tsx # Client-side Firebase initialization
    │   ├── config.ts     # Firebase project configuration keys
    │   ├── error-emitter.ts # Global event emitter for Firestore errors
    │   ├── errors.ts     # Custom error classes for permission issues
    │   ├── firestore/    # Custom hooks for Firestore (useCollection, useDoc)
    │   ├── index.ts      # Main export file for Firebase utilities
    │   └── provider.tsx  # React Context provider for Firebase services
    │
    ├── hooks/            # Custom React hooks
    │   ├── use-mobile.tsx # Hook to detect if the user is on a mobile device
    │   ├── use-toast.ts  # Hook for showing toast notifications
    │   └── use-user-role.ts # Hook for getting the current user's role
    │
    └── lib/              # Library files, utilities, and data types
        ├── data.ts       # (Legacy) Placeholder data structures
        ├── placeholder-images.json # Data for placeholder images
        ├── seed-data.ts  # Logic for seeding the database with initial data
        ├── types.ts      # TypeScript type definitions for data models
        └── utils.ts      # General utility functions
```

### Key Directory Explanations

*   **`src/app`**: This is the heart of your application, containing all the pages, layouts, and routing logic as defined by the Next.js App Router. Each folder inside `/dashboard` corresponds to a specific URL path (e.g., `src/app/dashboard/team` maps to `/dashboard/team`).
*   **`src/components`**: This directory holds all your reusable UI components. The `ui` subfolder contains the base components from `shadcn/ui`, while other folders contain more complex, feature-specific components.
*   **`src/ai`**: This is where all the generative AI functionality lives. It's built with Genkit. The `flows` subdirectory contains the core logic for features like sentiment analysis and task distribution.
*   **`src/firebase`**: This folder centralizes all your Firebase setup. It includes the configuration, the React Context provider that makes Firebase available throughout the app, and custom hooks (`useCollection`, `useDoc`) for fetching real-time data from Firestore.
*   **`src/lib`**: A collection of shared code, including TypeScript types (`types.ts`), utility functions (`utils.ts`), and logic for seeding your database (`seed-data.ts`).
*   **`firestore.rules`**: A critical file that defines the security rules for your Firestore database, controlling who can read, write, and delete data.

# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.

## Architecture

This application is built with a modern tech stack, leveraging server-side capabilities for performance and AI integration. Below is a diagram illustrating the architecture.

```mermaid
graph TD
    subgraph "Browser"
        A[Next.js Frontend <br/> React Components, ShadCN UI]
    end

    subgraph "Next.js Server"
        B[Server Actions <br/> (@/app/actions.ts)]
    end

    subgraph "Genkit AI Flows"
        C["identifyHighRiskZones <br/> (Text & Data Analysis)"]
        D["analyzeCrowdImage <br/> (Vision Analysis)"]
        F["findBestExitRoute <br/> (Routing & Logistics)"]
        G["deployResources <br/> (Decision Logic)"]
    end

    subgraph "Google Cloud"
        E[Google AI <br/> (Gemini Models)]
    end

    A -- "User triggers action (e.g., button click)" --> B;
    B -- "Invokes 'analyzeRisk'" --> C;
    B -- "Invokes 'analyzeCrowdWithVision'" --> D;
    B -- "Invokes 'getBestExitRoute'" --> F;
    B -- "Invokes 'triggerManualAlertAndDeploy'" --> G;
    C -- "Sends prompt with zone data" --> E;
    D -- "Sends prompt with image data" --> E;
    F -- "Sends prompt with zone & gate data" --> E
    G -- "Sends prompt with alert data" --> E;
    D -- "Triggers resource deployment" --> G;
    E -- "Returns structured JSON data" --> C;
    E -- "Returns structured JSON data" --> D;
    E -- "Returns structured JSON data" --> F;
    E -- "Returns resource decision" --> G;
    C -- "Returns analysis to Server Action" --> B;
    D -- "Returns analysis to Server Action" --> B;
    F -- "Returns route to Server Action" --> B;
    G -- "Returns deployment plan to Server Action" --> B;
    B -- "Returns data to the frontend" --> A;

```

### Technology Stack

*   **Framework**: [Next.js](https://nextjs.org/) (with React Server Components)
*   **Language**: [TypeScript](https://www.typescriptlang.org/)
*   **AI Framework**: [Genkit](https://firebase.google.com/docs/genkit)
*   **AI Models**: [Google Gemini](https://deepmind.google/technologies/gemini/) (including vision capabilities)
*   **UI**: [ShadCN UI](https://ui.shadcn.com/)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/)

# BMad Method — Phase Outcomes

This diagram shows the four BMad Method workflow phases as a linear chain, emphasizing the key outcome artifacts each phase produces, with REQUIRED gate items highlighted and the cross-cutting "Anytime" activities shown as a loosely-connected group.

```mermaid
%% BMad Method - Outcomes of Each Workflow Phase
%% Legend: [REQUIRED] gate items use the "required" style; optional phases/items use the "optional" style.
flowchart LR

    subgraph P1["Phase 1 - Analysis (optional, grounding)"]
        direction TB
        A1["Brainstorming session"]:::optional
        A2["Research documents<br/>market / domain / technical"]:::optional
        A3["Product brief"]:::optional
        A4["PRFAQ document"]:::optional
        A_OUT(["Outcome: validated, grounded product concept"]):::outcome
        A1 --> A_OUT
        A2 --> A_OUT
        A3 --> A_OUT
        A4 --> A_OUT
    end

    subgraph P2["Phase 2 - Planning"]
        direction TB
        B1["PRD [REQUIRED]"]:::required
        B2["UX design"]:::optional
        B_OUT(["Outcome: agreed requirements + UX direction"]):::outcome
        B1 --> B_OUT
        B2 --> B_OUT
    end

    subgraph P3["Phase 3 - Solutioning"]
        direction TB
        C1["Architecture [REQUIRED]"]:::required
        C2["Epics and stories [REQUIRED]"]:::required
        C3["Readiness report [REQUIRED]"]:::required
        C_OUT(["Outcome: technical design + validated backlog, readiness gate passed"]):::outcome
        C1 --> C_OUT
        C2 --> C_OUT
        C3 --> C_OUT
    end

    subgraph P4["Phase 4 - Implementation"]
        direction TB
        D1["Sprint status / plan [REQUIRED]"]:::required
        D2["Story [REQUIRED]"]:::required
        D3["Story validation report"]:::optional
        D4["Implemented code [REQUIRED]"]:::required
        D5["Reviewed code"]:::optional
        D6["E2E test suite"]:::optional
        D7["Retrospective"]:::optional
        D_OUT(["Outcome: working, reviewed, tested software"]):::outcome
        D1 --> D_OUT
        D2 --> D_OUT
        D3 --> D_OUT
        D4 --> D_OUT
        D5 --> D_OUT
        D6 --> D_OUT
        D7 --> D_OUT
    end

    P1 --> P2 --> P3 --> P4

    subgraph ANY["Anytime - cross-cutting"]
        direction TB
        X1["Document Project"]:::anytime
        X2["Generate Project Context"]:::anytime
        X3["Quick Dev"]:::anytime
        X4["Correct Course"]:::anytime
        X5["Tech Writer docs"]:::anytime
        X_OUT(["Outcome: supporting docs / context available at any time"]):::outcome
        X1 --> X_OUT
        X2 --> X_OUT
        X3 --> X_OUT
        X4 --> X_OUT
        X5 --> X_OUT
    end

    ANY -.-> P1
    ANY -.-> P2
    ANY -.-> P3
    ANY -.-> P4

    classDef required fill:#ffe0e0,stroke:#c0392b,stroke-width:2px,color:#000;
    classDef optional fill:#eef2f7,stroke:#7f8c8d,stroke-width:1px,color:#000;
    classDef outcome fill:#e0f5e9,stroke:#27ae60,stroke-width:2px,color:#000;
    classDef anytime fill:#fff6e0,stroke:#e67e22,stroke-width:1px,color:#000;
```

> Note: This Mermaid diagram can be imported into Miro via its diagram-as-code / Mermaid feature.

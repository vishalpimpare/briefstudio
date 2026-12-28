# BriefStudio

BriefStudio is a visual workspace for turning a product brief into a delivery plan. It shows the milestones, tasks, outcomes, risks and the steps taken by a LangGraph workflow.

## Try the browser demo

The GitHub Pages site runs the demo graph in your browser. Browse eight templates, edit a brief, choose a team size and priority, generate a plan, inspect its trace, export Markdown and save recent runs in browser storage. The public demo uses templates and does not call an LLM. Live LLM mode requires the Node server described below.

The first visit opens a guided tour. Use **Take a tour** to replay it. Separate admin and client demo entry pages show different workspace views. The admin view can change template visibility in the current browser. These views do not authenticate users or restrict access and are intended for portfolio demonstrations only.

Workspace pages have shareable addresses such as [Template library](https://vishalpimpare.github.io/briefstudio/#templates), [Admin demo entry](https://vishalpimpare.github.io/briefstudio/#admin) and [Client demo entry](https://vishalpimpare.github.io/briefstudio/#client). Browser back and forward navigation works between pages.

## Retrieval augmented generation

Open the [Knowledge library](https://vishalpimpare.github.io/briefstudio/#knowledge) to browse six example notes or add up to five custom references. Paste text or load a .txt or .md file of up to 6,000 characters. Custom references are saved in the current browser. Review them before saving and avoid private customer data.

When you generate a plan, the Retrieve step splits notes into overlapping chunks and ranks them by matching words in the brief. It returns up to three excerpts. The plan shows the retrieved text and source IDs, and the Markdown export includes them. No match is also a valid result.

The GitHub Pages demo uses deterministic templates and adds a reference review task. It does not call an LLM. In local live mode, the server receives the reference documents, retrieves excerpts and passes them to the LangChain model during drafting and refinement. The model is asked to cite the source IDs it uses. Each displayed reference shows the words that matched the brief so you can judge why it was selected. Review model claims and citations before sharing a plan. Retrieval uses keyword matching and ignores very common terms, so it can miss related concepts or return imperfect matches. There is no embedding model or vector database.

To try it, add a note with terms from a project brief, generate the plan, then open **Retrieved references** or **Run trace**. Run `npm test` for the retrieval and planning checks.

The delivery schedule allocates working days across three phases and reserves 20% of estimated team capacity for review and delays. Weeks use five working days and months use approximately twenty. Owners, dependencies, acceptance criteria and customer next steps are provided for review. These are planning assumptions, and actual effort and dates must be confirmed with the team.

## What makes it an agentic project?

The graph classifies the brief, drafts a plan and checks its structure. If the review finds gaps, the graph routes the plan through one refinement and checks again. It then returns the plan and the execution trace. In live mode a LangChain agent can call a local planning guide tool and produce structured output. The review checks that cited source IDs appeared in retrieval. It cannot decide whether a cited passage truly supports a statement or whether the plan is factually correct.

Demo mode runs locally with deterministic templates. It does not call a model and does not require an API key. The example deliberately leaves outcomes blank in the draft so the refinement path is visible.

Demo categories use keyword matches in the title and description. Title matches carry more weight. When scores tie, operations takes priority over analytics, followed by product. This helps an inventory dashboard use an operations plan. The rules are a starting point and can still misclassify mixed briefs.

## Run locally

Install Node.js 22.12 or newer and open a terminal in this folder.

```sh
npm install
npm run dev
```

Open http://localhost:3000 in your browser. On Windows PowerShell, use `npm.cmd install` and `npm.cmd run dev` if PowerShell blocks the npm script.

Choose a sample or edit the brief, then select **Generate delivery plan**. Open **Run trace** to see the steps. **Run history** saves up to 20 runs in your browser. Use Ctrl+C in the terminal to stop the server.

## Optional live model

Copy `.env.example` to `.env`. On PowerShell use

```powershell
Copy-Item .env.example .env
```

Set `OPENAI_API_KEY` to your own API key and add `ENABLE_LIVE_MODEL=true` to the file. You can change `OPENAI_MODEL` to a model available to your account. Restart the server and select **Live LLM** in the form. Live mode sends the brief to the model provider and can incur API charges. Keep the key in `.env`, which Git ignores. Never put it in frontend code or commit it.

For a public portfolio demo, leave live mode disabled unless you have separately arranged access and usage controls. Demo mode works without a provider account.

## Production build

```sh
npm run build
npm start
```

The server serves the built interface at http://localhost:3000. Set `PORT` to change the port. A Node hosting service can run `npm install && npm run build` as the build command and `npm start` as the start command.

## Project map

| Path | Purpose |
| --- | --- |
| `src/main.tsx` | React screens, brief form, results and browser history |
| `src/styles.css` | Responsive layout and visual design |
| `src/Icons.tsx` | Shared SVG icons and brand mark |
| `public/favicon.svg` | BriefStudio browser tab icon |
| `src/TemplatesPage.tsx` | Searchable template library |
| `src/WorkspaceTour.tsx` | Guided tour and replay |
| `src/RolePortal.tsx` | Separate demo portal views |
| `src/DeliveryDetails.tsx` | Schedule, assumptions and next steps |
| `shared/templates.mjs` | Curated project templates |
| `shared/delivery.mjs` | Working day and capacity estimates |
| `shared/retrieval.mjs` | Example notes, chunking and keyword retrieval |
| `src/KnowledgePage.tsx` | Browser reference library |
| `src/types.ts` | Frontend data types and sample briefs |
| `server/index.mjs` | Express server and API routes |
| `server/workflow.mjs` | LangGraph nodes, review routing, LangChain agent and guide tool |
| `shared/planning.mjs` | Graph and demo logic shared by the browser and server |
| `src/api.ts` | Selects the browser demo or server and exports plans |
| `vite.config.ts` | Vite and React configuration |

## GitHub Pages deployment

The workflow in `.github/workflows/pages.yml` builds the browser demo and deploys it when changes reach `main`. In repository Settings, Pages must use GitHub Actions as its source. The expected project URL is https://vishalpimpare.github.io/briefstudio/ once deployment succeeds.

## Learn the flow

1. The browser sends a brief to `POST /api/run`.
2. The server validates the fields and invokes the graph.
3. Understand selects a category. Retrieve finds relevant reference excerpts. Draft uses a template or the live agent with those excerpts.
4. Review checks the number of milestones and the presence of tasks, outcomes and risks.
5. A failed review routes to Refine once. Deliver returns the plan, issues and trace.
6. React displays the result and stores explicitly generated runs in local browser storage.

## Limitations

Demo plans use templates and are not tailored by an LLM. Live output may be inaccurate and needs human review. The review checks structure and citation IDs, but cannot verify factual accuracy or whether cited passages support each statement. History is local to the browser, not shared across devices. The live integration requires a provider account and has not been exercised without a key.

## Portfolio walkthrough

Show a sample brief, generate a plan, open the trace and explain the conditional review loop. In the README for your GitHub profile, describe your own contributions and what you learned. Add a short screen recording and a deployed demo link when available.

See [PORTFOLIO.md](./PORTFOLIO.md) for a learning path and ideas for your next projects.

## Publish your repository

Create an empty repository named `briefstudio` on GitHub. Review the files before publishing. From this folder, run the following commands after replacing the example URL with your repository URL.

```sh
git init
git add .
git commit -m "Build BriefStudio planning workspace"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/briefstudio.git
git push -u origin main
```

For a hosted demo, connect the repository to a Node hosting service. Use `npm install && npm run build` for the build command and `npm start` for the start command. Leave live mode disabled for the public demo.

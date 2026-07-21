<h1 align="center">InsightBoard</h1>

<p align="center"><i>Drop in a CSV, get a visual analytical report — 100% in the browser, nothing leaves the client.</i></p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-C8A24A?style=flat-square" alt="MIT">
  <img src="https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React">
  <img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite">
  <img src="https://img.shields.io/badge/Recharts-22B5BF?style=flat-square" alt="Recharts">
  <img src="https://img.shields.io/badge/status-flagship-2ea44f?style=flat-square" alt="flagship">
</p>

<p align="center">
  🚀 <a href="https://top-2-insight-board-generador-repor.vercel.app"><b>Live demo</b></a>
</p>

## The problem

Most "upload your data" analytics tools ship your file to a server. For anything sensitive that's a non-starter. InsightBoard does the whole thing **client-side**: the CSV is parsed, profiled and charted in your browser, and **no data ever leaves the machine** — the same privacy-first stance behind the rest of my work.

## Features

- **CSV → report in one drop** — column profiling, distributions and summary stats, automatically.
- **Interactive charts** — built with Recharts, responsive out of the box.
- **100% client-side** — no backend, no upload, no data exfiltration.
- **Instant** — runs on static hosting; nothing to provision.

## Architecture

```mermaid
flowchart LR
    A[User CSV] --> B[In-browser parser]
    B --> C[Profiling + stats]
    C --> D[Recharts visualizations]
    D --> E[Analytical report]
    style A fill:#0B0B0D,color:#F3EFE6
    style E fill:#0B0B0D,color:#C8A24A
```

## Quickstart

```bash
git clone https://github.com/akhanER2000/TOP2_InsightBoard_Generador_Reportes_Anal-ticos_Automatizados.git
cd TOP2_InsightBoard_Generador_Reportes_Anal-ticos_Automatizados
npm install
npm run dev
```

## Stack

JavaScript · React · Vite · Recharts

## Status & roadmap

`status: flagship` · complete, deployed on Vercel. Next: export-to-PDF and more chart types.

## License & contact

MIT © 2026 Akhan Lorenzo Espinoza Rojas
[Portfolio](https://cs-portfolio-psi-topaz.vercel.app) · [LinkedIn](https://www.linkedin.com/in/akhan-espinoza)

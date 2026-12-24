# AI Automation for Business — Companion Repository

Companion implementation for the 30-chapter book **AI Automation for Business**.

## Status
The book contains 50 instructional workflows. The source ZIPs for Chapters 27–30 are available in the associated ChatGPT conversation; Chapters 1–26 require recovery and verification before they can be checked in. Do not treat an unpopulated chapter as completed.

## Repository layout
- `chapters/ch27/` — Enterprise AI automation platform (Workflow 47 extension)
- `chapters/ch28/` — AI security, privacy and responsible automation (Workflow 48)
- `chapters/ch29/` — Production deployment, monitoring and optimization (Workflow 49)
- `chapters/ch30/` — Enterprise automation command centre (Workflow 50)

## Principles
Examples are educational and offline-first. Do not deploy directly to production. Never commit API keys, credentials, customer data or local databases.

## Verification
Run each chapter's `python -m unittest discover -s tests -v` after its implementation files are present.

## Publication
This repository is a companion to the book manuscript, not a production-certified automation product.

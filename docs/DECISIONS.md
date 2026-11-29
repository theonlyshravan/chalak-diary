# Decisions Log

One entry per decision. Newest at the bottom. Mem0 gets a short copy of each entry.

## D1: Rules-based command parser, not an LLM
Amounts must never be guessed. A deterministic parser is testable and free to run. Revisit only after the MVP works.

## D2: Browser speech APIs for the prototype
Free and no keys. Behind a `VoiceService` interface so Sarvam or BHASHINI can replace it later.

## D3: Local storage, no backend
Enough for a prototype and a demo. Repository interface allows a backend later.

## D4: Graphify not used for now
It maps code structure, and the repo has no code yet. Reconsider only if the codebase is large enough that agents need help navigating it.

## D5: Status lives in the repo, not in Mem0
Mem0 extraction is fuzzy and can lag. The repo is exact and visible to every agent and to the human.

## D6: Odia and Telugu are best-effort
Hindi and English are guaranteed. Other languages fall back to the text field with a prompt in that language.

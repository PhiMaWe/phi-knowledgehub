# Security notes for this fork

State on 2027-01-01, production packages of `server`, `collector` and `frontend`.

## Pins to keep when merging AnythingLLM

- `resolutions` in `server/package.json` and `collector/package.json` hold patched versions of nested packages. On a conflict keep the higher version, then run `yarn install`.
- `sharp` must stay a single version. Two copies bring two libvips libraries, which clash in one process.
- `officeparser` 4 and 5 have open advisories. Version 8 has a different API, see `collector/processSingleFile/convert/asOfficeMime.js`. It needs Node 24.22.1 or newer on the 24 line.

## Known advisories left open

| Package | Comes from | Why it is still here |
|---|---|---|
| `expr-eval` (critical, no fix) | `@langchain/community` | Not loaded: the app only requires the Ollama and GitHub loaders, and neither requires it. |
| `protobufjs` 6 | `@xenova/transformers` | Needs the move to `@huggingface/transformers`. |
| `@langchain/core`, `langchain`, `langsmith`, `zod` 3 | old LangChain packages | Needs the LangChain upgrade in AnythingLLM. |
| `domutils`, `parse5` | `cheerio`, `html-to-text` | No compatible fixed version. |
| `image-size` | `pptxgenjs` | No compatible fixed version. |
| `extract-zip`, `basic-ftp` | `puppeteer` | Only used when Puppeteer downloads a browser or uses a PAC proxy. |
| `effect` | `prisma` CLI | The Docker image removes the CLI. |
| `react-router` 6 | `frontend` | Fixed only in version 7. |

# Deep Chili Classifier

A client-side web application that classifies **142 chili pepper varieties** directly in the browser using a ResNet-18 ONNX model powered by [`onnxruntime-web`](https://onnxruntime.ai/).

Images never leave your device — all preprocessing and neural network inference run locally in your browser via WebAssembly.

## Features

- **In-browser inference**: Loads a 48 MB ResNet-18 ONNX model (`src/chili-resnet18.onnx`) on demand using the ONNX Runtime WebAssembly (`wasm`) backend.
- **142 chili varieties**: Supports 142 pepper cultivars (from *7 Pot Barrackpore* to *Wiri Wiri Pepper*), each with a reference thumbnail in `public/images/`.
- **Drag-and-drop or camera input**: Upload or take a photo in the 224×224 dropzone (`react-dropzone` + `blueimp-load-image` with EXIF orientation and center-crop handling).
- **Top-5 predictions**: Computes softmax probabilities over model logits and displays the top 5 matching chili varieties with confidence percentages and thumbnails.

## Tech Stack

- **UI**: React 19, Material UI (`@mui/material`, `@mui/icons-material`), `react-dropzone`
- **ML Inference**: `onnxruntime-web` (WASM backend), `ndarray`, `ndarray-ops`, `blueimp-load-image`
- **Build & Tooling**: Vite 8, Vitest 4, React Testing Library, `jsdom`, `gh-pages`

## Getting Started

### Prerequisites

- Node.js (with `npm`)

### Installation

```bash
npm install
```

### Development Server

```bash
npm run dev
# or
npm start
```

Vite serves the app under the configured base path `/ChiliClassifier/` (see `vite.config.js`). A custom Vite plugin serves the ONNX Runtime Web `.mjs` and `.wasm` assets from `node_modules/onnxruntime-web/dist` at `/ChiliClassifier/ort/`.

### Running Tests

```bash
npm test
```

Runs the Vitest suite (`vitest run`) across:
- `src/components/App.test.jsx` — App layout, header, and FAQ accordions
- `src/components/Classifier.test.jsx` — Model loading lifecycle and end-to-end image classification flow
- `src/components/DropImageCard.test.jsx` — Dropzone file validation, `DropzoneIcon`, and snackbar states
- `src/components/Predictions.test.jsx` — Softmax top-5 ranking and `Scorecard` rendering
- `src/components/utils.test.js` — Class/thumbnail consistency (`public/images/`), name formatting, ImageNet preprocessing, ONNX session warmup, and image loading

### Production Build & Deployment

```bash
npm run build    # Outputs static bundle and ORT assets to build/
npm run preview  # Preview the production build locally
npm run deploy   # Build and publish build/ to GitHub Pages via gh-pages
```

## Project Structure

```text
├── index.html                  # Vite entry HTML
├── vite.config.js              # Vite + Vitest config and ORT WASM asset plugin
├── package.json                # Dependencies and npm scripts
├── pic_selector.py             # Helper script to copy reference thumbnails from chili_pics/
├── public/
│   ├── images/                 # 142 reference chili thumbnails (<Class_Name>.jpg)
│   ├── manifest.json           # Web app manifest
│   ├── favicon.ico
│   └── robots.txt
└── src/
    ├── index.jsx               # React root and service worker registration
    ├── serviceWorker.js        # Optional CRA-style service worker helper
    ├── chili-resnet18.onnx     # ResNet-18 ONNX model used by the app
    ├── chili-resnet18-quantized.onnx
    └── components/
        ├── App.jsx             # Top bar, Classifier container, and FAQ accordions
        ├── Classifier.jsx      # Model loading, image state, and inference orchestration
        ├── DropImageCard.jsx   # 224x224 drag-and-drop image canvas
        ├── DropzoneIcon.jsx    # Dropzone status icon
        ├── Predictions.jsx     # Softmax top-5 computation
        ├── Scorecard.jsx       # Top-5 prediction list UI
        ├── Snackbars.jsx       # Info and loading status snackbars
        ├── classes.js          # Ordered list of 142 chili class labels
        ├── utils.js            # ONNX loading/warmup, ImageNet preprocessing, image fetching
        └── *.test.jsx / *.test.js
```

## Credits

- Machine learning workflow and training concepts from the [fast.ai course](https://course.fast.ai/).
- Web app template inspired by [David Pfahler's `react-ml-app`](https://github.com/davidpfahler/react-ml-app/).

# ADY Web Editor

ADY Web Editor is an independent web application for inspecting, editing, and exporting `.ady` room-calibration files compatible with Audyssey MultEQ.

## 🎯 Overview


ADY Web Editor allows users:

- **Edit MultEQ \*.ady files** - Modify Audyssey room correction calibration files
- **Analyze speaker frequency response** - Visualize and understand audio equipment performance
- **Adjust target curves** - Fine-tune audio calibration parameters
- **Export configurations** - Save modified calibration settings

## 🚀 Live Version

Available online at: **https://audyssey.pages.dev**

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/vladi_ed)

## Using the editor

1. Choose **Import ADY**, drop an `.ady` file onto the editor, or choose
   **Load Example** to explore the interface.
2. Select a channel and edit its settings or target curve.
3. In the target-point list, click **Save** to apply your edits. If you change
   curves, load another file, or move a graph point with a draft open, the editor
   asks whether to discard it.
4. Choose **Export** to save an `.ady` copy. Fix any highlighted invalid values
   first.
5. Open the exported copy in MultEQ and check the calibration before transferring
   it to your receiver.

## 🛠️ Technology Stack

### Core Framework
- **Angular 22** - Application framework and build system
- **TypeScript 6** - Type-safe development

### UI Components
- **Angular Material** - Material Design components

### Data Visualization
- **Highcharts** - Advanced charting library for frequency response visualization

### Audio Processing
- **FFT.js** - Fast Fourier Transform library for audio signal processing
- **Web Workers** - Background processing for intensive calculations

## 📁 Project Structure

```
src/
├── app/
│   ├── channel-info/              # Channel settings and validation
│   ├── channel-selector/          # Audio channel selection
│   ├── contact/                   # Feedback dialog
│   ├── export-support/            # Contribution prompt
│   ├── target-curve-points/       # Target-point list editor
│   ├── whats-new/                 # Release dialog and highlights
│   ├── helper-functions/          # Import, export, graph processing, Worker
│   ├── interfaces/                # TypeScript data models
│   └── app.component.*            # Main application component
└── assets/
    ├── example-2-subs.ady         # Built-in sample calibration
    ├── favicon-options/          # Alternative favicon assets
    └── ...                       # Images, icons, and link previews
functions/                        # Cloudflare Pages API handlers
research/                         # Local research and release-planning material
```

## 🎵 Audio Processing Features

### Supported File Formats
- **MultEQ .ady files** - Audyssey room correction calibration files created by the Android or iOS app
- **Audyssey One .ady files** - Experimental support

### Core Capabilities

#### 1. Channel Processing
- Multi-channel audio analysis
- Channel-specific frequency response visualization
- Individual channel calibration adjustments

#### 2. Frequency Response Analysis
- Real-time FFT processing
- Frequency domain visualization
- Magnitude response charts with optional smoothing
- First-measurement and compatible-measurement averaging modes

#### 3. Target Curve Management
- Custom target curve creation
- Curve point manipulation

Target Curve Points offers speaker presets derived from
`AcoustiX`. The preset selector is only available for speaker
channels. No subwoofer presets are included.
Choose a preset and click **Load preset** to apply it immediately to the current
correction channel's points, graph, and ADY data. Manual point edits still use **Save**.
Shared subwoofer outputs use their shared correction curve. Speaker presets match
their shape using the current HF rolloff setting.
Midrange compensation and the estimated low-frequency
rolloff apply on top of the preset independently. Reload a speaker preset after changing
the global HF rolloff setting to match it again.

All editable points use a 20 Hz lower limit and ±12 dB gain limits. Each speaker
preset includes a description of its source shape in the TypeScript catalog;
descriptions are not displayed in the UI. Selecting a preset does not apply it
until **Load preset** is clicked.

Presets fit anchor positions and gains, then remove redundant points individually
or in groups, keeping up to 0.5 dB sampled deviation. Frequencies use whole Hz and
gains are rounded to 0.1 dB. Speaker offsets for both HF rolloffs
are generated from research files.

The displayed target curve is an approximation and does not reproduce Audyssey's
native DSP or generate receiver filters.

## Data sent by the current application

The editor reads ADY files and calculates graphs locally.

Automatic import statistics are disabled.

The browser stores the theme, last acknowledged release version, and export
counter in local storage.

## 🔧 Development

### Architecture

The application follows Angular's component-based architecture with:

- **Feature Components** - Modular UI components for specific functionality
- **Helper Functions** - Utility libraries for audio processing
- **Web Workers** - Background processing for intensive calculations
- **Custom Pipes** - Data transformation and formatting
- **TypeScript Interfaces** - Strong typing for audio data models

### Key Components

#### Channel Selector
Manages audio channel selection and routing for multi-channel audio systems.

#### Target Curve Points
Handles target curve data manipulation with custom pipes for audio processing.

#### Helper Functions
- **AFR Processing** - Audio Frequency Response calculations
- **Audyssey Interface** - File format parsing and generation
- **Crossover Processing** - Speaker crossover analysis
- **Background Calculator** - Web Worker for intensive computations

## 📊 Data Visualization

### Highcharts Integration
- Interactive frequency response charts
- Real-time data updates
- Zoom and pan functionality
- Chart image export (PNG and SVG)

### Mathematical Processing
- Fast Fourier Transform (FFT) analysis
- Digital signal processing algorithms
- Statistical analysis of audio data
- Curve fitting and interpolation

## 🤝 Contributing

For a bug report, use the in-app feedback form or
[GitHub Issues](https://github.com/Vladi-ed/Audyssey-Web-Editor/issues). Include the
app version, browser and OS versions, steps to reproduce, and expected versus
actual behavior. If a sample ADY is needed, share a copy with personal details and
device identifiers removed; avoid publishing your original calibration.

Before preparing a code contribution, contact the maintainer to agree in writing
on permission to modify the code and on the rights needed to incorporate your
contribution. Bug reports and suggestions are welcome without a code contribution.
These instructions do not grant a general license to modify or redistribute the
editor or automatically transfer ownership of contributions.

## 📄 License

Copyright (c) 2023-2026 Vladi Ed. **All rights reserved.** See [LICENSE](LICENSE).

The Git history includes contributions from
[drumminj/Audyssey-Web-Editor](https://github.com/drumminj/Audyssey-Web-Editor).

ADY Web Editor is independent and is not affiliated with or endorsed by Audyssey Laboratories.
Audyssey and MultEQ are trademarks of Audyssey Laboratories, Inc.

## 👨‍💻 Author

**Vladi Ed** - Audio engineer and web developer

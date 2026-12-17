// Generated from research/AcoustiX/target_curves; do not copy the source files into assets.
// Regenerate with: node research/scripts/generate-target-curve-presets.cjs
// Maximum sampled shape error: 0.48 dB; 0.1 dB gains; MRC and cutoff remain separate.
// Whole-Hz frequencies. Descriptions document source shapes and are not displayed in the UI.
import { formatTargetCurvePoint } from '../helper-functions/target-curve-point';

export interface TargetCurvePreset {
    name: string;
    filename: string;
    description: string;
    points: {
        curve1: readonly (readonly [number, number])[];
        curve2: readonly (readonly [number, number])[];
    };
}

export const targetCurvePresets: readonly TargetCurvePreset[] = [
    {
        name: "Flat",
        filename: "Flat.txt",
        description: "Flat target across 20 Hz–20 kHz, with no bass shelf or treble tilt.",
        points: {
            curve1: [[20,0], [4034,0], [12435,2.3], [16149,4.1], [20000,6.9]],
            curve2: [[20,0], [4603,0.2], [12020,2.9], [20000,6.1]],
        },
    },
    {
        name: "AcoustiX default",
        filename: "AcoustiX_default.txt",
        description: "AcoustiX default balance: about +5 dB in deep bass, tapering through the mids to gently reduced treble.",
        points: {
            curve1: [[20,5.1], [454,0.9], [7652,-0.4], [15356,1.5], [20000,4.6]],
            curve2: [[20,5.1], [449,1], [5575,-0.6], [12911,1.4], [20000,3.8]],
        },
    },
    {
        name: "Bruel Kjear",
        filename: "Bruel Kjear.txt",
        description: "Gentle downward tilt from about +3 dB in the bass to −3 dB in the upper treble.",
        points: {
            curve1: [[20,2.9], [79,2.7], [8848,-0.9], [15343,0.7], [20000,3.8]],
            curve2: [[20,2.9], [87,2.7], [7259,-0.8], [13676,0.9], [20000,3]],
        },
    },
    {
        name: "ChrisBope Movie v2",
        filename: "ChrisBope Movie v2.txt",
        description: "Movie profile with a broad bass lift of about +6 dB and a mild treble reduction.",
        points: {
            curve1: [[20,5.9], [764,0.5], [3939,-0.5], [11425,0.9], [15987,2.7], [20000,5.7]],
            curve2: [[20,5.9], [789,0.4], [4633,-0.4], [12621,2], [20000,4.9]],
        },
    },
    {
        name: "ChrisBope Music 5.5dB",
        filename: "ChrisBope Music 5.5dB.txt",
        description: "Music profile with about +6 dB at 20 Hz, tapering to a shared midrange and gently reduced treble.",
        points: {
            curve1: [[20,6.1], [286,0.7], [7007,-0.1], [15588,2.2], [20000,5.2]],
            curve2: [[20,6.1], [251,0.9], [5067,-0.3], [13797,2.3], [20000,4.4]],
        },
    },
    {
        name: "ChrisBope Music 5dB",
        filename: "ChrisBope Music 5dB.txt",
        description: "Music profile with about +5.7 dB at 20 Hz, tapering to a shared midrange and gently reduced treble.",
        points: {
            curve1: [[20,5.7], [277,0.8], [6209,-0.3], [15314,2.1], [20000,5.2]],
            curve2: [[20,5.7], [294,0.8], [5259,-0.3], [13397,2.2], [20000,4.4]],
        },
    },
    {
        name: "ChrisBope Music 6.5dB",
        filename: "ChrisBope Music 6.5dB.txt",
        description: "Music profile with about +7 dB at 20 Hz, tapering to a shared midrange and gently reduced treble.",
        points: {
            curve1: [[20,7], [208,1], [5831,-0.3], [15349,2.1], [20000,5.2]],
            curve2: [[20,7], [217,0.9], [5446,-0.3], [12685,2], [20000,4.4]],
        },
    },
    {
        name: "ChrisBope Music 6dB",
        filename: "ChrisBope Music 6dB.txt",
        description: "Music profile with about +6.5 dB at 20 Hz, tapering to a shared midrange and gently reduced treble.",
        points: {
            curve1: [[20,6.5], [243,0.8], [7116,-0.1], [15447,2.2], [20000,5.2]],
            curve2: [[20,6.5], [234,0.9], [5539,-0.2], [14050,2.4], [20000,4.4]],
        },
    },
    {
        name: "ChrisBope Music 7dB",
        filename: "ChrisBope Music 7dB.txt",
        description: "Music profile with about +7.5 dB at 20 Hz, tapering to a shared midrange and gently reduced treble.",
        points: {
            curve1: [[20,7.5], [181,1.1], [7070,-0.1], [15458,2.2], [20000,5.2]],
            curve2: [[20,7.5], [184,1.1], [5231,-0.3], [13825,2.3], [20000,4.4]],
        },
    },
    {
        name: "Dirac Harman 4dB",
        filename: "Dirac Harman 4dB.txt",
        description: "About +4 dB of deep-bass lift, returning to nearly flat mids and treble.",
        points: {
            curve1: [[20,4], [574,-0.2], [4258,0.1], [11219,2], [16102,3.9], [20000,6.9]],
            curve2: [[20,4], [566,-0.1], [4578,0.2], [12526,3.1], [20000,6.1]],
        },
    },
    {
        name: "Dirac Harman 6dB",
        filename: "Dirac Harman 6dB.txt",
        description: "About +6 dB of deep-bass lift, returning to nearly flat mids and treble.",
        points: {
            curve1: [[20,5.9], [46,5.7], [253,0], [4028,0], [11509,2], [16257,4], [20000,6.9]],
            curve2: [[20,5.9], [39,5.9], [294,-0.1], [5253,0.4], [13392,3.4], [20000,6.1]],
        },
    },
    {
        name: "Dirac Harman 8dB",
        filename: "Dirac Harman 8dB.txt",
        description: "About +8 dB of deep-bass lift, returning to nearly flat mids and treble.",
        points: {
            curve1: [[20,7.9], [29,7.9], [398,-0.2], [4273,0.1], [11498,2], [16028,3.9], [20000,6.8]],
            curve2: [[20,7.9], [39,7.8], [290,0], [4394,0.1], [11767,2.8], [20000,6]],
        },
    },
    {
        name: "Dolby Atmos Music",
        filename: "Dolby Atmos Music.txt",
        description: "Mild bass lift of about +2 dB with a progressive treble decline reaching about −6 dB at 20 kHz.",
        points: {
            curve1: [[20,1.8], [1006,0.8], [7901,-1.3], [15704,-1.1], [20000,1]],
            curve2: [[20,1.8], [1062,0.8], [6652,-1.1], [20000,0.2]],
        },
    },
    {
        name: "Harman Kardon",
        filename: "Harman Kardon.txt",
        description: "Strong bass lift of about +8 dB, tapering through the mids with a mild treble reduction.",
        points: {
            curve1: [[20,7.6], [29,7.7], [438,0.7], [5115,-0.4], [11922,0.9], [16261,2.6], [20000,5.4]],
            curve2: [[20,7.6], [32,7.6], [407,0.7], [5171,-0.4], [12886,1.9], [20000,4.6]],
        },
    },
    {
        name: "not Dr Toole",
        filename: "not Dr Toole.txt",
        description: "Broad bass lift of about +3 dB with nearly neutral mids and a small treble reduction; retains the source label.",
        points: {
            curve1: [[20,3], [4784,-0.3], [11251,1.1], [16119,3], [20000,6]],
            curve2: [[20,3], [4575,-0.3], [12383,2.1], [20000,5.2]],
        },
    },
    {
        name: "rTings",
        filename: "rTings.txt",
        description: "Broad bass lift of about +7 dB, tapering through the mids toward about −3 dB in the upper treble.",
        points: {
            curve1: [[20,6.9], [630,0.8], [6988,-0.8], [15585,1.2], [20000,4.1]],
            curve2: [[20,6.9], [609,0.8], [5938,-0.7], [14322,1.5], [20000,3.3]],
        },
    },
];

export function getPresetPoints(preset: TargetCurvePreset, curveType?: 1 | 2): string[] {
    const points = curveType === 1 ? preset.points.curve1 : preset.points.curve2;
    return points.map(([frequency, gain]) => formatTargetCurvePoint(frequency, gain));
}

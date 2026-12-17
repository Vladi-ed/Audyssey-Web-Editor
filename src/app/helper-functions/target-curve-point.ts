// .ady files store each target curve point as a "{frequency, gain}" string.

// The editor shows every point as a form row, so keep curves small.
export const maxTargetCurvePoints = 100;

// Strict format check for editor validation; captures the frequency and gain text.
export const targetCurvePointPattern = /^\{([^,]*),([^}]*)}$/;

// Returns the raw text parts, so editor drafts keep exactly what the user typed.
export function splitTargetCurvePoint(text: string): [string, string | undefined] {
    const [frequency, gain] = text.replace(/[{}]/g, '').split(',');
    return [frequency, gain];
}

export function parseTargetCurvePoint(text: string): { frequency: number; gain: number } {
    const [frequency, gain] = splitTargetCurvePoint(text);
    return { frequency: Number(frequency), gain: Number(gain) };
}

export function formatTargetCurvePoint(frequency: number | string, gain: number | string): string {
    return `{${frequency}, ${gain}}`;
}

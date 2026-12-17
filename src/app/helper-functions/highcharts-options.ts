import type { Options, Point, SeriesOptionsType } from 'highcharts';

const tooltipHeaderFormat = '<div class="tooltip-header">{series.name}</div>';
const chartFont = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

export const chartFrequencyRange = { min: 11, max: 24000 };
const targetMarkerLineWidth = { desktop: 1.4, mobile: 2 };
const targetMarkerRadius = { desktop: 6, mobile: 9 };

export function getChartMotionOptions(reducedMotion: boolean): Options {
    return {
        chart: { animation: !reducedMotion },
        plotOptions: { series: { animation: reducedMotion ? false : { duration: 1000 } } },
        tooltip: { animation: { duration: reducedMotion ? 0 : 300 } },
    };
}

export const initOptions: Options = {
    credits: {
        style: { opacity: 0.45 },
    },
    responsive: {
        rules: [
            {
                condition: { maxWidth: 640 },
                chartOptions: {
                    chart: {
                        spacingLeft: 4,
                        spacingRight: 8,
                    },
                    yAxis: {
                        title: { text: '' },
                    },
                },
            },
            {
                condition: { maxWidth: 395 },
                chartOptions: {
                    chart: {
                        spacingLeft: 0,
                        spacingRight: 0,
                        spacingTop: 0,
                        spacingBottom: 4,
                        marginLeft: -1,
                        marginRight: 0,
                        marginTop: -1,
                    },
                    subtitle: { text: '' },
                    xAxis: {
                        title: { margin: 6 },
                    },
                    yAxis: {
                        enabled: false,
                        labels: { enabled: false },
                    },
                },
            },
        ],
    },
    chart: {
        style: {
            fontFamily: chartFont,
        },
        plotBorderWidth: 1,
        zooming: {
            type: 'x',
            resetButton: {
                position: {
                    align: 'right',
                    verticalAlign: 'top',
                    x: -60,
                    y: 6,
                },
            },
        },
        spacingTop: 18,
        spacingRight: 16,
        panKey: 'shift',
        panning: {
            enabled: true,
        },
    },
    exporting: {
        sourceWidth: 1920,
        buttons: {
            contextButton: {
                menuItems: ['viewFullscreen', 'downloadPNG', 'downloadSVG'],
                x: -10,
                y: 1,
                theme: {
                    fill: 'transparent',
                    stroke: 'transparent',
                }
            },
        },
        chartOptions: {
            title: {
                style: {
                    fontFamily: chartFont,
                    fontSize: '20px'
                }
            }
        }
    },
    accessibility: { enabled: false },
    title: {
        text: '',
        style: { fontSize: '16px', fontWeight: '600' },
        // style: { color: '#14181f', fontSize: '16px', fontWeight: '600' }
    },
    subtitle: {
        text: '',
        style: { fontSize: '13px' },
        // style: { color: '#525b68', fontSize: '13px' }
    },
    tooltip: {
        showDelay: 180,
        hideDelay: 0,
        borderRadius: 8,
        shadow: false,
        style: { fontSize: '13px' },
        headerFormat: tooltipHeaderFormat,
        useHTML: true,
        pointFormatter(this: Point) {
            const { x, y, color } = this;
            if (y == null) return '';

            const frequency = x > 1000 ? `${(x / 1000).toFixed(2)} kHz` : `${Math.round(x)} Hz`;
            const amplitude = `${y > 0 ? '+' : ''}${y.toFixed(1)} dB`;
            const markerColor = typeof color === 'string' ? color : 'currentColor';

            return `
                <div class="tooltip-values">
                    <div>Frequency: <b>${frequency}</b></div>
                    <div>Amplitude: <b>${amplitude}</b> <span style="color: ${markerColor}">●</span></div>
                </div>`;
        },
    },
    xAxis: {
        ...chartFrequencyRange,
        type: 'logarithmic',
        title: { text: 'Frequency (Hz)', style: { fontSize: '13px' } },
        labels: { style: { fontSize: '12px' } },
        crosshair: { color: 'rgba(82, 91, 104, 0.35)', dashStyle: 'ShortDash' },
    },
    yAxis: {
        min: -20,
        max: 25,
        title: { text: 'Amplitude (dB)', style: { fontSize: '13px' } },
        labels: { style: { fontSize: '12px' } },
        crosshair: { color: 'rgba(82, 91, 104, 0.35)', dashStyle: 'ShortDash' },
    },
    legend: { enabled: false },
};

const lightChartTheme = {
    background: '#ffffff',
    plotBackground: '#fafbfc',
    plotBorder: '#e4e8ef',
    borderRadius: 8,
    text: '#14181f',
    label: '#525b68',
    axisTitle: '#525b68',
    axisLine: '#bcc5d3',
    xGrid: '#e9edf2',
    yGrid: '#e9edf2',
    minorGrid: '#f2f4f7',
    tooltipBackground: '#ffffff',
    tooltipBorder: '#bcc5d3',
    buttonHover: 'rgba(20, 24, 31, 0.08)',
    buttonSelect: 'rgba(20, 24, 31, 0.12)',
    plotBand: 'rgba(20, 24, 31, 0.05)',
    measurementLineWidth: 1, // boost module renders only 1px lineWidth
    zones: { low: '#f79d5c', normal: '#719f20', high: '#d98f52', veryHigh: '#ff0000', peak: '#c93737' },
    subwoofer: '#6b7280',
    subwooferLineWidth: 1.2,
    target: '#2553c7',
    markerStroke: '#ffffff',
};

const darkChartTheme = {
    background: 'transparent',
    plotBackground: 'rgba(4, 15, 32, 0.34)',
    plotBorder: 'rgba(102, 142, 191, 0.22)',
    borderRadius: 12,
    text: '#eef5ff',
    label: '#9baac1',
    axisTitle: '#7f90aa',
    axisLine: '#3b526f',
    xGrid: 'rgba(95, 134, 181, 0.12)',
    yGrid: 'rgba(95, 134, 181, 0.14)',
    minorGrid: 'rgba(95, 134, 181, 0.06)',
    tooltipBackground: 'rgba(7, 20, 40, 0.96)',
    tooltipBorder: '#41688f',
    buttonHover: 'rgba(69, 215, 255, 0.14)',
    buttonSelect: 'rgba(69, 215, 255, 0.22)',
    plotBand: 'rgba(155, 170, 193, 0.07)',
    measurementLineWidth: 1.5,
    zones: { low: '#f5a65b', normal: '#5ec962', high: '#f09c4d', veryHigh: '#ff5c5c', peak: '#e04848' },
    subwoofer: '#ffbd54',
    subwooferLineWidth: 1.5,
    target: '#a77bff',
    markerStroke: '#f3edff',
};

export function getPlotBandStyle(dark: boolean) {
    const theme = dark ? darkChartTheme : lightChartTheme;
    return {
        color: theme.plotBand,
        labelStyle: { color: theme.label, fontSize: '11px', textOverflow: 'none', whiteSpace: 'nowrap' } as const,
    };
}

export function getChartTheme(dark: boolean, mobile: boolean) {
    const theme = dark ? darkChartTheme : lightChartTheme;
    const axis = {
        title: { style: { color: theme.axisTitle } },
        labels: { style: { color: theme.label } },
        lineColor: theme.axisLine,
    };

    return {
        palette: { colorScheme: dark ? 'dark' : 'light' },
        chart: {
            backgroundColor: theme.background,
            plotBackgroundColor: theme.plotBackground,
            plotBorderColor: theme.plotBorder,
            borderRadius: theme.borderRadius,
        },
        title: { style: { color: theme.text } },
        subtitle: { style: { color: theme.label } },
        tooltip: {
            backgroundColor: theme.tooltipBackground,
            borderColor: theme.tooltipBorder,
            style: { color: theme.text },
        },
        xAxis: {
            ...axis,
            tickColor: theme.axisLine,
            gridLineColor: theme.xGrid,
            minorGridLineColor: theme.minorGrid,
        },
        yAxis: { ...axis, gridLineColor: theme.yGrid },
        exporting: {
            buttons: {
                contextButton: {
                    symbolStroke: theme.label,
                    theme: {
                        states: {
                            hover: { fill: theme.buttonHover },
                            select: { fill: theme.buttonSelect },
                        },
                    },
                },
            },
        },
        series: getSeriesTheme(theme, mobile),
    } satisfies Options;
}

function getSeriesTheme(theme: typeof lightChartTheme, mobile: boolean) {
    const size = mobile ? 'mobile' : 'desktop';
    return [
        {
            color: theme.zones.normal,
            lineWidth: theme.measurementLineWidth,
            zones: [
                { value: -10, color: theme.zones.low },
                { value: 5, color: theme.zones.normal },
                { value: 10, color: theme.zones.high },
                { value: 20, color: theme.zones.veryHigh },
                { color: theme.zones.peak },
            ],
        },
        { color: theme.subwoofer, lineWidth: theme.subwooferLineWidth },
        { color: theme.target },
        {
            color: theme.target,
            marker: {
                enabled: true,
                lineWidth: targetMarkerLineWidth[size],
                lineColor: theme.markerStroke,
                fillColor: theme.target,
                radius: targetMarkerRadius[size],
                symbol: 'circle',
                states: { hover: { radiusPlus: 2 } },
            },
        },
    ] as SeriesOptionsType[];
}

export const seriesOptions: SeriesOptionsType[] = [
    {
        name: 'Selected Channel',
        data: [],
        type: 'line',
        allowPointSelect: true,
        marker: {
            enabled: false,
            states: {
                hover: {
                    enabled: false,
                }
            }
        },
        // dataGrouping: {
        //   // doesn't work well on logarithmic scale (and module import required)
        //   // https://github.com/highcharts/highcharts/issues/20547
        //   // enabled: true,
        //   groupPixelWidth: 10
        // },
    },
    {
        name: 'Subwoofer',
        data: [],
        dashStyle: 'ShortDash',
        type: 'spline',
    },
    {
        name: 'Target curve',
        data: [],
        type: 'spline',
        lineWidth: 2.5,
        marker: { enabled: false, states: { hover: { enabled: false } } },
        enableMouseTracking: false,
    },
    {
        name: 'Target curve',
        data: [],
        type: 'scatter',
        linkedTo: ':previous',
        tooltip: { headerFormat: tooltipHeaderFormat },
        zIndex: 3,
        dragDrop: {
            draggableY: true,
            dragMaxY: 12,
            dragMinY: -12,
            dragPrecisionY: 0.1,
            dragPrecisionX: 1,
        },
        stickyTracking: false,
    }
];

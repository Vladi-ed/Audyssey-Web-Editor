import type { Options, Point, SeriesOptionsType } from 'highcharts';

const tooltipHeaderFormat = '<div class="tooltip-header">{series.name}</div>';
const chartFont = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

export const initOptions: Options = {
    palette: {
        colorScheme: 'light',
    },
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
                        marginLeft: 0,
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
                        title: { text: '' },
                    },
                },
            },
        ],
    },
    chart: {
        animation: true,
        style: {
            fontFamily: chartFont,
        },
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
                symbolStroke: '#525b68',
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
        // style: { color: '#14181f', fontSize: '16px', fontWeight: '600' }
    },
    subtitle: {
        text: '',
        // style: { color: '#525b68', fontSize: '13px' }
    },
    tooltip: {
        showDelay: 180,
        hideDelay: 0,
        backgroundColor: '#ffffff',
        borderColor: '#bcc5d3',
        borderRadius: 8,
        shadow: false,
        style: { color: '#14181f', fontSize: '13px' },
        headerFormat: tooltipHeaderFormat,
        pointFormatter: function (this: Point) {
            const freqStr = this!.x > 1000
                ? `${(this!.x / 1000).toFixed(2)} kHz`
                : `${Math.round(this!.x)} Hz`;
            return `
          <div style="font-variant-numeric: tabular-nums; line-height: 1.5">
            <div>Frequency: <b>${freqStr}</b></div>
            <div>Amplitude: <b>${this!.y! > 0 ? '+' : ''}${this!.y!.toFixed(1)} dB</b> <span style="color: ${this!.color}; font-size: 14px">●</span></div>
          </div>`;
        },
        useHTML: true,
    },
    xAxis: {
        min: 20,
        max: 20000,
        type: 'logarithmic',
        title: { text: 'Frequency (Hz)', style: { color: '#525b68', fontSize: '13px' } },
        lineColor: '#bcc5d3',
        tickColor: '#bcc5d3',
        gridLineColor: '#e9edf2',
        minorGridLineColor: '#f2f4f7',
        labels: { style: { color: '#525b68', fontSize: '12px' } },
        crosshair: { color: 'rgba(82, 91, 104, 0.35)', dashStyle: 'ShortDash' },
    },
    yAxis: {
        min: -20,
        max: 25,
        title: { text: 'Amplitude (dB)', style: { color: '#525b68', fontSize: '13px' } },
        gridLineColor: '#e9edf2',
        lineColor: '#bcc5d3',
        labels: { style: { color: '#525b68', fontSize: '12px' } },
        crosshair: { color: 'rgba(82, 91, 104, 0.35)', dashStyle: 'ShortDash' },
    },
    legend: { enabled: false },
};

export const lightChartTheme: Options = {
    palette: { colorScheme: 'light' },
    chart: {
        backgroundColor: '#ffffff',
        plotBackgroundColor: '#fafbfc',
        plotBorderColor: '#e4e8ef',
        plotBorderWidth: 1,
        borderRadius: 8,
        style: { fontFamily: chartFont },
    },
    title: { style: { color: '#14181f', fontSize: '16px', fontWeight: '600' } },
    subtitle: { style: { color: '#525b68', fontSize: '13px' } },
    tooltip: {
        backgroundColor: '#ffffff',
        borderColor: '#bcc5d3',
        borderRadius: 8,
        style: { color: '#14181f' },
    },
    xAxis: {
        title: { style: { color: '#525b68' } },
        lineColor: '#bcc5d3',
        tickColor: '#bcc5d3',
        gridLineColor: '#e9edf2',
        minorGridLineColor: '#f2f4f7',
        labels: { style: { color: '#525b68' } },
    },
    yAxis: {
        title: { style: { color: '#525b68' } },
        gridLineColor: '#e9edf2',
        lineColor: '#bcc5d3',
        labels: { style: { color: '#525b68' } },
    },
    exporting: {
        buttons: {
            contextButton: {
                symbolStroke: '#525b68',
                theme: {
                    fill: 'transparent',
                    stroke: 'transparent',
                    states: {
                        hover: { fill: 'rgba(20, 24, 31, 0.08)' },
                        select: { fill: 'rgba(20, 24, 31, 0.12)' },
                    },
                },
            },
        },
    },
};

export const darkChartTheme: Options = {
    palette: { colorScheme: 'dark' },
    chart: {
        backgroundColor: 'transparent',
        plotBackgroundColor: 'rgba(4, 15, 32, 0.34)',
        plotBorderColor: 'rgba(102, 142, 191, 0.22)',
        plotBorderWidth: 1,
        borderRadius: 12,
        style: { fontFamily: chartFont },
    },
    title: { style: { color: '#eef5ff', fontSize: '16px', fontWeight: '600' } },
    subtitle: { style: { color: '#9baac1', fontSize: '13px' } },
    tooltip: {
        backgroundColor: 'rgba(7, 20, 40, 0.96)',
        borderColor: '#41688f',
        borderRadius: 8,
        style: { color: '#eef5ff' },
    },
    xAxis: {
        title: { style: { color: '#7f90aa' } },
        lineColor: '#3b526f',
        tickColor: '#3b526f',
        gridLineColor: 'rgba(95, 134, 181, 0.12)',
        minorGridLineColor: 'rgba(95, 134, 181, 0.06)',
        labels: { style: { color: '#9baac1' } },
    },
    yAxis: {
        title: { style: { color: '#7f90aa' } },
        gridLineColor: 'rgba(95, 134, 181, 0.14)',
        lineColor: '#3b526f',
        labels: { style: { color: '#9baac1' } },
    },
    exporting: {
        buttons: {
            contextButton: {
                symbolStroke: '#9baac1',
                theme: {
                    fill: 'transparent',
                    stroke: 'transparent',
                    states: {
                        hover: { fill: 'rgba(69, 215, 255, 0.14)' },
                        select: { fill: 'rgba(69, 215, 255, 0.22)' },
                    },
                },
            },
        },
    },
};

export const seriesOptions: SeriesOptionsType[] = [
    {
        name: 'Selected Channel',
        data: [],
        type: 'line',
        lineWidth: 1, // boost module renders only 1px lineWidth
        color: '#719f20',
        showInNavigator: true,
        dashStyle: 'Solid',
        zoneAxis: 'y',
        allowPointSelect: true,
        marker: {
            enabled: false,
            states: {
                hover: {
                    enabled: false,
                }
            }
        },
        zones: [
            { value: -10, color: '#f79d5c' },
            { value: 5, color: '#719f20' },
            { value: 10, color: '#d98f52' },
            { value: 20, color: '#ff0000' },
            { color: '#c93737' },
        ],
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
        lineWidth: 0.8,
        type: 'spline',
        color: '#6b7280',
    },
    {
        name: 'Target curve',
        data: [],
        type: 'spline',
        color: '#2553c7',
        lineWidth: 2.5,
        marker: { enabled: false, states: { hover: { enabled: false } } },
        enableMouseTracking: false,
        dragDrop: { draggableX: false, draggableY: false },
    },
    {
        name: 'Target curve',
        data: [],
        type: 'scatter',
        linkedTo: ':previous',
        color: '#2553c7',
        tooltip: { headerFormat: tooltipHeaderFormat },
        zIndex: 3,
        marker: {
            enabled: true,
            lineWidth: 1.5,
            lineColor: '#ffffff',
            fillColor: '#2553c7',
            radius: 6,
            symbol: 'circle'
        },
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

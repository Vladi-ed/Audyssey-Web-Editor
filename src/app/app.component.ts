import { afterNextRender, ChangeDetectorRef, Component, computed, DestroyRef, effect, ElementRef, inject, OnDestroy, viewChild } from '@angular/core';
import { AudysseyInterface } from './interfaces/audyssey-interface';
import { DetectedChannel } from './interfaces/detected-channel';
import { decodeChannelName } from './helper-functions/decode-channel-name';

import type Highcharts from 'highcharts/esm/highcharts';
import { HighchartsChartComponent } from 'highcharts-angular';
import { darkChartTheme, lightChartTheme, seriesOptions } from './helper-functions/highcharts-options';
import { tooltipOptions } from './helper-functions/material-options';
import { decodeCrossover } from './helper-functions/decode-crossover';
import { exportFile } from './helper-functions/export-file';
import { calculateTargetCurve, getBaseCurveValue } from './helper-functions/calculate-target-curve';
import { prepareTargetCurvePointsForSave } from './helper-functions/target-curve-boundaries';
import { estimateTargetCutoffs } from './helper-functions/target-curve-cutoff';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatOption, MatRipple } from '@angular/material/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { MatSelect, MatSelectChange } from '@angular/material/select';
import { MatCheckbox } from '@angular/material/checkbox';
import { ChannelSelectorComponent } from './channel-selector/channel-selector.component';
import { ChannelInfoComponent } from './channel-info/channel-info.component';
import { TargetCurvePointsComponent } from './target-curve-points/target-curve-points.component';
import { DOCUMENT } from '@angular/common';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { DecodeEqTypePipe } from './helper-functions/decode-eq-type.pipe';
import { MAT_TOOLTIP_DEFAULT_OPTIONS, MatTooltip } from '@angular/material/tooltip';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { version } from '../../package.json';
import { AdyFileLoader } from './helper-functions/ady-file-loader';
import type { ChannelGraphData } from './helper-functions/calculate-points';
import { ExportSupportComponent } from './export-support/export-support.component';
import { ContactComponent } from './contact/contact.component';
import {
    getCorrectionChannels,
    getSharedSubwooferOutputs,
    isSubwoofer,
    resolveCorrectionChannel
} from './helper-functions/correction-channel';

const importStatsEnabled = false;

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrl: './app.component.scss',
    host: {
        '(dragenter)': 'onDragEnter($event)',
        '(dragover)': '$event.preventDefault()',
        '(dragleave)': 'onDragLeave($event)',
        '(drop)': 'onDragDrop($event)',
    },
    providers: [{ provide: MAT_TOOLTIP_DEFAULT_OPTIONS, useValue: tooltipOptions }],
    imports: [MatCard, MatCardContent, MatRipple, MatExpansionModule, MatFormField, MatLabel, MatInput, FormsModule, MatSelect, MatOption, MatCheckbox, ChannelSelectorComponent, ChannelInfoComponent, TargetCurvePointsComponent, HighchartsChartComponent, DecodeEqTypePipe, MatTooltip, ExportSupportComponent]
})
export class AppComponent implements OnDestroy {
    readonly appVersion = version;
    private breakpointObserver = inject(BreakpointObserver);
    readonly isMobileLayout = toSignal(
        this.breakpointObserver.observe('(max-width: 680px)').pipe(map(state => state.matches)),
        { initialValue: this.breakpointObserver.isMatched('(max-width: 680px)') }
    );
    private dialog = inject(MatDialog);
    private destroyRef = inject(DestroyRef);
    private whatsNewOpen = false;
    private readonly whatsNewStorageKey = 'ady-editor.whats-new.seen-version';
    private channelInfo = viewChild(ChannelInfoComponent);
    private targetCurvePoints = viewChild(TargetCurvePointsComponent);
    hasInvalidEdits = computed(() => !!this.channelInfo()?.hasInvalidEdits()
        || !!this.targetCurvePoints()?.hasInvalidEdits());
    private chartObj?: Highcharts.Chart;
    private chartHost = viewChild('chartHost', { read: ElementRef });
    private chartResize?: { pointerId: number; offset: number };
    private snackBar = inject(MatSnackBar);
    private cdr = inject(ChangeDetectorRef);
    private document = inject(DOCUMENT);
    private readonly themeStorageKey = 'ady-editor.theme';
    private readonly statsSentStorageKey = 'ady-editor.stats-sent';
    private dragDepth = 0;
    darkThemeEnabled = false;
    subwooferOverlayEnabled = false;
    showSupportPrompt = false;
    isSaving = false;
    isDragOver = false;

    constructor() {
        try {
            this.darkThemeEnabled = localStorage.getItem(this.themeStorageKey) === 'dark';
        } catch {
            // Keep the default theme when browser storage is unavailable.
        }
        this.syncColorScheme();

        effect(() => {
            this.isMobileLayout();
            if (this.chartObj) this.applyChartTheme();
        });

        afterNextRender(() => {
            const timer = setTimeout(() => {
                try {
                    const seenVersion = localStorage.getItem(this.whatsNewStorageKey);
                    if (seenVersion !== this.appVersion) void this.openWhatsNew(seenVersion, true);
                } catch {
                    // Skip auto-opening release notes when storage is blocked.
                }
            }, 1500);
            this.destroyRef.onDestroy(() => clearTimeout(timer));
        });
    }

    openContact() {
        const multEqTypes: Record<number, string> = {
            0: 'MultiEQ',
            1: 'MultiEQ XT',
            2: 'MultiEQ XT32',
        };
        this.dialog.open(ContactComponent, {
            width: '520px',
            maxWidth: 'calc(100vw - 48px)',
            maxHeight: '85vh',
            panelClass: 'whats-new-panel',
            ariaLabelledBy: 'contact-title',
            data: {
                model: this.audysseyData.targetModelName,
                multEqType: this.audysseyData.enMultEQType !== undefined
                    ? multEqTypes[this.audysseyData.enMultEQType]
                    : undefined,
                channels: this.audysseyData.detectedChannels.map(channel => channel.commandId),
                appVersion: this.appVersion,
            },
        });
    }

    async openWhatsNew(seenVersion: string | null = null, announcement = false) {
        if (this.whatsNewOpen) return;
        this.whatsNewOpen = true;
        try {
            const { WhatsNewComponent, getReleaseHighlights } = await import('./whats-new/whats-new.component');
            if (this.destroyRef.destroyed) return;
            if (getReleaseHighlights(this.appVersion, seenVersion).length === 0) {
                this.acknowledgeWhatsNew();
                return;
            }
            const dialog = this.dialog.open(WhatsNewComponent, {
                width: '620px',
                maxWidth: 'calc(100vw - 48px)',
                maxHeight: '80vh',
                panelClass: 'whats-new-panel',
                ariaLabelledBy: 'whats-new-title',
                autoFocus: 'first-heading',
                data: { seenVersion, announcement },
            });
            dialog.afterClosed().subscribe(() => {
                this.acknowledgeWhatsNew();
            });
        } catch (error) {
            this.whatsNewOpen = false;
            console.warn('Could not load release highlights.', error);
            this.snackBar.open('Could not load what’s new. Please try again.', 'Dismiss', { duration: 5000 });
        }
    }

    private acknowledgeWhatsNew() {
        this.whatsNewOpen = false;
        try {
            localStorage.setItem(this.whatsNewStorageKey, this.appVersion);
        } catch {
            // Ignore storage write failures in restricted browsing modes.
        }
    }

    chartOptions: Highcharts.Options = { series: seriesOptions.map(series => ({ ...series })) };
    audysseyData: AudysseyInterface = { detectedChannels: [] };
    loadedFileName?: string;
    calculatedChannelsData?: Map<number, ChannelGraphData>;
    private targetCurveCutoffs = new Map<number, number>();
    selectedChannelRaw?: DetectedChannel;
    private chartLogarithmicScale = true;
    private graphSmoothEnabled = false;
    private averageMeasurementsEnabled = false;
    private selectionToRestore: number[] = [];
    private fileLoader = new AdyFileLoader({
        accepted: (data, filename) => {
            // Keep IDs while clearing old objects, including across overlapping loads.
            if (this.selectedChannelRaw) {
                this.selectionToRestore = [this.selectedChannelRaw.enChannelType];
                const selectedChannel = this.selectedChannel;
                if (selectedChannel && selectedChannel !== this.selectedChannelRaw) {
                    this.selectionToRestore.push(selectedChannel.enChannelType);
                }
            }
            this.audysseyData = data;
            this.loadedFileName = filename;
            this.selectedChannelRaw = undefined;
            this.calculatedChannelsData = undefined;
            this.targetCurveCutoffs.clear();
            this.subwooferOverlayEnabled = false;
            this.updateChart();
            this.chartObj?.zoomOut();
            // setTimeout(() => this.chartObj?.reflow(), 0);
        },
        processed: measurements => {
            this.calculatedChannelsData = measurements;
            const firstMeasurements = new Map(
                Array.from(measurements, ([channelType, data]) => [channelType, data.first])
            );
            this.targetCurveCutoffs = estimateTargetCutoffs(this.correctionChannels, firstMeasurements);
            this.selectedChannelRaw = this.selectionToRestore
                .map(id => this.audysseyData.detectedChannels.find(channel => channel.enChannelType === id))
                .find(channel => channel !== undefined) ?? this.correctionChannels[0];
            this.updateChart();
        },
        loadingChanged: () => this.syncLoading(),
        error: (message, cause) => {
            this.snackBar.open(message, 'Dismiss', { duration: 5000 });
            if (cause) console.warn(cause);
        },
    });

    isSubwoofer = isSubwoofer;

    get isLoading(): boolean {
        return this.fileLoader.isLoading;
    }

    // The correction owner can differ from the selected physical output.
    get selectedChannel(): DetectedChannel | undefined {
        return resolveCorrectionChannel(this.selectedChannelRaw, this.audysseyData.detectedChannels, this.audysseyData.subwooferMode);
    }

    private get selectedChannelCutoff(): number {
        return this.targetCurveCutoffs.get(this.selectedChannel?.enChannelType ?? -1) ?? 0;
    }

    get correctionChannels(): DetectedChannel[] {
        return getCorrectionChannels(this.audysseyData.detectedChannels, this.audysseyData.subwooferMode);
    }

    get sharedSubwooferOutputs(): DetectedChannel[] {
        return getSharedSubwooferOutputs(this.selectedChannelRaw, this.audysseyData.detectedChannels, this.audysseyData.subwooferMode);
    }

    get sharedSubwooferOutputNames(): string {
        return this.sharedSubwooferOutputs.map(channel => `SW${channel.enChannelType - 53}`).join(', ');
    }

    get selectedOutputName(): string {
        if (!this.selectedChannelRaw) return '';
        return this.selectedChannelRaw.commandId;
    }

    correctionChannelName = (channel: DetectedChannel): string =>
        getSharedSubwooferOutputs(channel, this.audysseyData.detectedChannels, this.audysseyData.subwooferMode).length > 1
            ? 'Subwoofers' : decodeChannelName(channel.commandId, channel.enChannelType);

    get correctionCurveTooltip(): string {
        if (this.sharedSubwooferOutputs.length > 1) {
            return `${this.selectedOutputName} selected · Shared correction for ${this.sharedSubwooferOutputNames}`;
        }
        return this.selectedChannelRaw && !this.selectedChannel
            ? 'Shared subwoofer curve unavailable: the primary subwoofer entry is missing. Output settings remain editable.' : '';
    }

    selectCorrectionChannel(channel: DetectedChannel): boolean {
        if (this.isLoading) return false;
        if (this.selectedChannel === channel) return true;
        if (!this.confirmLeavingCurveDraft('Discard your unapplied target curve edits and switch channels?')) return false;
        this.selectedChannelRaw = channel;
        this.updateChart();
        return true;
    }

    selectChartChannel(event: MatSelectChange) {
        if (!this.selectCorrectionChannel(event.value)) {
            event.source.value = this.selectedChannel;
        }
    }

    private confirmLeavingCurveDraft(message: string): boolean {
        return !this.targetCurvePoints()?.showSaveBtn || window.confirm(message);
    }

    selectSubwooferOutput(channel: DetectedChannel) {
        if (this.isLoading) return;
        if (!this.sharedSubwooferOutputs.includes(channel)) return;
        this.selectedChannelRaw = channel;
        this.updateChart();
    }

    get chartHeight() {
        return this.chartObj?.chartHeight ?? 260;
    }

    startChartResize(event: PointerEvent) {
        if (event.button !== 0 || this.chartResize) return;
        (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
        this.chartResize = { pointerId: event.pointerId, offset: event.pageY - this.chartHeight };
    }

    resizeChart(event: PointerEvent) {
        if (this.chartResize?.pointerId !== event.pointerId) return;
        this.setChartHeight(event.pageY - this.chartResize.offset);
    }

    endChartResize(event: PointerEvent) {
        if (this.chartResize?.pointerId === event.pointerId) this.chartResize = undefined;
    }

    setChartHeight(height?: number) {
        const host: HTMLElement | undefined = this.chartHost()?.nativeElement;
        if (!host) return;
        const pixels = height === undefined ? null : Math.max(260, Math.min(2000, Math.round(height)));
        host.style.setProperty('--chart-height', pixels === null ? null : pixels + 'px');
        this.chartObj?.reflow();
    }

    chartCallback: Highcharts.ChartCallbackFunction = (chart) => {
        let draggedPointX: number;
        // draggable point series
        chart.series[3].update({
            type: 'scatter',
            point: {
                events: {
                    dragStart: function () {
                        draggedPointX = this.x as number;
                    },
                    drag: (event) => {
                        const selectedChannel = this.selectedChannel;
                        const values = event.newPointId ? event.newPoints[event.newPointId]?.newValues : undefined;
                        const y = values?.['y'];
                        if (this.isLoading || !selectedChannel || typeof y !== 'number') return false;
                        const baseline = getBaseCurveValue(draggedPointX,
                            this.audysseyData.enTargetCurveType, selectedChannel.midrangeCompensation, this.selectedChannelCutoff);
                        const offset = Math.max(-12, Math.min(12, y - baseline));
                        const points = selectedChannel.customTargetCurvePoints.map(point => {
                            const frequency = Number.parseFloat(point.substring(1));
                            return Math.abs(frequency - draggedPointX) < 0.01
                                ? `{${frequency}, ${offset}}` : point;
                        });
                        const preview = this.getTargetCurveData(prepareTargetCurvePointsForSave(points));
                        chart.series[2].setData(preview.line, false, false);
                        return true;
                    },
                    drop: (event) => {
                        if (this.isLoading) return false;
                        const selectedChannel = this.selectedChannel;
                        if (!selectedChannel) return false;
                        const newValues = event.newPointId ? event.newPoints[event.newPointId]?.newValues : undefined;
                        const x = newValues?.['x'] ?? event.target.x;
                        const absY = newValues?.['y'] ?? event.target.y;
                        if (typeof x !== 'number' || typeof absY !== 'number') return false;

                        // ADY stores offsets relative to the base curve, not absolute graph values.
                        const baseVal = getBaseCurveValue(
                            x,
                            this.audysseyData.enTargetCurveType,
                            selectedChannel.midrangeCompensation,
                            this.selectedChannelCutoff
                        );

                        let newOffset = absY - baseVal;
                        if (newOffset > 12) newOffset = 12;
                        if (newOffset < -12) newOffset = -12;

                        const newCurvePoints: string[] = [];
                        selectedChannel.customTargetCurvePoints.forEach((point, i) => {
                            const coordinates = point.replace(/[{}]/g, '').split(',');
                            const pointFreq = Number.parseFloat(coordinates[0]);
                            if (Math.abs(pointFreq - draggedPointX) < 0.01) {
                                // We construct the string as {Freq, Offset}
                                // Audyssey files expect the user points to be stored as offsets.
                                newCurvePoints[i] = `{${x}, ${newOffset.toFixed(2)}}`;
                            } else newCurvePoints[i] = point;
                        });

                        selectedChannel.customTargetCurvePoints = prepareTargetCurvePointsForSave(newCurvePoints);
                        this.cdr.markForCheck();
                        setTimeout(() => this.updateTargetCurve(), 1);
                        return undefined;
                    }
                }
            },
        });

        this.chartObj = chart;
        this.configureChartControls();
        this.applyChartTheme();
        this.syncLoading();
    };

    private configureChartControls() {
        const controls = [
            { key: 'chartLogarithmicScale', label: 'Logarithmic scale' },
            { key: 'graphSmoothEnabled', label: 'Graph smoothing' },
            { key: 'averageMeasurementsEnabled', label: 'All measurements AVG' },
        ] as const;
        const definitions: Record<string, Highcharts.ExportingMenuObject> = {};

        for (const { key, label } of controls) {
            definitions[key] = {
                text: `${this[key] ? '✔️ ' : '⬜️ '}${label}`,
                onclick: () => {
                    this[key] = !this[key];
                    this.updateChart();
                    this.configureChartControls();
                },
            };
        }

        this.chartObj?.update({
            exporting: {
                menuItemDefinitions: definitions,
                buttons: {
                    contextButton: {
                        menuItems: ['viewFullscreen', 'downloadPNG', 'downloadSVG', 'separator',
                            ...controls.map(control => control.key)],
                    },
                },
            },
        });
    }

    toggleColorScheme() {
        this.darkThemeEnabled = !this.darkThemeEnabled;
        this.syncColorScheme();
        try {
            localStorage.setItem(this.themeStorageKey, this.darkThemeEnabled ? 'dark' : 'light');
        } catch {
            // Ignore storage write failures in restricted browsing modes.
        }
    }

    private syncColorScheme() {
        const scheme = this.darkThemeEnabled ? 'dark' : 'light';
        const colorScheme = this.darkThemeEnabled ? 'dark' : 'only light';
        this.document.documentElement.dataset['theme'] = scheme;
        this.document.documentElement.style.colorScheme = colorScheme;
        this.document.querySelector('meta[name="color-scheme"]')
            ?.setAttribute('content', colorScheme);
        this.document.body.classList.toggle('dark-theme', this.darkThemeEnabled);
        this.document.querySelector('meta[name="theme-color"]')
            ?.setAttribute('content', this.darkThemeEnabled ? '#020916' : '#dfe4ec');
        this.applyChartTheme();
        if (this.selectedChannel) this.updateChart();
        this.cdr.markForCheck();
    }

    private applyChartTheme() {
        const isMobile = this.isMobileLayout();
        const targetColor = this.darkThemeEnabled ? '#a77bff' : '#2553c7';
        const handleStroke = this.darkThemeEnabled ? '#f3edff' : '#ffffff';
        const measuredZones = this.darkThemeEnabled
            ? [
                { value: -10, color: '#f5a65b' },
                { value: 5, color: '#5ec962' },
                { value: 10, color: '#f09c4d' },
                { value: 20, color: '#ff5c5c' },
                { color: '#e04848' }
            ]
            : [
                { value: -10, color: '#f79d5c' },
                { value: 5, color: '#719f20' },
                { value: 10, color: '#d98f52' },
                { value: 20, color: '#ff0000' },
                { color: '#c93737' }
            ];
        const seriesThemes = [
            {
                color: this.darkThemeEnabled ? '#5ec962' : '#719f20',
                lineWidth: this.darkThemeEnabled ? 1.5 : 1,
                zoneAxis: 'y',
                zones: measuredZones,
            },
            {
                color: this.darkThemeEnabled ? '#ffbd54' : '#6b7280',
                lineWidth: this.darkThemeEnabled ? 1.5 : 1.2,
            },
            {
                color: targetColor,
            },
            {
                color: targetColor,
                marker: {
                    lineWidth: isMobile ? 2 : 1.4,
                    lineColor: handleStroke,
                    fillColor: targetColor,
                    radius: isMobile ? 9 : 6,
                    symbol: 'circle',
                    states: {
                        hover: {
                            radiusPlus: 2,
                        },
                    },
                },
            },
        ];

        // Keep the saved options themed too, so later data updates retain the colors.
        this.chartOptions.series = this.chartOptions.series?.map((series, index) => ({
            ...series,
            ...seriesThemes[index],
        })) as Highcharts.SeriesOptionsType[];
        this.chartObj?.update(this.darkThemeEnabled ? darkChartTheme : lightChartTheme, false);
        this.chartObj?.update({ series: seriesThemes as Highcharts.SeriesOptionsType[] }, true);
    }

    async onUpload(files: FileList | null) {
        const file = files?.item(0);
        if (!file) return;
        if (!this.confirmLeavingCurveDraft('Discard your unapplied target curve edits and open another file?')) return;
        const data = await this.fileLoader.loadFile(file);
        if (!data || !importStatsEnabled) return;

        const channels = data.detectedChannels.map(channel => channel.commandId);
        const signature = JSON.stringify([data.targetModelName?.trim() ?? '', [...channels].sort()]);
        try {
            const sentStats: string[] = JSON.parse(sessionStorage.getItem(this.statsSentStorageKey) ?? '[]');
            if (sentStats.includes(signature)) return;
            sessionStorage.setItem(this.statsSentStorageKey, JSON.stringify([...sentStats, signature]));
        } catch {
            // Proceed without deduplication when sessionStorage is unavailable.
        }

        fetch('/stats.api', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: data.targetModelName,
                channels,
                screenSize: `${window.screen.width} × ${window.screen.height}`
            })
        }).catch(console.warn);
    }

    private syncLoading() {
        if (this.isLoading) this.chartObj?.showLoading();
        else this.chartObj?.hideLoading();
        this.cdr.markForCheck();
    }

    ngOnDestroy() {
        this.fileLoader.destroy();
    }

    updateChart() {
        const selectedChannel = this.selectedChannel;
        const XMin = 11, XMax = 24000;

        if (!selectedChannel) {
            this.chartOptions.xAxis = {
                min: XMin,
                max: XMax,
                type: this.chartLogarithmicScale ? 'logarithmic' : 'linear',
                plotBands: []
            };
            this.chartOptions.series = this.chartOptions.series?.map(
                series => ({ ...series, data: [] })
            ) as Highcharts.SeriesOptionsType[];

            this.chartObj?.update(this.chartOptions, true);
            return;
        }

        const xAxisBands: Highcharts.XAxisPlotBandsOptions[] = [];
        const selectedChannelName = this.correctionChannelName(selectedChannel);
        const bandLabelColor = this.darkThemeEnabled ? '#9baac1' : '#525b68';
        const crossoverBandFill = this.darkThemeEnabled ? 'rgba(155, 170, 193, 0.07)' : 'rgba(20, 24, 31, 0.05)';

        if (selectedChannel.frequencyRangeRolloff && selectedChannel.frequencyRangeRolloff < 20000) {
            xAxisBands.push({
                from: selectedChannel.frequencyRangeRolloff,
                to: XMax,
                color: crossoverBandFill,
                label: {
                    text: 'Disabled',
                    align: 'right',
                    textAlign: 'right',
                    x: -6,
                    y: 44,
                    style: { color: bandLabelColor, fontSize: '11px', textOverflow: 'none', whiteSpace: 'nowrap' }
                }
            });
        }

        const customCrossover = selectedChannel.customCrossover;
        const crossoverFrequency = customCrossover ? decodeCrossover(customCrossover) : this.selectedChannelCutoff;
        if (!this.isSubwoofer(selectedChannel) &&
            customCrossover !== 'F' &&
            customCrossover !== 'U' &&
            crossoverFrequency > 0 &&
            this.chartLogarithmicScale) {
            xAxisBands.push({
                from: XMin,
                to: crossoverFrequency,
                color: crossoverBandFill,
                label: {
                    text: customCrossover ? 'Crossover' : 'Auto crossover',
                    y: 44,
                    style: { color: bandLabelColor, fontSize: '11px', textOverflow: 'none', whiteSpace: 'nowrap' }
                }
            });
        }

        this.chartOptions.xAxis = {
            min: XMin,
            max: XMax,
            type: this.chartLogarithmicScale ? 'logarithmic' : 'linear',
            plotBands: xAxisBands
        };

        const channelGraphData = this.calculatedChannelsData?.get(selectedChannel.enChannelType);
        const showAverage = this.averageMeasurementsEnabled && (channelGraphData?.measurementCount ?? 0) > 1;
        const selectedChannelData = (showAverage ? channelGraphData?.average : channelGraphData?.first) ?? [];

        const measurement = 0;
        this.chartOptions.series![measurement] = {
            ...this.chartOptions.series![measurement],
            data: [...selectedChannelData],
            type: this.graphSmoothEnabled ? 'spline' : 'line',
            name: showAverage ? `${selectedChannelName} (avg)` : selectedChannelName,
        };

        this.updateSubwooferSeries(selectedChannel);
        const target = this.getTargetCurveData();
        this.chartOptions.series![2] = { ...this.chartOptions.series![2], type: target.type, data: target.line };
        this.chartOptions.series![3] = { ...this.chartOptions.series![3], type: 'scatter', data: target.handles };
        this.chartObj?.update(this.chartOptions, true);
    }

    addSubwooferToTheGraph(checked: boolean) {
        const selectedChannel = this.selectedChannel;
        if (!selectedChannel) return;

        this.subwooferOverlayEnabled = checked;
        this.updateSubwooferSeries(selectedChannel);
        this.chartObj?.update(this.chartOptions, true);
    }

    private updateSubwooferSeries(selectedChannel: DetectedChannel) {
        const subCutOff = Number.parseInt('200 Hz') / 3;
        const subGraphData = this.calculatedChannelsData?.get(54) || this.calculatedChannelsData?.get(42);
        const useSubAverage = this.averageMeasurementsEnabled && (subGraphData?.measurementCount ?? 0) > 1;
        const subDataPoints = useSubAverage ? subGraphData?.average : subGraphData?.first;
        const subwoofer = 1;
        const showOverlay = this.subwooferOverlayEnabled && !this.isSubwoofer(selectedChannel);

        this.chartOptions.series![subwoofer] = {
            ...this.chartOptions.series![subwoofer],
            data: showOverlay ? (subDataPoints?.slice(0, subCutOff) ?? []) : [],
            type: 'spline',
            name: useSubAverage ? 'Subwoofer (avg)' : 'Subwoofer',
        };
    }

    updateTargetCurve() {
        const target = this.getTargetCurveData();
        this.chartOptions.series![2] = { ...this.chartOptions.series![2], type: target.type, data: target.line };
        this.chartOptions.series![3] = { ...this.chartOptions.series![3], type: 'scatter', data: target.handles };
        const targetCurve = this.chartObj?.series[2];
        if (targetCurve && targetCurve.type !== target.type) {
            targetCurve.update({ type: target.type }, false);
        }
        this.chartObj?.series[2].setData(target.line, false, false);
        this.chartObj?.series[3].setData(target.handles, false, false);
        this.chartObj?.redraw(false);
    }

    private getTargetCurveData(customPoints?: string[]): {
        type: 'spline' | 'line';
        line: [number, number][];
        handles: Highcharts.PointOptionsObject[];
    } {
        const selectedChannel = this.selectedChannel;
        if (!selectedChannel) return { type: 'spline', line: [], handles: [] };

        if (selectedChannel.customTargetCurvePoints && selectedChannel.customTargetCurvePoints.length > 1000) {
            return {
                type: 'line',
                line: selectedChannel.customTargetCurvePoints.map(point => {
                    const coordinates = point.replace(/[{}]/g, '').split(',');
                    return [Number.parseFloat(coordinates[0]), Number.parseFloat(coordinates[1])];
                }),
                handles: [],
            };
        }
        const points = calculateTargetCurve(
            this.audysseyData.enTargetCurveType,
            selectedChannel.midrangeCompensation,
            customPoints ?? selectedChannel.customTargetCurvePoints,
            selectedChannel.frequencyRangeRolloff,
            this.selectedChannelCutoff
        );
        return {
            type: 'spline',
            line: points.map(point => [Number(point.x), point.y!]),
            handles: points.filter(point => point.dragDrop?.draggableY),
        };
    }

    async exportFile() {
        if (this.isLoading || this.isSaving || !this.audysseyData.detectedChannels.length) return;
        if (this.hasInvalidEdits()) {
            this.snackBar.open('Fix invalid values before exporting.', 'Dismiss', { duration: 5000 });
            return;
        }
        if (!this.confirmLeavingCurveDraft('Export the last applied target curve? Your unapplied edits will stay in the editor.')) return;
        this.isSaving = true;
        try {
            const saved = await exportFile(this.audysseyData, this.audysseyData.title, 'ady');
            if (!saved) return;
        } catch {
            this.snackBar.open('Could not save the file. Please try again.', 'Dismiss', { duration: 5000 });
            return;
        } finally {
            this.isSaving = false;
        }

        try {
            const key = 'ady-export-count';
            const count = Number(localStorage.getItem(key)) + 1;
            localStorage.setItem(key, String(count));
            if (count % 2 == 0) this.showSupportPrompt = true;
        } catch {
            // Skip export counter when browser storage is unavailable.
        }
    }

    dismissSupportPrompt() {
        this.showSupportPrompt = false;
    }

    onDonateClick() {
        navigator.sendBeacon('/donate.api', this.audysseyData.targetModelName);
    }

    loadExample() {
        if (!this.confirmLeavingCurveDraft('Discard your unapplied target curve edits and open the example?')) return;
        return this.fileLoader.loadExample();
    }

    onDragEnter(event: DragEvent) {
        event.preventDefault();
        this.dragDepth++;
        this.isDragOver = true;
    }

    onDragLeave(event: DragEvent) {
        event.preventDefault();
        this.dragDepth = Math.max(0, this.dragDepth - 1);
        if (this.dragDepth === 0) this.isDragOver = false;
    }

    onDragDrop(event: DragEvent) {
        event.preventDefault();
        event.stopPropagation();
        this.dragDepth = 0;
        this.isDragOver = false;
        return this.onUpload(event.dataTransfer?.files ?? null);
    }
}

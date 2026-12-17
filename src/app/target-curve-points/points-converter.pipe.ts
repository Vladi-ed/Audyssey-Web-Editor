import { Pipe, PipeTransform } from '@angular/core';
import { splitTargetCurvePoint } from '../helper-functions/target-curve-point';

@Pipe({ name: 'convertPoints', standalone: true })
export class PointsConverterPipe implements PipeTransform {

  transform(inputArr: string[]): { Hz: string, vol: number | null }[] {
    return inputArr.map(item => {
      const [Hz, vol] = splitTargetCurvePoint(item);
      return { Hz, vol: vol?.trim() ? Number(vol) : null };
    }) || [];
  }
}

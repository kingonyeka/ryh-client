import { ApiError } from '@/lib/api-client';

import { fileProblem, formatSize } from './files';
import { titleFromTask } from './components/UploadResultsDrawer';
import { checkReading, formatReading, isReadingKind, rejectedReading } from './readings';

describe('readings', () => {
  it('knows the kinds the API takes', () => {
    expect(isReadingKind('blood_pressure')).toBe(true);
    expect(isReadingKind('weight')).toBe(false);
    expect(isReadingKind(null)).toBe(false);
  });

  it('checks blood pressure as the API does', () => {
    expect(checkReading('blood_pressure', '128', '82')).toEqual({});
    expect(checkReading('blood_pressure', '', '')).toEqual({
      value: 'Enter your blood pressure',
      value2: 'Add the second (diastolic) number',
    });
    expect(checkReading('blood_pressure', '300', '82').value).toBe(
      'Blood pressure should be between 60 and 260 mmHg',
    );
    expect(checkReading('blood_pressure', '120', '130').value2).toBe(
      'Check the second (diastolic) number',
    );
  });

  it('takes a comma as the decimal point, and has no second number for other kinds', () => {
    expect(checkReading('hba1c', '5,9', '')).toEqual({});
    expect(checkReading('fasting_glucose', '1500', '').value).toBe(
      'Fasting glucose should be between 20 and 600 mg/dL',
    );
  });

  it('shows the API’s own message for a reading out of range', () => {
    const error = new ApiError(400, {
      code: 'reading_out_of_range',
      errors: [{ field: 'value2', message: 'Check the second (diastolic) number' }],
    });
    expect(rejectedReading(error)).toEqual({ value2: 'Check the second (diastolic) number' });
    expect(rejectedReading(new ApiError(500, { code: 'internal_error' }))).toEqual({});
    expect(rejectedReading(new TypeError('Failed to fetch'))).toEqual({});
  });

  it('formats readings with their unit', () => {
    expect(formatReading('blood_pressure', 128, 82)).toBe('128/82 mmHg');
    expect(formatReading('fasting_glucose', 104, null)).toBe('104 mg/dL');
  });
});

describe('uploads', () => {
  const file = (name: string) => new File(['x'], name, { type: '' });

  it('takes PDF, Word, PNG and JPG files up to 10 MB', () => {
    expect(fileProblem(file('results.PDF'))).toBeUndefined();
    expect(fileProblem(file('scan.jpeg'))).toBeUndefined();
    expect(fileProblem(file('letter.docx'))).toBeUndefined();
    expect(fileProblem(file('notes.txt'))).toBe('Choose a PDF, Word document, PNG or JPG.');
    const big = file('results.pdf');
    Object.defineProperty(big, 'size', { value: 11 * 1024 * 1024 });
    expect(fileProblem(big)).toBe('Files can be up to 10 MB.');
  });

  it('shows sizes and starts the title from the task', () => {
    expect(formatSize(1.5 * 1024 * 1024)).toBe('1.5 MB');
    expect(formatSize(340 * 1024)).toBe('340 KB');
    expect(formatSize(10)).toBe('1 KB');
    expect(titleFromTask('Upload your fasting blood test')).toBe('Fasting blood test');
    expect(titleFromTask('Lipid panel')).toBe('Lipid panel');
    expect(titleFromTask(undefined)).toBe('');
  });
});

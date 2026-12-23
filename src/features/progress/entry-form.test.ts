import {
  emptyForm,
  entryBody,
  entryPatch,
  formFromEntry,
  parseNumber,
  validateEntry,
  type EntryForm,
} from './entry-form';
import { weightEntries } from './test-data';

const NOW = new Date(2027, 0, 5, 7, 43);

function form(patch: Partial<EntryForm> = {}): EntryForm {
  return { ...emptyForm(NOW), weight: '97.9', ...patch };
}

describe('entry form', () => {
  it('starts now, rounded to 5 minutes, with nothing typed', () => {
    expect(emptyForm(NOW)).toEqual({
      weight: '',
      date: '2027-01-05',
      time: '07:40',
      waist: '',
      feeling: null,
      note: '',
    });
  });

  it('reads numbers with a point or a comma', () => {
    expect(parseNumber('97.9')).toBe(97.9);
    expect(parseNumber(' 97,9 ')).toBe(97.9);
    expect(parseNumber('')).toBeNaN();
    expect(parseNumber('97.9kg')).toBeNaN();
  });

  it('asks for a weight within the limits of the chosen unit', () => {
    expect(validateEntry(form({ weight: '' }), 'kg')).toEqual({ weight: 'Enter your weight' });
    expect(validateEntry(form({ weight: '12' }), 'kg')).toEqual({
      weight: 'Enter a weight between 25 and 400 kg',
    });
    expect(validateEntry(form({ weight: '40' }), 'lb')).toEqual({
      weight: 'Enter a weight between 56 and 881 lb',
    });
    expect(validateEntry(form(), 'kg')).toEqual({});
  });

  it('checks the waist and the note when given', () => {
    expect(validateEntry(form({ waist: '20' }), 'kg')).toEqual({
      waist: 'Enter a waist between 30 and 300 cm',
    });
    expect(validateEntry(form({ note: 'a'.repeat(501) }), 'kg')).toEqual({
      note: 'Keep the note under 500 characters',
    });
  });

  it('sends only what was filled in, in kg', () => {
    expect(entryBody(form({ weight: '215.8' }), 'lb')).toEqual({
      weightKg: 97.9,
      takenAt: new Date(2027, 0, 5, 7, 40).toISOString(),
    });
    expect(entryBody(form({ waist: '105', feeling: 'good', note: ' Slept well ' }), 'kg')).toEqual(
      expect.objectContaining({ waistCm: 105, feeling: 'good', note: 'Slept well' }),
    );
  });

  it('edits every field, sending emptied ones as null', () => {
    const [entry] = weightEntries(NOW);
    if (!entry) throw new Error('no entry');

    const loaded = formFromEntry(entry, 'kg');
    expect(loaded).toEqual(
      expect.objectContaining({ weight: '98.6', note: 'Back to my usual routine.' }),
    );
    expect(entryPatch({ ...loaded, note: '', waist: '' }, 'kg')).toEqual({
      weightKg: 98.6,
      takenAt: new Date(entry.takenAt).toISOString(),
      waistCm: null,
      feeling: loaded.feeling,
      note: null,
    });
  });
});

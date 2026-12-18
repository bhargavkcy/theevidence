import { describe, expect, it } from 'vitest';
import { tidy } from '@/features/evidence/lib/voice';

describe('tidy', () => {
  it('turns each pause into a sentence with a capital and a full stop', () => {
    expect(tidy(['arjun made filter coffee', 'it was perfect'])).toBe(
      'Arjun made filter coffee. It was perfect.',
    );
  });

  it('asks a question when a pause starts with a question word', () => {
    expect(tidy(['why was it so good'])).toBe('Why was it so good?');
  });

  it('drops fillers and words said twice', () => {
    expect(tidy(['um so the the meeting went uh really well'])).toBe(
      'So the meeting went really well.',
    );
  });

  it('writes I as a capital, and her people with capitals', () => {
    expect(tidy(["i think riya said i'm doing great"], ['Riya'])).toBe(
      'I think Riya said I’m doing great.',
    );
  });

  it('mends a name heard one letter wrong, but leaves other words alone', () => {
    expect(tidy(['Arjan made coffee with Riyaa'], ['Arjun', 'Riya'])).toBe(
      'Arjun made coffee with Riya.',
    );
    expect(tidy(['Arjan said Ajay was here'], ['Ajit'])).toBe('Arjan said Ajay was here.');
  });

  it('follows spoken punctuation', () => {
    expect(tidy(['first comma the tea full stop then the walk question mark'])).toBe(
      'First, the tea. Then the walk?',
    );
    expect(tidy(['one new line two'])).toBe('One.\nTwo.');
  });

  it('keeps punctuation she already has, and gives nothing for silence', () => {
    expect(tidy(['Done!', '  '])).toBe('Done!');
    expect(tidy([])).toBe('');
  });
});

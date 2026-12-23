import React from 'react';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { afterEach, describe, it, expect } from 'vitest';
import App from './App';
import classes from './classes';

afterEach(cleanup);

describe('App', () => {
  it('renders header, classifier load button, and FAQ accordions', () => {
    const { getByText } = render(<App />);
    expect(getByText('Chili Pepper Classifier')).toBeTruthy();
    expect(getByText('Load model (48 MB)')).toBeTruthy();
    expect(getByText('How do I use this?')).toBeTruthy();
    expect(getByText('What chili types does the classifier know?')).toBeTruthy();
    expect(getByText('What is this good for?')).toBeTruthy();
    expect(getByText('What happens to my data?')).toBeTruthy();
    expect(getByText('Credits')).toBeTruthy();
  });

  it('expands FAQ accordions and lists the supported chili count', () => {
    const { getByText } = render(<App />);
    fireEvent.click(getByText('What chili types does the classifier know?'));
    expect(
      getByText(new RegExp(`Training dataset contains ${classes.length} different types`))
    ).toBeTruthy();
  });
});

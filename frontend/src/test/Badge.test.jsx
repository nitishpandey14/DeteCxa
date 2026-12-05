import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CategoryBadge, RiskBadge } from '../components/common/Badge';

describe('Badge Components', () => {
  it('renders Phishing category badge with alert styling', () => {
    render(<CategoryBadge category="PHISHING" />);
    expect(screen.getByText('Phishing')).toBeInTheDocument();
  });

  it('renders Promotional category badge correctly', () => {
    render(<CategoryBadge category="PROMOTIONAL" />);
    expect(screen.getByText('Promotional')).toBeInTheDocument();
  });

  it('renders No-Reply category badge correctly', () => {
    render(<CategoryBadge category="NO_REPLY" />);
    expect(screen.getByText('No-Reply')).toBeInTheDocument();
  });

  it('renders Safe category badge correctly', () => {
    render(<CategoryBadge category="SAFE" />);
    expect(screen.getByText('Safe')).toBeInTheDocument();
  });

  it('renders Critical Risk badge correctly', () => {
    render(<RiskBadge risk="CRITICAL" />);
    expect(screen.getByText('Critical Risk')).toBeInTheDocument();
  });

  it('renders Low Risk badge correctly', () => {
    render(<RiskBadge risk="LOW" />);
    expect(screen.getByText('Low Risk')).toBeInTheDocument();
  });
});

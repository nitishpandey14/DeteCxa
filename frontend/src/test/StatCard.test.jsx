import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatCard } from '../components/dashboard/StatCard';
import { ShieldCheck } from 'lucide-react';

describe('StatCard Component', () => {
  it('renders title and numerical value accurately', () => {
    render(
      <StatCard
        title="Safe Emails"
        value={142}
        icon={ShieldCheck}
        color="emerald"
        subtitle="Verified clean"
      />
    );
    expect(screen.getByText('Safe Emails')).toBeInTheDocument();
    expect(screen.getByText('142')).toBeInTheDocument();
    expect(screen.getByText('Verified clean')).toBeInTheDocument();
  });
});

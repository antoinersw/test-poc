import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { AppProviders } from './AppProviders'

describe('AppProviders', () => {
  it('renders children', () => {
    render(
      <AppProviders>
        <p>inside</p>
      </AppProviders>,
    )
    expect(screen.getByText('inside')).toBeTruthy()
  })
})

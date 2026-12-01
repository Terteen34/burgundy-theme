import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Burgundy: rose-cream paper by day, deep wine cellar by night.
const { theme, problems } = makeColors({
  label: 'Burgundy',
  roles: { accent: '#8c1c3a', danger: '#c4442a', success: '#4f7a45', warning: '#b07a1e', pro: '#7a4f8c' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#f2e8e5',
        'surface-1': '#f7efec',
        'surface-2': '#fcf7f5',
        'text-primary': '#2b1419',
        'text-secondary': '#55333a',
        'text-muted': '#6b4950',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#1b0f12',
        'surface-1': '#241418',
        'surface-2': '#2c191e',
        'surface-3': '#331e24',
        'text-primary': '#f6e9eb',
        'text-secondary': '#d8c2c6',
        'text-muted': '#b59ea3',
      },
    },
  },
})

// The person's own messages sit in a burgundy bubble in both modes.
const colors = {
  ...theme,
  inputs: {
    ...theme.inputs,
    light: { ...theme.inputs?.light, 'bg-user-message': '#7a1f35' as const, 'text-user-message': '#fdf2f4' as const },
    dark: { ...theme.inputs?.dark, 'bg-user-message': '#5c1828' as const, 'text-user-message': '#f8e8ec' as const },
  },
}

const LOOK: ThemeSetArgs = { colors }

// Headings take the burgundy accent; the person's bubble gets soft round corners.
const STYLED: ThemeSetArgs = {
  colors,
  style: {
    Heading: { color: 'text-accent', fontWeight: 'semibold' },
    UserMessage: { radius: 18, paddingX: 16, paddingY: 10 },
  },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    let set

    try {
      set = await $.theme.set(STYLED)
    } catch (error) {
      // An older app build that takes no style still gets the colors.
      $.ui.log(String(error))
      set = await $.theme.set(LOOK)
    }

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })
}

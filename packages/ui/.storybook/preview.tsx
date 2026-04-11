import type { Preview } from "@storybook/react-vite"
import * as React from "react"
import { ThemeProvider } from "next-themes"

import { TooltipProvider } from "../src/components/ui/tooltip"
import { Toaster } from "../src/components/ui/sonner"
import "../src/styles.css"
import "./storybook-fonts.css"

const preview: Preview = {
  decorators: [
    (Story) => (
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
        <TooltipProvider>
          <Story />
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    ),
  ],
  parameters: {
    layout: 'centered',
    controls: {

      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
}

export default preview

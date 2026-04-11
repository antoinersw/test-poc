import type { Meta, StoryObj } from "@storybook/react-vite"
import { BoldIcon, ItalicIcon, UnderlineIcon } from "lucide-react"

import { Toggle } from "./toggle"

const meta = {
  title: "UI/Toggle",
  component: Toggle,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
} satisfies Meta<typeof Toggle>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Toggle aria-label="Toggle bold" type="button">
      <BoldIcon />
    </Toggle>
  ),
}

export const Group: Story = {
  render: () => (
    <div className="flex gap-1">
      <Toggle aria-label="Bold" type="button" size="sm" variant="outline">
        <BoldIcon />
      </Toggle>
      <Toggle aria-label="Italic" type="button" size="sm" variant="outline">
        <ItalicIcon />
      </Toggle>
      <Toggle aria-label="Underline" type="button" size="sm" variant="outline">
        <UnderlineIcon />
      </Toggle>
    </div>
  ),
}

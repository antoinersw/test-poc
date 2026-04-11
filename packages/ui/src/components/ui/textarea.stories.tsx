import type { Meta, StoryObj } from "@storybook/react-vite"

import { Label } from "./label"
import { Textarea } from "./textarea"

const meta = {
  title: "UI/Textarea",
  component: Textarea,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <div className="flex w-full max-w-md flex-col gap-2">
      <Label htmlFor="msg">Message</Label>
      <Textarea id="msg" placeholder="Type your message…" />
    </div>
  ),
}

export const Disabled: Story = {
  args: { disabled: true, placeholder: "Read only" },
}

import type { Meta, StoryObj } from "@storybook/react-vite"
import { toast } from "sonner"

import { Button } from "./button"

const meta = {
  title: "UI/Sonner",
  tags: ["autodocs"],
  parameters: { layout: "centered" },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Button type="button" onClick={() => toast("Saved successfully.")}>
      Show toast
    </Button>
  ),
}

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" onClick={() => toast.success("Created")}>
        Success
      </Button>
      <Button type="button" variant="outline" onClick={() => toast.error("Something failed")}>
        Error
      </Button>
      <Button type="button" variant="outline" onClick={() => toast.info("FYI")}>
        Info
      </Button>
    </div>
  ),
}

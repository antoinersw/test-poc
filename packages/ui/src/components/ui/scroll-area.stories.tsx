import type { Meta, StoryObj } from "@storybook/react-vite"

import { ScrollArea } from "./scroll-area"
import { Separator } from "./separator"

const meta = {
  title: "UI/ScrollArea",
  component: ScrollArea,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
} satisfies Meta<typeof ScrollArea>

export default meta
type Story = StoryObj<typeof meta>

const items = Array.from({ length: 20 }, (_, i) => `Item ${i + 1}`)

export const Default: Story = {
  render: () => (
    <ScrollArea className="h-48 w-56 rounded-lg border p-4">
      <div className="flex flex-col gap-3">
        {items.map((label, i) => (
          <div key={label}>
            <div className="text-sm">{label}</div>
            {i < items.length - 1 ? <Separator className="mt-3" /> : null}
          </div>
        ))}
      </div>
    </ScrollArea>
  ),
}

import type { Meta, StoryObj } from "@storybook/react-vite"

import { AspectRatio } from "./aspect-ratio"

const meta = {
  title: "UI/AspectRatio",
  component: AspectRatio,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
} satisfies Meta<typeof AspectRatio>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <div className="w-72 overflow-hidden rounded-lg border">
      <AspectRatio ratio={16 / 10}>
        <img
          src="https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800&q=80"
          alt="Gradient"
          className="size-full object-cover"
        />
      </AspectRatio>
    </div>
  ),
}

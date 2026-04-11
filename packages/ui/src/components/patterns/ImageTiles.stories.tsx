import type { Meta, StoryObj } from "@storybook/react-vite"

import ImageReveal from "./ImageTiles"

/** Stable Unsplash-sized sources via Picsum (deterministic per seed). */
const sampleLeft = "https://picsum.photos/seed/tiles-left/400/400"
const sampleMiddle = "https://picsum.photos/seed/tiles-middle/400/400"
const sampleRight = "https://picsum.photos/seed/tiles-right/400/400"

const meta = {
    title: "Patterns/ImageTiles",
    component: ImageReveal,
    tags: ["autodocs"],
    parameters: {
        layout: "centered",
    },
    decorators: [
        function ImageTilesStoryLayout(Story) {
            return (
                <div className="flex min-h-[22rem] w-full items-center justify-center bg-stone-100 p-8">
                    <Story />
                </div>
            )
        },
    ],
    args: {
        leftImage: sampleLeft,
        middleImage: sampleMiddle,
        rightImage: sampleRight,
    },
} satisfies Meta<typeof ImageReveal>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const MonochromePalette: Story = {
    args: {
        leftImage: "https://picsum.photos/seed/mono-a/400/400?grayscale",
        middleImage: "https://picsum.photos/seed/mono-b/400/400?grayscale",
        rightImage: "https://picsum.photos/seed/mono-c/400/400?grayscale",
    },
}

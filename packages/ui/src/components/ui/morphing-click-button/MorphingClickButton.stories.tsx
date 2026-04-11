import type { Meta, StoryObj } from "@storybook/react-vite"

import MorphingClickButton from "./MorphingClickButton"

const meta = {
    title: "UI/MorphingClickButton",
    component: MorphingClickButton,
    tags: ["autodocs"],
    parameters: {
        layout: "centered",
    },
    args: {
        className: undefined,
    },
} satisfies Meta<typeof MorphingClickButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithCustomWrapper: Story = {
    decorators: [
        (Story) => (
            <div className="flex min-h-48 w-full max-w-md items-center justify-center p-8">
                <Story />
            </div>
        ),
    ],
}

export const BesideOtherContent: Story = {
    render: (args) => (
        <div className="flex w-full max-w-lg flex-col gap-6 p-6">
            <p className="text-sm text-muted-foreground">
                Ouvrez le bouton puis cliquez en dehors pour le refermer.
            </p>
            <div className="flex items-center justify-between gap-4">
                <MorphingClickButton {...args} />
                <button
                    type="button"
                    className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
                >
                    Autre zone cliquable
                </button>
            </div>
        </div>
    ),
}

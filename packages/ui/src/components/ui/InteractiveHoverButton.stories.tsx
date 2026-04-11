import type { Meta, StoryObj } from "@storybook/react-vite"

import InteractiveHoverButton from "./InteractiveHoverButton"

const meta = {
    title: "UI/InteractiveHoverButton",
    component: InteractiveHoverButton,
    tags: ["autodocs"],
    parameters: {
        layout: "centered",
    },
    argTypes: {
        text: { control: "text" },
        loadingText: { control: "text" },
        successText: { control: "text" },
        classes: { control: "text" },
    },
    args: {
        text: "Button",
        loadingText: "Processing...",
        successText: "Complete!",
    },
} satisfies Meta<typeof InteractiveHoverButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CustomLabels: Story = {
    args: {
        text: "Envoyer",
        loadingText: "Envoi en cours…",
        successText: "Envoyé !",
    },
}

export const WithCustomClasses: Story = {
    args: {
        text: "Continuer",
        classes: "min-w-48 border-primary/40",
    },
}

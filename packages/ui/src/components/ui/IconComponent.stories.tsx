import type { Meta, StoryObj } from "@storybook/react-vite"

import { IconComponent, type IconComponentName } from "./IconComponent"

const iconNames: IconComponentName[] = [
    "TrendingUp",
    "Rocket",
    "DollarSign",
    "Headphones",
    "BrainCircuit",
    "ClipboardList",
]

const meta = {
    title: "UI/IconComponent",
    component: IconComponent,
    tags: ["autodocs"],
    parameters: {
        layout: "centered",
    },
    argTypes: {
        name: {
            control: "select",
            options: iconNames,
        },
    },
    args: {
        name: "Rocket",
        className: "size-8",
        strokeWidth: 2,
    },
} satisfies Meta<typeof IconComponent>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithAccessibleLabel: Story = {
    args: {
        name: "Headphones",
        "aria-label": "Customer support",
        "aria-hidden": false,
    },
}

export const AllIcons: Story = {
    render: () => (
        <ul className="flex flex-wrap gap-6">
            {iconNames.map((name) => (
                <li key={name} className="flex flex-col items-center gap-2">
                    <IconComponent name={name} className="size-8" aria-label={name} aria-hidden={false} />
                    <span className="text-xs">{name}</span>
                </li>
            ))}
        </ul>
    ),
}

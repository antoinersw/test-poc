import type { Meta, StoryObj } from "@storybook/react-vite"
import { Inbox, Mail, Plus, Search } from "lucide-react"

import { EmptyState } from "./EmptyState"

const defaultIcons = [
    <Inbox key="inbox" className="size-5" aria-hidden />,
    <Mail key="mail" className="size-5" aria-hidden />,
    <Search key="search" className="size-5" aria-hidden />,
]

const defaultAction = {
    onClick: () => undefined,
    disabled: false,
    icon: <Plus className="size-4" aria-hidden />,
    label: "Create item",
}

const meta = {
    title: "Patterns/EmptyState",
    component: EmptyState,
    tags: ["autodocs"],
    parameters: {
        layout: "centered",
        controls: {
            exclude: ["icons", "action"],
        },
    },
    argTypes: {
        icons: { table: { disable: true } },
        action: { table: { disable: true } },
        variant: {
            control: "select",
            options: ["default", "subtle", "error"],
        },
        size: {
            control: "select",
            options: ["sm", "default", "lg"],
        },
        theme: {
            control: "select",
            options: ["light", "dark", "neutral"],
        },
    },
    decorators: [
        function EmptyStateStoryLayout(Story, context) {
            const theme = (context.args.theme ?? "light") as string
            const wrapperClass =
                theme === "dark"
                    ? "min-h-[320px] w-full max-w-lg bg-neutral-950 p-8 flex items-center justify-center"
                    : "min-h-[320px] w-full max-w-lg p-8 flex items-center justify-center"
            return (
                <div className={wrapperClass}>
                    <Story />
                </div>
            )
        },
    ],
    args: {
        className: "",
        title: "Nothing here yet",
        description:
            "When you add items, they will show up in this list. You can also import existing data.",
        icons: defaultIcons,
        action: defaultAction,
        variant: "default",
        size: "default",
        theme: "light",
        isIconAnimated: true,
    },
} satisfies Meta<typeof EmptyState>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
    args: {},
}

export const Subtle: Story = {
    args: {
        className: "",
        variant: "subtle",
        title: "All caught up",
        description: "There are no pending tasks for this workspace.",
    },
}

export const Error: Story = {
    args: {
        className: "",
        variant: "error",
        title: "Could not load items",
        description: "Check your connection and try again. If the problem persists, contact support.",
        action: {
            ...defaultAction,
            label: "Retry",
        },
    },
}

export const DarkTheme: Story = {
    args: {
        className: "",
        theme: "dark",
        title: "No messages",
        description: "Your inbox is empty. New messages will appear here.",
    },
}

export const NeutralTheme: Story = {
    args: {
        className: "",
        theme: "neutral",
        title: "No results",
        description: "Try adjusting your filters or search terms.",
    },
}

export const Small: Story = {
    args: {
        className: "",
        size: "sm",
        title: "Compact empty state",
        description: "Smaller padding and typography.",
    },
}

export const Large: Story = {
    args: {
        className: "",
        size: "lg",
        title: "Room to breathe",
        description: "Larger spacing for hero-style empty panels.",
    },
}

export const ActionDisabled: Story = {
    args: {
        className: "",
        title: "Creation locked",
        description: "You do not have permission to add items in this project.",
        action: {
            ...defaultAction,
            disabled: true,
            label: "Create item",
        },
    },
}

export const IconsStatic: Story = {
    args: {
        className: "",
        isIconAnimated: false,
        title: "Reduced motion",
        description: "Icon cluster stays in the resting pose (no hover motion on the section).",
    },
}

/** Fewer than three icons: `MultiIconDisplay` renders nothing; text and action still show. */
export const WithoutIconCluster: Story = {
    args: {
        className: "",
        icons: [<Inbox key="only" className="size-5" aria-hidden />],
        title: "Text-only empty state",
        description: "Useful when you do not need the decorative icon row.",
    },
}

import type { Meta, StoryObj } from "@storybook/react-vite"
import { SearchIcon } from "lucide-react"

import { Button } from "./button"

const meta = {
  title: "UI/Button",
  component: Button,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "outline", "secondary", "ghost", "destructive", "link"],
    },
    size: {
      control: "select",
      options: ["default", "xs", "sm", "lg", "icon", "icon-xs", "icon-sm", "icon-lg"],
    },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { children: "Button", type: "button" },
}

export const WithIcon: Story = {
  render: () => (
    <Button type="button">
      <SearchIcon data-icon="inline-start" />
      Search
    </Button>
  ),
}

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button variant="default" type="button">
          Default
        </Button>
        <Button variant="secondary" type="button">
          Secondary
        </Button>
        <Button variant="outline" type="button">
          Outline
        </Button>
        <Button variant="ghost" type="button">
          Ghost
        </Button>
        <Button variant="destructive" type="button">
          Destructive
        </Button>
        <Button variant="link" type="button">
          Link
        </Button>
      </div>
    </div>
  ),
}

import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { ChevronDownIcon } from "lucide-react"

import { Button } from "./button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible"

const meta = {
  title: "UI/Collapsible",
  component: Collapsible,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
} satisfies Meta<typeof Collapsible>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: function CollapsibleDemo() {
    const [open, setOpen] = React.useState(false)
    return (
      <Collapsible open={open} onOpenChange={setOpen} className="flex w-full max-w-sm flex-col gap-2">
        <div className="flex items-center justify-between gap-4 px-4">
          <h4 className="text-sm font-medium">@peduarte starred 3 repositories</h4>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="icon" type="button" aria-expanded={open}>
              <ChevronDownIcon className="size-4" />
              <span className="sr-only">Toggle</span>
            </Button>
          </CollapsibleTrigger>
        </div>
        <CollapsibleContent className="flex flex-col gap-2 px-4">
          <div className="rounded-lg border px-4 py-2 text-sm">@radix-ui/primitives</div>
          <div className="rounded-lg border px-4 py-2 text-sm">@radix-ui/colors</div>
        </CollapsibleContent>
      </Collapsible>
    )
  },
}

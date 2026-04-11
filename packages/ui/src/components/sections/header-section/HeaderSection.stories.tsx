import type { Meta, StoryObj } from "@storybook/react-vite"

import { HeaderSection, WordmarkIcon } from "./HeaderSection"

const meta = {
	title: "Sections/HeaderSection",
	component: HeaderSection,
	tags: ["autodocs"],
	parameters: {
		layout: "fullscreen",
	},
	decorators: [
		function HeaderSectionStoryLayout(Story) {
			return (
				<div className="min-h-dvh w-full bg-background font-sans text-foreground antialiased">
					<Story />
				</div>
			)
		},
	],
} satisfies Meta<typeof HeaderSection>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/**
 * Extra page height so you can scroll and see the sticky header pick up its “scrolled” styles on md+.
 */
export const WithScrollableContent: Story = {
	render: () => (
		<>
			<HeaderSection />
			<main className="mx-auto max-w-3xl space-y-4 px-4 py-8">
				{Array.from({ length: 36 }, (_, i) => (
					<p key={i} className="text-muted-foreground">
						Scroll the page to see the header transition. On small viewports, use the menu
						button to open the mobile navigation overlay.
					</p>
				))}
			</main>
		</>
	),
}

/** SVG wordmark exported alongside the section for reuse or asset review. */
export const WordmarkIconOnly: Story = {
	name: "Wordmark icon",
	render: () => (
		<div className="flex items-center justify-center p-8">
			<WordmarkIcon className="h-8 w-auto text-foreground" aria-label="Brand wordmark" />
		</div>
	),
}

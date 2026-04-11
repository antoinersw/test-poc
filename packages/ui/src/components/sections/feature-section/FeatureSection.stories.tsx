import type { Meta, StoryObj } from "@storybook/react-vite"

import {
    FeatureSection,
    defaultFeatureOptions,
    type FeatureOption,
} from "./FeatureSection"

const twoOptions: FeatureOption[] = defaultFeatureOptions.slice(0, 2)

/** Sample CC0 clip for Storybook (short, reliable host). */
const sampleVideoUrl =
    "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"

const mixedImageAndVideoOptions: FeatureOption[] = [
    {
        id: "video-demo",
        title: "Video preview",
        iconName: "Rocket",
        imageUrl: defaultFeatureOptions[1]?.imageUrl ?? "",
        imageAlt: "Poster frame before playing the demo video",
        videoUrl: sampleVideoUrl,
    },
    ...defaultFeatureOptions.slice(0, 2).map((opt) => ({ ...opt, id: `img-${opt.id}` })),
]

const meta = {
    title: "Sections/FeatureSection",
    component: FeatureSection,
    tags: ["autodocs"],
    parameters: {
        layout: "fullscreen",
        // Évite que Storybook sérialise le gros tableau `options` (souvent source de bugs d’aperçu)
        controls: {
            exclude: ["options"],
        },
    },
    argTypes: {
        options: { table: { disable: true } },
    },
    decorators: [
        function FeatureSectionStoryLayout(Story) {
            return (
                <div className="min-h-dvh w-full bg-background text-foreground font-sans antialiased">
                    <Story />
                </div>
            )
        },
    ],
} satisfies Meta<typeof FeatureSection>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
    args: {
        options: defaultFeatureOptions,
    },
}

export const CustomCopy: Story = {
    args: {
        options: defaultFeatureOptions,
        heading: "Pick a workflow",
        description: "Choose a category to preview the matching cover image.",
    },
}

export const FewerOptions: Story = {
    args: {
        options: twoOptions,
    },
}

/** First tab: HTML video + poster; other tabs: images only. */
export const MixedImageAndVideo: Story = {
    args: {
        options: mixedImageAndVideoOptions,
        heading: "Image or video preview",
        description:
            "Select an item: the panel shows either the Unpic image or an embedded video with the image as poster.",
    },
}

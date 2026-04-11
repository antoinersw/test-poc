"use client"

import type React from "react"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Image } from "@unpic/react"

import { IconComponent, type IconComponentName } from "../../ui/IconComponent"

export interface FeatureOption {
    id: string
    title: string
    iconName: IconComponentName
    imageUrl: string
    imageAlt: string
    /** When set, the preview shows this video; `imageUrl` is used as the poster (thumbnail before play). */
    videoUrl?: string
}

export const defaultFeatureOptions: FeatureOption[] = [
    {
        id: "quick-brainstorm",
        title: "Marketing Strategy",
        iconName: "TrendingUp",
        imageUrl:
            "https://fwwyhbnhazkzcbarefpw.supabase.co/storage/v1/object/sign/component-covers/footer/discord-footer-cover.png?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6InN0b3JhZ2UtdXJsLXNpZ25pbmcta2V5XzVkMGE1M2UzLWY0ZDAtNGI2OC1hNjQ1LWMyMzdjOGY0ZDFlZiJ9.eyJ1cmwiOiJjb21wb25lbnQtY292ZXJzL2Zvb3Rlci9kaXNjb3JkLWZvb3Rlci1jb3Zlci5wbmciLCJpYXQiOjE3NDgxMTgzOTEsImV4cCI6MTkwNTc5ODM5MX0.qo7Ie6xJFOZqA2XoFgfZL5oLd77udGNx_ch9oeq0PgU",
        imageAlt: "Marketing Strategy",
    },
    {
        id: "crazy-8s",
        title: "Product Launch",
        iconName: "Rocket",
        imageUrl:
            "https://fwwyhbnhazkzcbarefpw.supabase.co/storage/v1/object/sign/component-covers/herp/island-hero-cover_template.png?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6InN0b3JhZ2UtdXJsLXNpZ25pbmcta2V5XzVkMGE1M2UzLWY0ZDAtNGI2OC1hNjQ1LWMyMzdjOGY0ZDFlZiJ9.eyJ1cmwiOiJjb21wb25lbnQtY292ZXJzL2hlcnAvaXNsYW5kLWhlcm8tY292ZXJfdGVtcGxhdGUucG5nIiwiaWF0IjoxNzQ4MzkxMDgwLCJleHAiOjE5MDYwNzEwODB9.uCmR6hh-QhlaORlD9w63d5OkdUp0jo5dbRpGf6a4I6c",
        imageAlt: "Product Launch",
    },
    {
        id: "four-actions",
        title: "Sales Strategy",
        iconName: "DollarSign",
        imageUrl:
            "https://fwwyhbnhazkzcbarefpw.supabase.co/storage/v1/object/sign/component-covers/faq/solid-faq-cover.png?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6InN0b3JhZ2UtdXJsLXNpZ25pbmcta2V5XzVkMGE1M2UzLWY0ZDAtNGI2OC1hNjQ1LWMyMzdjOGY0ZDFlZiJ9.eyJ1cmwiOiJjb21wb25lbnQtY292ZXJzL2ZhcS9zb2xpZC1mYXEtY292ZXIucG5nIiwiaWF0IjoxNzQ4NTMxNTgwLCJleHAiOjE5MDYyMTE1ODB9.o1i6iJzbQ3AnnOKMTcbIuDH35JO21Tl-ZvTeSxnAD4o",
        imageAlt: "Sales Strategy",
    },
    {
        id: "reverse-brainstorming",
        title: "Customer Support",
        iconName: "Headphones",
        imageUrl:
            "https://fwwyhbnhazkzcbarefpw.supabase.co/storage/v1/object/sign/component-covers/features/threebento-cover.png?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV81ZDBhNTNlMy1mNGQwLTRiNjgtYTY0NS1jMjM3YzhmNGQxZWYiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJjb21wb25lbnQtY292ZXJzL2ZlYXR1cmVzL3RocmVlYmVudG8tY292ZXIucG5nIiwiaWF0IjoxNzQ5MDIxNDExLCJleHAiOjE5MDY3MDE0MTF9.mRIMSJAWK9csZG0w-ifdYoB1rX18oUfwGSLidRGbt2s",
        imageAlt: "Customer Support",
    },
    {
        id: "retrospective",
        title: "AI Engineering",
        iconName: "BrainCircuit",
        imageUrl:
            "https://fwwyhbnhazkzcbarefpw.supabase.co/storage/v1/object/sign/component-covers/features/gridy-cover_template.png?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6InN0b3JhZ2UtdXJsLXNpZ25pbmcta2V5XzVkMGE1M2UzLWY0ZDAtNGI2OC1hNjQ1LWMyMzdjOGY0ZDFlZiJ9.eyJ1cmwiOiJjb21wb25lbnQtY292ZXJzL2ZlYXR1cmVzL2dyaWR5LWNvdmVyX3RlbXBsYXRlLnBuZyIsImlhdCI6MTc0ODgxNDg1OCwiZXhwIjoxOTA2NDk0ODU4fQ.r4jzF-CLBa2PqEXay5-7b3jRsHa9koGrduzseWBysfE",
        imageAlt: "AI Engineering",
    },
    {
        id: "roadmap-planning",
        title: "Product Management",
        iconName: "ClipboardList",
        imageUrl:
            "https://fwwyhbnhazkzcbarefpw.supabase.co/storage/v1/object/sign/component-covers/features/spaces-cover_template.png?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6InN0b3JhZ2UtdXJsLXNpZ25pbmcta2V5XzVkMGE1M2UzLWY0ZDAtNGI2OC1hNjQ1LWMyMzdjOGY0ZDFlZiJ9.eyJ1cmwiOiJjb21wb25lbnQtY292ZXJzL2ZlYXR1cmVzL3NwYWNlcy1jb3Zlcl90ZW1wbGF0ZS5wbmciLCJpYXQiOjE3NDg4MTUwMDMsImV4cCI6MTkwNjQ5NTAwM30.D6LYsEHxC-1NLLxafC5asDzvG5K_NtfSqZOI74XFYU4",
        imageAlt: "Product Management",
    },
]

export interface FeatureSectionProps {
    options?: FeatureOption[]
    heading?: string
    description?: string
}

interface OptionItemProps {
    option: FeatureOption
    isActive: boolean
    onClick: () => void
}

const OptionItem: React.FC<OptionItemProps> = ({ option, isActive, onClick }) => {
    const [isHovered, setIsHovered] = useState(false)
    const isIconVisible = isActive || isHovered

    return (
        <motion.button
            type="button"
            onClick={onClick}
            onHoverStart={() => setIsHovered(true)}
            onHoverEnd={() => setIsHovered(false)}
            className="flex items-center w-full text-left py-4 pr-4 border-b border-gray-300 group focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 focus-visible:ring-offset-amber-50 rounded-sm"
            aria-pressed={isActive}
        >
            <motion.div
                className="flex-shrink-0 flex items-center justify-center"
                initial={{ width: 0, opacity: 0, marginRight: 0 }}
                animate={{
                    width: isIconVisible ? 20 : 0,
                    opacity: isIconVisible ? 1 : 0,
                    marginRight: isIconVisible ? 12 : 0,
                }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
                <motion.div
                    initial={{ scale: 1 }}
                    animate={{ scale: isIconVisible ? 1.25 : 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 10 }}
                >
                    <IconComponent
                        name={option.iconName}
                        className="w-5 h-5 text-black"
                        fill="black"
                        strokeWidth={0}
                        aria-hidden
                    />
                </motion.div>
            </motion.div>

            <motion.span
                className={`text-lg transition-colors duration-150 ${
                    isActive ? "font-bold text-black" : "text-gray-700"
                } group-hover:font-semibold group-hover:text-black`}
            >
                {option.title}
            </motion.span>
        </motion.button>
    )
}

export function FeatureSection({
    options = defaultFeatureOptions,
    heading = "Well crafted prompt templates",
    description = "AI prompt templates to help you get started with your next project. Just copy and paste the prompt into your AI tool and you're good to go.",
}: FeatureSectionProps) {
    const [selectedOptionId, setSelectedOptionId] = useState<string>(options[0]?.id ?? "")

    const selectedOption = options.find((opt) => opt.id === selectedOptionId) ?? options[0]

    if (!selectedOption || options.length === 0) {
        return null
    }

    return (
        <div className="max-w-6xl mx-auto w-full flex items-center justify-center p-4">
            <div className="w-full">
                <header className=" flex flex-col items-center justify-center mb-10 md:mb-12">
                    <h1 className={` text-3xl text-center sm:text-4xl md:text-5xl font-bold text-gray-900 mb-3 sm:mb-4`}>
                        {heading}
                    </h1>
                    <p className="max-w-2xl text-base sm:text-lg text-center text-gray-700">{description}</p>
                </header>
                <div className="grid md:grid-cols-2 gap-8 md:gap-12 lg:gap-16 items-start">
                    <div className="flex flex-col">
                        {options.map((option) => (
                            <OptionItem
                                key={option.id}
                                option={option}
                                isActive={selectedOptionId === option.id}
                                onClick={() => setSelectedOptionId(option.id)}
                            />
                        ))}
                    </div>
                    <div className="relative w-full aspect-[4/3] p-1 sm:px-4 rounded-lg overflow-hidden mt-4 md:mt-0 bg-gray-50 border border-gray-200 flex items-center justify-center">
                        <AnimatePresence mode="popLayout">
                            <motion.div
                                key={selectedOption.id}
                                initial={{
                                    opacity: 0,
                                    x: 60,
                                }}
                                animate={{
                                    opacity: 1,
                                    x: 0,
                                }}
                                exit={{
                                    opacity: 0,
                                    x: -60,
                                }}
                                transition={{
                                    duration: 0.3,
                                    type: "spring",
                                    stiffness: 300,
                                    damping: 20,
                                }}
                                className="absolute inset-0 size-full"
                            >
                                {selectedOption.videoUrl ? (
                                    <video
                                        src={selectedOption.videoUrl}
                                        controls
                                        playsInline
                                        preload="metadata"
                                        poster={selectedOption.imageUrl}
                                        aria-label={selectedOption.imageAlt}
                                        className="w-full h-full object-contain"
                                    />
                                ) : (
                                    <Image
                                        src={selectedOption.imageUrl}
                                        alt={selectedOption.imageAlt}
                                        width={600}
                                        height={450}
                                        className="w-full h-full object-contain"
                                    />
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    )
}

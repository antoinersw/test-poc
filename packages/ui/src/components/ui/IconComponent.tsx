import type { LucideProps } from "lucide-react"
import {
    TrendingUpIcon,
    RocketIcon,
    DollarSignIcon,
    HeadphonesIcon,
    BrainCircuitIcon,
    ClipboardListIcon,
} from "lucide-react"

const iconMap = {
    TrendingUp: TrendingUpIcon,
    Rocket: RocketIcon,
    DollarSign: DollarSignIcon,
    Headphones: HeadphonesIcon,
    BrainCircuit: BrainCircuitIcon,
    ClipboardList: ClipboardListIcon,
} as const

export type IconComponentName = keyof typeof iconMap

export interface IconComponentProps extends LucideProps {
    name: IconComponentName
}

/**
 * Renders a Lucide icon by registry name. Pass `aria-label` when the icon conveys meaning;
 * otherwise it is marked decorative (`aria-hidden`).
 */
export function IconComponent({
    name,
    className,
    "aria-label": ariaLabel,
    "aria-hidden": ariaHidden,
    ...rest
}: IconComponentProps) {
    const LucideIcon = iconMap[name]
    const isDecorative = ariaLabel === undefined && ariaHidden === undefined

    return (
        <LucideIcon
            className={className}
            aria-hidden={isDecorative ? true : ariaHidden}
            aria-label={ariaLabel}
            {...rest}
        />
    )
}

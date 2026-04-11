import { type RefObject, useEffect, useRef } from "react"

/**
 * Invokes `onClickOutside` when a pointer event occurs outside the element
 * referenced by `ref`. Uses capture-phase–friendly target checks on `document`.
 */
export function useClickOutside<T extends HTMLElement>(
    ref: RefObject<T | null>,
    onClickOutside: () => void
): void {
    const savedCallback = useRef(onClickOutside)

    useEffect(() => {
        savedCallback.current = onClickOutside
    }, [onClickOutside])

    useEffect(() => {
        function handlePointerDown(event: MouseEvent | TouchEvent) {
            const node = ref.current
            const target = event.target
            if (!node || !(target instanceof Node) || node.contains(target)) return
            savedCallback.current()
        }

        document.addEventListener("mousedown", handlePointerDown)
        document.addEventListener("touchstart", handlePointerDown)
        return () => {
            document.removeEventListener("mousedown", handlePointerDown)
            document.removeEventListener("touchstart", handlePointerDown)
        }
    }, [ref])
}

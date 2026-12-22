import { forwardRef, useEffect, useRef, type ComponentType } from "react"

// End of a project page (Zi Arch Studio).
// "withProjectCard" goes on every cover that leads to a project: black and white, colour on hover.
// "withProjectIndex" goes on the Collection List "All projects": an even grid that marks the open project.

const CSS = `
.zi-card { min-width: 0; }
.zi-card [data-framer-background-image-wrapper] img, .zi-card img { filter: grayscale(1) contrast(1.04); transition: filter 0.4s ease; }
a:hover .zi-card img, .zi-card:hover img, a:focus-visible .zi-card img, .zi-card:focus-visible img { filter: none !important; }
.zi-index { display: grid !important; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 22px 8px !important; }
.zi-index > * { width: auto !important; min-width: 0; }
.zi-index [aria-current] img { filter: none; }
.zi-index [aria-current] { cursor: default; }
@media (max-width: 809.98px) { .zi-index { grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 16px 6px !important; } }
`

const join = (a: unknown, b: string) => (String(a || "") + " " + b).trim()

export function withProjectCard(Component): ComponentType<any> {
    return forwardRef<any, any>((props, ref) => (
        <>
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            <Component {...props} ref={ref} className={join(props.className, "zi-card")} />
        </>
    ))
}

export function withProjectIndex(Component): ComponentType<any> {
    return forwardRef<any, any>((props, ref) => {
        const local = useRef<HTMLElement | null>(null)
        const setRef = (node: HTMLElement | null) => {
            local.current = node
            if (typeof ref === "function") ref(node)
            else if (ref) ref.current = node
        }
        useEffect(() => {
            const here = window.location.pathname.replace(/\/$/, "")
            local.current?.querySelectorAll("a").forEach((a) => {
                if (a.pathname.replace(/\/$/, "") === here) a.setAttribute("aria-current", "page")
                else a.removeAttribute("aria-current")
            })
        })
        return (
            <>
                <style dangerouslySetInnerHTML={{ __html: CSS }} />
                <Component {...props} ref={setRef} className={join(props.className, "zi-index")} />
            </>
        )
    })
}

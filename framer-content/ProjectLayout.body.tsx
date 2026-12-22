const TEXT = new Set(["h1", "h2", "h3", "h4", "h5", "h6", "p", "ul", "ol", "blockquote", "table"])

// --zi-h is the height of the site header, which stays at the top of the window.
// The section bar therefore stays at the bottom, clear of the logo and near the thumb on a phone.
const CSS = `
.zi-pl { --zi-h: 132px; --zi-gap: clamp(12px, 1.4vw, 24px); padding-left: clamp(6px, 2.4vw, 40px); padding-right: clamp(6px, 2.4vw, 40px); box-sizing: border-box; }
.zi-bar { position: sticky; bottom: 0; z-index: 3; width: 100%; padding: 0 clamp(6px, 2.4vw, 40px); box-sizing: border-box; background: #fff; }
.zi-bar-in { position: relative; display: flex; align-items: stretch; gap: 28px; height: 50px; border-top: 1px solid rgb(220, 220, 220); font-family: "Switzer", "Inter", sans-serif; }
.zi-bar button { flex: none; display: flex; align-items: center; gap: 7px; margin: 0; padding: 0; border: 0; border-top: 2px solid transparent; background: none; color: rgb(110, 110, 110); font: inherit; font-size: 13px; line-height: 1; white-space: nowrap; cursor: pointer; }
.zi-bar button:hover, .zi-bar button[aria-current] { color: rgb(20, 20, 20); }
.zi-bar button[aria-current] { border-top-color: rgb(20, 20, 20); }
.zi-bar button:focus-visible { outline: 2px solid rgb(20, 20, 20); outline-offset: -2px; }
.zi-bar button span { font-size: 11px; opacity: 0.65; }
.zi-bar-list { flex: 1; min-width: 0; display: flex; gap: clamp(14px, 1.8vw, 28px); overflow-x: auto; scrollbar-width: none; }
.zi-bar-list::-webkit-scrollbar { display: none; }
.zi-bar i { position: absolute; left: 0; top: -1px; width: 100%; height: 1px; background: rgb(20, 20, 20); transform: scaleX(var(--p, 0)); transform-origin: 0 0; }
.zi-pl .zi-sec { display: flex; flex-direction: column; gap: clamp(28px, 3.4vw, 52px); margin-top: clamp(56px, 7vw, 112px); padding-top: clamp(40px, 5vw, 80px); border-top: 1px solid rgb(220, 220, 220); scroll-margin-top: calc(var(--zi-h) - 40px); }
.zi-pl .zi-sec.zi-first { margin-top: 0; padding-top: 8px; border-top: 0; }
.zi-pl .zi-sec.zi-sub { margin-top: clamp(40px, 4.5vw, 72px); padding-top: clamp(28px, 3vw, 44px); }
.zi-pl .zi-head { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); column-gap: clamp(28px, 4vw, 72px); align-items: start; }
.zi-pl .zi-head > .zi-title > * { margin: 0; text-align: left; }
.zi-pl .zi-no { display: block; margin: 0 0 12px !important; font-size: 14px !important; line-height: 1.4 !important; letter-spacing: 0.02em !important; text-transform: none !important; color: rgb(115, 115, 115) !important; }
.zi-pl .zi-words { grid-column: 2; max-width: 760px; }
.zi-pl .zi-words > :first-child { margin-top: 0 !important; }
.zi-pl .zi-words { padding-top: 0; }
.zi-pl .zi-words p, .zi-pl .zi-words li { font-size: 18px; }
.zi-pl .zi-figs { display: flex; flex-direction: column; gap: clamp(28px, 3vw, 48px); }
.zi-pl .zi-row { display: flex; align-items: flex-start; gap: var(--zi-gap); width: 100%; max-width: min(100%, var(--w), calc(86vh * var(--s))); }
.zi-pl .zi-row.zi-piece { max-width: none; }
.zi-pl .zi-fig { flex: var(--r) 1 0; min-width: 0; margin: 0; }
.zi-pl .zi-piece .zi-fig { flex: 1 1 100%; }
.zi-pl .zi-fig > img { display: block; width: 100%; height: auto; margin: 0; border-radius: 0; }
.zi-pl .zi-cap { margin: 10px 0 0; font-size: 13px; line-height: 1.5; letter-spacing: 0.02em; text-align: left; color: rgb(115, 115, 115); }
.zi-pl .zi-cap b { margin-right: 8px; font-weight: 500; color: rgb(20, 20, 20); }
.zi-pl .zi-split { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); column-gap: clamp(28px, 4vw, 72px); align-items: start; }
.zi-pl .zi-split > .zi-head { display: block; position: sticky; top: var(--zi-h); }
.zi-pl .zi-split > .zi-head .zi-words { margin-top: 24px; }
.zi-pl .zi-split .zi-row { max-width: min(100%, var(--w), calc(130vh * var(--s))); }
.zi-pl .zi-line .zi-words { max-width: none; grid-column: 1 / -1; }
.zi-pl .zi-line ol { list-style: none; counter-reset: zi-step; display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 28px clamp(16px, 2vw, 28px); margin: 28px 0 0; padding: 0; }
.zi-pl .zi-line ol > li { counter-increment: zi-step; display: block; margin: 0; padding: 14px 0 0; border-top: 1px solid rgb(25, 25, 25); font-size: 15px; }
.zi-pl .zi-line ol > li::before { content: counter(zi-step, decimal-leading-zero); position: static; display: block; margin: 0 0 10px; font-size: 12px; letter-spacing: 0.08em; color: rgb(115, 115, 115); }
.zi-pl .zi-line ol > li p { margin: 0; font-size: 15px; line-height: 1.5; }
.zi-pl .zi-line ol > li strong { display: block; margin-bottom: 4px; font-size: 17px; color: rgb(20, 20, 20); }
.zi-pl .zi-line ol > li { cursor: pointer; }
.zi-pl .zi-line ol > li:hover strong { text-decoration: underline; text-underline-offset: 4px; }
@media (min-width: 1100px) { .zi-pl .zi-line ol { grid-template-columns: repeat(var(--zi-steps, 5), minmax(0, 1fr)); } }
@media (max-width: 999.98px) {
  .zi-pl .zi-head, .zi-pl .zi-split { display: block; }
  .zi-pl .zi-words { margin-top: 20px; max-width: none; }
  .zi-pl .zi-words p, .zi-pl .zi-words li { font-size: inherit; }
  .zi-pl .zi-split > .zi-head { position: static; }
  .zi-pl .zi-split > .zi-figs { margin-top: 28px; }
}
@media (max-width: 699.98px) {
  .zi-pl .zi-row { flex-wrap: wrap; max-width: 100%; gap: 22px 10px; }
  .zi-pl .zi-fig { flex: 1 1 100%; }
  .zi-pl .zi-n3 > .zi-fig, .zi-pl .zi-n4 > .zi-fig, .zi-pl .zi-n5 > .zi-fig { flex: var(--r) 1 38%; }
  .zi-pl .zi-n3 > .zi-fig:first-child, .zi-pl .zi-n5 > .zi-fig:first-child { flex: 1 1 100%; }
  .zi-pl .zi-line ol { grid-template-columns: 1fr; gap: 18px; }
}
`

type El = React.ReactElement<any>

interface Media {
    el: El
    cap: El | null
    img: boolean
    r: number
    w: number
    h: number
}

type Part = { kind: "text"; items: El[] } | { kind: "media"; items: Media[] }

interface Section {
    title: El | null
    no: number
    parts: Part[]
}

interface Stop {
    id: string
    no: string
    label: string
}

const LINE_TITLE = "the line of the project"

function flatten(node: React.ReactNode, out: El[]) {
    React.Children.forEach(node, (child) => {
        if (!React.isValidElement(child)) return
        if (child.type === React.Fragment) flatten((child.props as any).children, out)
        else out.push(child as El)
    })
}

function textOf(node: any): string {
    if (node === null || node === undefined || typeof node === "boolean") return ""
    if (typeof node === "string" || typeof node === "number") return String(node)
    if (Array.isArray(node)) return node.map(textOf).join("")
    if (React.isValidElement(node)) return textOf((node.props as any).children)
    return ""
}

// The size of a picture file is part of its address on Framer.
function sizeOf(el: El): [number, number] {
    const src = String(el.props.src || "")
    const w = /[?&]width=(\d+)/.exec(src)
    const h = /[?&]height=(\d+)/.exec(src)
    return w && h && Number(h[1]) > 0 ? [Number(w[1]), Number(h[1])] : [1500, 1000]
}

// Edits the first piece of text inside a node, for example to drop "3. " in front of a heading.
function editText(node: React.ReactNode, edit: (text: string) => string): React.ReactNode {
    let done = false
    const walk = (n: React.ReactNode): React.ReactNode => {
        if (done) return n
        if (typeof n === "string") {
            done = true
            return edit(n)
        }
        if (Array.isArray(n)) return n.map(walk)
        if (!React.isValidElement(n)) return n
        const inner = (n.props as any).children
        return inner === undefined ? n : React.cloneElement(n as El, undefined, walk(inner))
    }
    return walk(node)
}

// In the strip the step name stands on its own line, so the colon after it is dropped.
function dropColon(node: React.ReactNode): React.ReactNode {
    if (typeof node === "string") return node.replace(/^:\s+/, "")
    if (Array.isArray(node)) return node.map(dropColon)
    if (!React.isValidElement(node)) return node
    const inner = (node.props as any).children
    return inner === undefined ? node : React.cloneElement(node as El, undefined, dropColon(inner))
}

function read(children: React.ReactNode): Section[] {
    const blocks: El[] = []
    flatten(children, blocks)
    const sections: Section[] = []
    let sec: Section | null = null
    for (const block of blocks) {
        const tag = typeof block.type === "string" ? block.type : ""
        if (tag === "style") continue
        if (tag === "h1" || tag === "h2" || !sec) {
            const heading = tag === "h1" || tag === "h2"
            const no = heading ? /^\s*(\d+)\.\s/.exec(textOf(block)) : null
            sec = { title: heading ? block : null, no: no ? Number(no[1]) : 0, parts: [] }
            sections.push(sec)
            if (heading) continue
        }
        const last = sec.parts[sec.parts.length - 1]
        if (TEXT.has(tag)) {
            // A paragraph that repeats the description of the picture above it is its caption.
            if (tag === "p" && last && last.kind === "media") {
                const m = last.items[last.items.length - 1]
                const alt = String(m.el.props.alt || "").trim()
                if (m.img && !m.cap && alt && textOf(block).trim() === alt) {
                    m.cap = block
                    continue
                }
            }
            if (!textOf(block).trim()) continue
            if (last && last.kind === "text") last.items.push(block)
            else sec.parts.push({ kind: "text", items: [block] })
        } else {
            const img = tag === "img"
            const [w, h] = img ? sizeOf(block) : [1920, 1080]
            const m: Media = { el: block, cap: null, img, r: w / h, w, h }
            if (last && last.kind === "media") last.items.push(m)
            else sec.parts.push({ kind: "media", items: [m] })
        }
    }
    return sections
}

const MAIN_RATIO = 1.25 // a picture at least this wide can be the main picture
const MAIN_WIDTH = 1300 // and its file must be at least this large
const WIDE_RATIO = 2.3 // drawings wider than this always stand alone
const ROW = 3.7 // the ideal sum of the picture ratios in one row

function pack(list: Media[]): Media[][] {
    const n = list.length
    const best = [0]
    const cut = [0]
    for (let j = 1; j <= n; j++) {
        best[j] = Infinity
        for (let i = Math.max(0, j - 5); i < j; i++) {
            const sum = list.slice(i, j).reduce((s, m) => s + Math.max(m.r, 0.9), 0)
            const cost = best[i] + (sum - ROW) * (sum - ROW)
            if (cost < best[j] - 1e-9) {
                best[j] = cost
                cut[j] = i
            }
        }
    }
    const out: Media[][] = []
    for (let j = n; j > 0; j = cut[j]) out.unshift(list.slice(cut[j], j))
    return out
}

function toRows(items: Media[]): Media[][] {
    const out: Media[][] = []
    let rest: Media[] = []
    const flush = () => {
        out.push(...pack(rest))
        rest = []
    }
    // Pictures of a numbered series are equal, so none of them becomes the main picture.
    const series = /^\d+\. |\d$/.test(String(items[0].el.props.alt || "").trim())
    items.forEach((m, k) => {
        const large = m.w >= MAIN_WIDTH
        if (!m.img || (k === 0 && !series && m.r >= MAIN_RATIO && large) || (m.r >= WIDE_RATIO && large)) {
            flush()
            out.push([m])
        } else rest.push(m)
    })
    flush()
    return out
}

function arrange(children: React.ReactNode): { stops: Stop[]; body: React.ReactNode } {
    const sections = read(children)
    const line = sections.find((s) => textOf(s.title).trim().toLowerCase() === LINE_TITLE)
    const steps: string[] = []
    if (line) {
        for (const part of line.parts) {
            if (part.kind !== "text") continue
            for (const el of part.items) {
                if (el.type !== "ol") continue
                React.Children.forEach(el.props.children, (li) => {
                    if (React.isValidElement(li)) steps.push(textOf(li).split(":")[0].trim())
                })
            }
        }
    }
    const stops: Stop[] = []
    let count = 0
    let shown = ""
    const figure = (m: Media, key: number) => {
        let cap: React.ReactNode = null
        if (m.cap) {
            count++
            const words = textOf(m.cap).trim()
            const same = words === shown
            shown = words
            cap = React.cloneElement(
                m.cap,
                { className: (String(m.cap.props.className || "") + " zi-cap").trim() },
                <b key="n">{String(count).padStart(2, "0")}</b>,
                same ? null : <React.Fragment key="c">{m.cap.props.children}</React.Fragment>
            )
        }
        return (
            <figure className="zi-fig" key={key} style={{ "--r": m.r.toFixed(4) } as React.CSSProperties}>
                {m.el}
                {cap}
            </figure>
        )
    }
    const lineAt = line ? sections.indexOf(line) : -1
    const body = sections.map((s, i) => {
        const id = "zi-s" + i
        const isLine = s === line
        const step = s.no ? steps[s.no - 1] : ""
        const heading = textOf(s.title).trim()
        if (s.no) stops.push({ id, no: String(s.no).padStart(2, "0"), label: step || heading.replace(/^\d+\.\s*/, "") })
        else if (i < lineAt && s.title) stops.push({ id, no: "", label: "3D film" })
        let title: React.ReactNode = null
        if (s.title) {
            title = (
                <div className="zi-title">
                    {step ? <span className="zi-no">{String(s.no).padStart(2, "0") + " / " + step}</span> : null}
                    {s.no && step ? editText(s.title, (t) => t.replace(/^\s*\d+\.\s*/, "")) : s.title}
                </div>
            )
        }
        const media = s.parts.filter((p) => p.kind === "media")
        const only = media.length === 1 && media[0].items.length === 1 ? (media[0].items[0] as Media) : null
        const split = Boolean(only && only.img && only.r < MAIN_RATIO && s.parts[0].kind === "text")
        const out: React.ReactNode[] = []
        let first = true
        s.parts.forEach((part, k) => {
            if (part.kind === "text" || (first && title)) {
                const items = part.kind === "text" ? part.items : []
                out.push(
                    <div
                        className="zi-head"
                        key={"t" + k}
                        style={isLine ? ({ "--zi-steps": steps.length > 7 ? Math.ceil(steps.length / 2) : Math.max(steps.length, 1) } as React.CSSProperties) : undefined}
                    >
                        {first ? title : null}
                        <div className="zi-words">
                            {items.map((t, n) => (
                                <React.Fragment key={n}>{isLine ? dropColon(t) : t}</React.Fragment>
                            ))}
                        </div>
                    </div>
                )
                first = false
            }
            if (part.kind === "media") {
                out.push(
                    <div className="zi-figs" key={"m" + k}>
                        {toRows(part.items).map((row, n) => {
                            const sum = row.reduce((t, m) => t + m.r, 0)
                            const natural = Math.min(...row.map((m) => m.h)) * 1.15 * sum
                            return (
                                <div
                                    className={"zi-row zi-n" + row.length + (row[0].img ? "" : " zi-piece")}
                                    key={n}
                                    style={{ "--s": sum.toFixed(4), "--w": Math.round(natural) + "px" } as React.CSSProperties}
                                >
                                    {row.map(figure)}
                                </div>
                            )
                        })}
                    </div>
                )
            }
        })
        if (first && title) out.push(<div className="zi-head" key="t">{title}</div>)
        const cls = "zi-sec" + (i === 0 ? " zi-first" : "") + (split ? " zi-split" : "") + (isLine ? " zi-line" : "") + (!s.no && !isLine && i > 0 ? " zi-sub" : "")
        return (
            <section className={cls} id={id} key={i} data-zi-stop={s.no || (i < lineAt && s.title) ? id : undefined}>
                {out}
            </section>
        )
    })
    return { stops, body: <React.Fragment>{body}</React.Fragment> }
}

function jump(id: string) {
    const target = document.getElementById(id)
    if (!target) return
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    target.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" })
}

function SectionBar({ stops }: { stops: Stop[] }) {
    const ref = useRef<HTMLElement | null>(null)
    useEffect(() => {
        const bar = ref.current
        if (!bar) return
        const list = bar.querySelector(".zi-bar-list") as HTMLElement
        const buttons = Array.from(bar.querySelectorAll("button"))
        let current = -2
        let waiting = false
        const update = () => {
            waiting = false
            const box = bar.parentElement?.getBoundingClientRect()
            if (!box) return
            const edge = window.innerHeight * 0.45
            const now = stops.reduce((found, s, i) => {
                const el = document.getElementById(s.id)
                return el && el.getBoundingClientRect().top <= edge ? i : found
            }, -1)
            const travel = Math.max(1, box.height - window.innerHeight)
            bar.style.setProperty("--p", String(Math.min(1, Math.max(0, -box.top / travel))))
            if (now === current) return
            current = now
            buttons.forEach((b, i) => {
                if (i === now) b.setAttribute("aria-current", "true")
                else b.removeAttribute("aria-current")
            })
            const on = buttons[Math.max(0, now)]
            if (on && list.scrollWidth > list.clientWidth) {
                list.scrollTo({ left: on.offsetLeft - list.offsetLeft - 24, behavior: "smooth" })
            }
        }
        const ask = () => {
            if (waiting) return
            waiting = true
            window.requestAnimationFrame(update)
        }
        update()
        window.addEventListener("scroll", ask, { passive: true })
        window.addEventListener("resize", ask)
        // A click on a step of the strip goes to its section too.
        const onStep = (event: MouseEvent) => {
            const li = (event.target as HTMLElement | null)?.closest?.(".zi-line ol > li")
            if (!li || !li.parentElement) return
            const no = String(Array.from(li.parentElement.children).indexOf(li) + 1).padStart(2, "0")
            const stop = stops.find((s) => s.no === no)
            if (stop) jump(stop.id)
        }
        document.addEventListener("click", onStep)
        return () => {
            window.removeEventListener("scroll", ask)
            window.removeEventListener("resize", ask)
            document.removeEventListener("click", onStep)
        }
    }, [stops])
    return (
        <nav className="zi-bar" aria-label="Sections of this project" ref={ref}>
            <div className="zi-bar-in">
                <div className="zi-bar-list">
                    {stops.map((s) => (
                        <button type="button" key={s.id} onClick={() => jump(s.id)}>
                            {s.no ? <span>{s.no}</span> : null}
                            {s.label}
                        </button>
                    ))}
                </div>
                <i aria-hidden="true" />
            </div>
        </nav>
    )
}

export function withProjectLayout(Component): ComponentType {
    return forwardRef((props: any, ref: any) => {
        const { children, className, ...rest } = props
        const { stops, body } = React.useMemo(() => {
            try {
                return arrange(children)
            } catch (error) {
                return { stops: [] as Stop[], body: children }
            }
        }, [children])
        useEffect(() => {
            if (typeof document !== "undefined") install(document)
        }, [])
        return (
            <>
                <style dangerouslySetInnerHTML={{ __html: CSS }} />
                <Component {...rest} ref={ref} className={(String(className || "") + " zi-pl").trim()}>
                    {body}
                </Component>
                {stops.length > 2 ? <SectionBar stops={stops} /> : null}
            </>
        )
    })
}

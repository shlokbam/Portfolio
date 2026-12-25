// A click on an in-app link inside ready-made article HTML. Like components/A.jsx, it waits for the next
// page before leaving this one, so a slow connection never shows an empty page. A click that another
// link component has already handled is left alone.
export function followLink(e, href, { pageFor, go, open }) {
  if (e.defaultPrevented) return
  e.preventDefault()
  const Page = pageFor(href.split(/[?#]/)[0])
  if (Page.ready()) go(href)
  else Page.load().then(() => go(href), () => open(href))
}

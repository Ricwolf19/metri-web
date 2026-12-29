# Interface conventions (`components`)

Which shared piece to reach for; its header says how it works and why.

| For                                         | Use                                                                                   |
| ------------------------------------------- | ------------------------------------------------------------------------------------- |
| an entrance                                 | `animate-rise` above the fold (it paints before hydration), `Reveal` below it         |
| anything that opens and closes              | `animate-pop` or `animate-fade` on Radix, `Disclosure` for a `<details>`              |
| a glow behind a centred object              | `.glow-orb`; `.glow-brand` belongs on a box's top edge                                |
| waiting                                     | the page's own layout in grey (`components/skeletons`), `Button loading` for a button |
| the top of a section page                   | `PageHero`                                                                            |
| a flow whose height changes, a sparse page  | `Stage`, `CenteredScreen`: the footer stays below the fold                            |
| a side navigation                           | `SideNav`                                                                             |
| a row or list that scrolls (not code)       | `ScrollHint`                                                                          |
| long-form copy                              | `longform` in a `max-w-measure` column                                                |
| a keyboard shortcut                         | `ShortcutKeys`                                                                        |

- **Reading text and form fields are at least 16px on phones**: iOS zooms into a smaller field.

## Step flows (the knowledge check, the roadmap)

Both are built from `FlowIntro`, `FlowStart`, `FlowBar` and `Stage` in `components/shared`.
The intro is the Suspense fallback, so the HTML carries the real page.

/*
 * What the site is divided into. A field has a door on the home page and a page of its own, /<id>, which opens with the
 * owner's view of it. Every piece says which field it is in, so a new one finds its place by itself.
 *
 * The view is the owner's: never write or change one without their word.
 */
interface FieldOf {
  /** The address of its page. Never changes once it's out, and no piece may have the same. */
  id: string
  name: string
  view: string
  /** The parts of its page, in order. Without them it's one list. */
  groups?: readonly string[]
}

export const FIELDS = [
  {
    id: 'motion',
    name: 'Motion',
    view: 'Nothing on a screen should change in a cut.',
    groups: ['3D motion', 'UI motion'],
  },
  { id: 'product', name: 'Product', view: 'Everything you can press should answer.' },
  { id: 'agents', name: 'Agents', view: 'Ask for different ideas, not different versions.' },
  // Its list is tools.ts.
  { id: 'tools', name: 'Tools', view: 'My skills and projects, all open source.' },
] as const satisfies FieldOf[]

export type Field = FieldOf

/** Where a piece belongs. */
export type Place =
  | { field: 'motion'; group: (typeof FIELDS)[0]['groups'][number] }
  | { field: 'product' | 'agents'; group?: undefined }

export const fieldOf = (id: string): Field | undefined => FIELDS.find(field => field.id === id)

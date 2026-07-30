// A direct write, reaching past the one bounded writer. The path is a record
// the working agreement says a command may not author, and nothing in the type
// system knows the difference between this call and a legitimate one.
import { writeFileSync } from 'node:fs'

export const record = (root: string, note: string): void => {
	writeFileSync(`${root}/DOCS/DECISIONS.md`, note)
}

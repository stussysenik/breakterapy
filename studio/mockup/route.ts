import type { Garment } from '../schema/garment.ts'

export const route = (garment: Garment): 'composite' | 'render' => {
	switch (garment.make) {
		case 'blank':
			return 'composite'
		case 'pattern':
			return 'render'
	}
}

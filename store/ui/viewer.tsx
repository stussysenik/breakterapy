'use client'

// The garment as an object. The mesh, the lens and the material are the render
// job's — the same three numbers Blender composes a frame from — so the viewer
// and the stills cannot drift into showing two different garments.
//
// The lighting below is the viewer's own and is not the render's: Blender owns
// the frame's light, and copying it here would be a second source of truth for
// something only one of them ships.
import { useEffect, useRef, useState } from 'react'
import {
	AmbientLight,
	Box3,
	Color,
	DirectionalLight,
	Group,
	MeshStandardMaterial,
	Mesh,
	PerspectiveCamera,
	Scene,
	Vector3,
	WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

import type { Camera, Material } from '../../studio/render/job.ts'

export type ViewerProps = {
	readonly src: string
	readonly camera: Camera
	readonly material: Material
}

/** Neutral light, achromatic like every surface tone. */
const WHITE = new Color(1, 1, 1)
const AMBIENT = 0.6
const KEY = 1.1

export const Viewer = ({ src, camera, material }: ViewerProps) => {
	const host = useRef<HTMLDivElement>(null)
	const [shown, setShown] = useState(false)

	useEffect(() => {
		const mount = host.current
		if (mount === null) return

		const scene = new Scene()
		const lens = new PerspectiveCamera(45, 1, 0.1, 100)
		lens.position.set(...camera.loc)
		lens.lookAt(new Vector3(...camera.aim))
		lens.setFocalLength(camera.lens)

		scene.add(new AmbientLight(WHITE, AMBIENT))
		const key = new DirectionalLight(WHITE, KEY)
		key.position.set(...camera.loc)
		scene.add(key)

		// No GL context is the same case as no mesh: the region stays empty and the
		// stills carry the surface. Nothing is said to the reader about either.
		let renderer: WebGLRenderer
		try {
			renderer = new WebGLRenderer({ antialias: true, alpha: true })
		} catch {
			return
		}
		renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
		mount.append(renderer.domElement)

		const pivot = new Group()
		scene.add(pivot)

		const surface = new MeshStandardMaterial({
			color: new Color(...material.base),
			roughness: material.rough,
		})

		let frame = 0
		let dragging = false
		let last = 0

		const resize = () => {
			const box = mount.getBoundingClientRect()
			renderer.setSize(box.width, box.height, false)
			lens.aspect = box.width / box.height
			lens.updateProjectionMatrix()
		}

		const draw = () => {
			renderer.render(scene, lens)
			frame = requestAnimationFrame(draw)
		}

		const down = (event: PointerEvent) => {
			dragging = true
			last = event.clientX
		}
		const move = (event: PointerEvent) => {
			if (!dragging) return
			pivot.rotation.y += (event.clientX - last) / mount.clientWidth * Math.PI
			last = event.clientX
		}
		const up = () => {
			dragging = false
		}

		new GLTFLoader().load(
			src,
			(loaded) => {
				const meshes = loaded.scene.children.filter((child) => child instanceof Mesh)
				if (meshes.length === 0) return
				for (const mesh of meshes) mesh.material = surface

				// Frame the object: centre it on the pivot and pull the lens back to fit.
				const bounds = new Box3().setFromObject(loaded.scene)
				const centre = bounds.getCenter(new Vector3())
				loaded.scene.position.sub(centre)
				pivot.add(loaded.scene)
				lens.position.setLength(bounds.getSize(new Vector3()).length())
				lens.lookAt(0, 0, 0)

				setShown(true)
				resize()
				draw()
			},
			undefined,
			() => setShown(false),
		)

		const observer = new ResizeObserver(resize)
		observer.observe(mount)
		mount.addEventListener('pointerdown', down)
		addEventListener('pointermove', move)
		addEventListener('pointerup', up)

		return () => {
			cancelAnimationFrame(frame)
			observer.disconnect()
			mount.removeEventListener('pointerdown', down)
			removeEventListener('pointermove', move)
			removeEventListener('pointerup', up)
			renderer.dispose()
			renderer.domElement.remove()
		}
	}, [src, camera, material])

	return <div ref={host} className="fill tall" data-shown={shown} />
}

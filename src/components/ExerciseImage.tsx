import { Dumbbell } from 'lucide-react'
import { useEffect, useState } from 'react'

const src = (key: string, pos: 0 | 1) => `${import.meta.env.BASE_URL}exercises/${key}_${pos}.webp`

interface Props {
  image?: string
  size?: 'thumb' | 'hero'
  /** Alterne position de départ / d'arrivée pour montrer le mouvement */
  animate?: boolean
}

export default function ExerciseImage({ image, size = 'thumb', animate = false }: Props) {
  const [pos, setPos] = useState<0 | 1>(0)
  useEffect(() => {
    if (!animate || !image) return
    const i = setInterval(() => setPos((p) => (p ? 0 : 1)), 1100)
    return () => clearInterval(i)
  }, [animate, image])

  if (!image)
    return (
      <div className={`ex-img ex-img-${size} ex-img-empty`}>
        <Dumbbell size={size === 'hero' ? 48 : 20} />
      </div>
    )

  return (
    <div className={`ex-img ex-img-${size}`}>
      <img src={src(image, 0)} alt="" loading="lazy" style={{ opacity: animate && pos === 1 ? 0 : 1 }} />
      {animate && <img src={src(image, 1)} alt="" loading="lazy" style={{ opacity: pos === 1 ? 1 : 0 }} />}
    </div>
  )
}

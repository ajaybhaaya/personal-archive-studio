"use client"

/**
 * Sculpture Hero — liquid particle hero (reference copy)
 * Adapted for Personal Archive Studio mobile slide 3 in /public/particle-slide.js
 * driven strictly by live audio intensity from Preview Room Tone.
 */
import * as React from "react"

export interface SculptureHeroProps {
  src?: string
  strength?: number
  returnSpeed?: number
  turbulence?: number
  ambient?: boolean
  className?: string
  style?: React.CSSProperties
}

export default function SculptureHero({
  src = "/assets/mobile/slide-3-sculpture.jpg",
  strength = 1,
  returnSpeed = 0.22,
  turbulence = 1.15,
  className,
  style,
}: SculptureHeroProps) {
  return (
    <section
      className={className}
      data-particle-src={src}
      data-strength={strength}
      data-return-speed={returnSpeed}
      data-turbulence={turbulence}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        background: "#141414",
        overflow: "hidden",
        ...style,
      }}
    >
      <img
        src={src}
        alt="Interwoven vermilion and warm cream acoustic sculpture"
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
      />
    </section>
  )
}

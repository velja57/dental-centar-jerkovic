"use client";

import Image, { type ImageProps } from "next/image";

// Unsplash sam menja veličinu slike (imgix), pa ne trošimo Next optimizaciju.
// Adresa može već da ima isečak (npr. ?rect=x,y,w,h), pa se ostali parametri dodaju posle njega.
const unsplashLoader = ({ src, width, quality }: { src: string; width: number; quality?: number }) =>
  `${src}${src.includes("?") ? "&" : "?"}auto=format&fit=crop&w=${width}&q=${quality ?? 72}`;

export function Photo(props: ImageProps) {
  const isUnsplash = typeof props.src === "string" && props.src.startsWith("https://images.unsplash.com/");
  // eslint-disable-next-line jsx-a11y/alt-text
  return <Image {...props} loader={isUnsplash ? unsplashLoader : props.loader} />;
}

import { getImageSource, imageHeight, imageSrcSet, imageUrl } from "@/lib/images";

export default function Picture({ photo, alt, width = 1200, className = "", priority = false }: { photo: string; alt: string; width?: number; className?: string; priority?: boolean }) {
  const source = getImageSource(photo);
  const renderWidth = source ? Math.min(width, source.widths[source.widths.length - 1]) : width;
  const renderHeight = imageHeight(photo, renderWidth);
  return <img className={className} src={imageUrl(photo, renderWidth)} srcSet={imageSrcSet(photo)} sizes="(max-width: 760px) 100vw, (max-width: 1200px) 55vw, 1200px" alt={alt} width={renderWidth} height={renderHeight} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async" />;
}

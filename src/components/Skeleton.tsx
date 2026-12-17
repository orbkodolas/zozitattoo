import { useEffect, useState, type CSSProperties } from 'react';

export function SkeletonBlock({
  className = '',
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return <span aria-hidden="true" style={style} className={`skeleton block ${className}`} />;
}

export function SkeletonImage({
  src,
  alt,
  wrapperClassName = '',
  imgClassName = '',
  imgStyle,
  loading = 'lazy',
  fetchPriority,
  draggable,
  ariaHidden,
}: {
  src: string;
  alt: string;
  wrapperClassName?: string;
  imgClassName?: string;
  imgStyle?: CSSProperties;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  draggable?: boolean;
  ariaHidden?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
  }, [src]);

  return (
    <span className={`relative block overflow-hidden bg-neutral-900 ${wrapperClassName}`}>
      {!loaded && (
        <span aria-hidden="true" className="skeleton absolute inset-0 z-10" />
      )}
      <img
        ref={(node) => {
          if (node?.complete && node.naturalWidth > 0) setLoaded(true);
        }}
        src={src}
        alt={alt}
        aria-hidden={ariaHidden}
        loading={loading}
        fetchPriority={fetchPriority}
        draggable={draggable}
        style={imgStyle}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`${imgClassName} transition-opacity duration-700 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </span>
  );
}

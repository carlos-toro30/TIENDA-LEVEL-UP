// Video embebido con controles, descripción y texto alternativo.
// Cambia VIDEO_URL por el trailer o tutorial propio de la tienda.
export const VIDEO_URL = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';

export function VideoEmbed({ src = VIDEO_URL, titulo = 'Video de presentación de Level-Up Gamer' }) {
  return (
    <figure className="video-embed">
      <div className="ratio ratio-16x9">
        <video controls preload="metadata" aria-label={titulo}>
          <source src={src} type="video/mp4" />
          Tu navegador no puede reproducir este video.
        </video>
      </div>
      <figcaption className="small text-secondary mt-2">{titulo}</figcaption>
    </figure>
  );
}
